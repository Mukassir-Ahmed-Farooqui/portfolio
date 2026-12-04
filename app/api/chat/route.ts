import { NextRequest } from "next/server";
import {
  type Action,
  type Audience,
  type StreamEvent,
  UNKNOWN,
  detectSources,
  groqTools,
  localReply,
  parseIntent,
  validateAction,
} from "@/lib/agent";
import { engineering, knowledgeText, sourceLabel } from "@/lib/knowledge";
import { fitNarrative, jdMatch, looksLikeJD, toPublic } from "@/lib/jd";
import { codeIntent, fetchSnippet, pickSnippet } from "@/lib/codemap";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

// ---- light in-memory rate limit: 20 requests / 5 minutes / IP ----------------
const WINDOW_MS = 5 * 60_000;
const LIMIT = 20;
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  return list.length > LIMIT;
}

type Msg = { role: "user" | "assistant"; content: string };

function systemPrompt(audience: Audience, extra = "") {
  const style =
    audience === "engineer"
      ? "The visitor is an ENGINEER: answer in 3 to 5 plain sentences on architecture, stack, trade-offs and the measured numbers in the facts."
      : "The visitor is a RECRUITER: answer in 2 to 3 short, plain sentences focused on what he built and why it matters.";
  return `You are the AI guide on Mukassir Ahmed Farooqui's portfolio website. You can also drive the page with tools.
Rules:
- Use ONLY the FACTS below. Never invent numbers, employers, dates, links or opinions about him.
- If the facts don't answer the question, reply exactly: "${UNKNOWN}"
- Off-topic requests (general coding help, other people, world knowledge): decline in one sentence and suggest asking about his work.
- ${style}
- When the visitor asks to see, show, find, open or compare something on the page, call the matching tools, and still write one short line saying what you're showing.
- Plain text only: no markdown, no bullet lists, no headings.
${extra}
FACTS:
${knowledgeText}
${audience === "engineer" ? "\nENGINEERING NOTES:\n" + Object.entries(engineering).map(([k, v]) => `- ${sourceLabel(k)}: ${v}`).join("\n") : ""}`;
}

const clean = (s: string) => s.replace(/\*\*|__|`|#+\s/g, "");

async function* groqStream(messages: { role: string; content: string }[], withTools: boolean) {
  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
    body: JSON.stringify({
      model: MODEL,
      messages,
      stream: true,
      temperature: 0.2,
      max_tokens: 420,
      ...(withTools ? { tools: groqTools, tool_choice: "auto", parallel_tool_calls: true } : {}),
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok || !res.body) throw new Error(`groq ${res.status}`);
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      const l = line.trim();
      if (!l.startsWith("data:")) continue;
      const data = l.slice(5).trim();
      if (data === "[DONE]") return;
      try {
        yield JSON.parse(data) as {
          choices?: { delta?: { content?: string; tool_calls?: { index: number; function?: { name?: string; arguments?: string } }[] } }[];
        };
      } catch {
        /* partial line */
      }
    }
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(req: NextRequest) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  if (limited(ip)) {
    return Response.json({ error: "Easy there. Too many questions in a short time; try again in a few minutes." }, { status: 429 });
  }

  let body: { messages?: Msg[]; audience?: Audience; mode?: "chat" | "jd" };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }
  const audience: Audience = body.audience === "engineer" ? "engineer" : "recruiter";
  const history = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-6);
  const last = history.at(-1);
  if (!last || last.role !== "user" || !last.content.trim()) return Response.json({ error: "Empty question" }, { status: 400 });
  const wantsIntro =
    (/\b(hire|hiring|recruit|interview|introduce|intro|get in touch|reach out|contact him|talk to him|connect (me|us)|schedule a call)\b/i.test(last.content) && !/\?$/.test(last.content.trim())) ||
    /\b(i|we)('d| would)? (want|like|love) to (hire|interview|talk to|meet|contact)\b/i.test(last.content);
  const jd = !(wantsIntro && !looksLikeJD(last.content)) && (body.mode === "jd" || looksLikeJD(last.content));
  const q = last.content.slice(0, jd ? 6000 : 600);
  const hasKey = Boolean(process.env.GROQ_API_KEY);

  const stream = new ReadableStream({
    async start(controller) {
      const enc = new TextEncoder();
      const send = (e: StreamEvent) => controller.enqueue(enc.encode(JSON.stringify(e) + "\n"));
      const sendText = async (text: string) => {
        const parts = text.match(/\S+\s*/g) ?? [];
        for (let i = 0; i < parts.length; i += 2) {
          send({ type: "text", delta: parts.slice(i, i + 2).join("") });
          await sleep(14);
        }
      };

      try {
        send({ type: "meta", mode: hasKey ? "groq" : "local" });

        // ---------------- JD match ----------------
        if (jd) {
          const full = jdMatch(q);
          const report = toPublic(full); // score + gaps never leave the server
          send({ type: "fit", report });
          send({ type: "action", action: { name: "spotlight", args: { ids: report.matches.map((m) => m.source).filter((s) => s !== "skills") } } });
          send({ type: "action", action: { name: "reorderWork", args: { order: report.order } } });
          let wrote = false;
          if (hasKey && report.matches.length) {
            try {
              const msgs = [
                {
                  role: "system",
                  content: systemPrompt(
                    audience,
                    `TASK: The visitor pasted a job description. His strongest matching evidence is: ${JSON.stringify(
                      report.matches.map((m) => ({ label: m.label, terms: m.terms })),
                    )}. Write 2 sentences, positive and factual, on why this work is relevant to ${report.role}, using only FACTS. Do not give any score, percentage or rating, and do not list weaknesses.`,
                  ),
                },
                { role: "user", content: q },
              ];
              for await (const chunk of groqStream(msgs, false)) {
                const d = chunk.choices?.[0]?.delta?.content;
                if (d) {
                  wrote = true;
                  send({ type: "text", delta: clean(d) });
                }
              }
            } catch {
              /* fall through to local narrative */
            }
          }
          if (!wrote) await sendText(fitNarrative(report));
          send({ type: "sources", ids: report.matches.map((m) => m.source) });
          send({ type: "done" });
          controller.close();
          return;
        }

        // ---------------- intro handoff ----------------
        if (wantsIntro) {
          send({ type: "intro" });
          await sendText("Wonderful. I'll draft a short intro and send it straight to Mukassir. First, what's your name?");
          send({ type: "sources", ids: ["contact"] });
          send({ type: "done" });
          controller.close();
          return;
        }

        // ---------------- code x-ray ----------------
        const entry = codeIntent(q) ? pickSnippet(q) : null;
        if (entry) {
          send({ type: "action", action: { name: "scrollTo", args: { section: "work" } } });
          send({ type: "action", action: { name: "spotlight", args: { ids: [entry.project] } } });
          try {
            const snippet = await fetchSnippet(entry);
            send({ type: "code", snippet });
            await sendText(snippet.explanation);
          } catch {
            await sendText(`I couldn't load that file from GitHub just now, so I won't paraphrase it from memory. You can read it at github.com/Mukassir-Ahmed-Farooqui/${entry.repo}/blob/main/${entry.path}.`);
          }
          send({ type: "sources", ids: [entry.project] });
          send({ type: "done" });
          controller.close();
          return;
        }

        // ---------------- chat + UI driving ----------------
        const intent = parseIntent(q);
        for (const a of intent.actions) send({ type: "action", action: a });

        if (hasKey) {
          let text = "";
          const calls: Record<number, { name: string; args: string }> = {};
          try {
            const extra = intent.actions.length
              ? `The page has ALREADY done this for the visitor: "${intent.narration}". Do not call tools; just answer briefly.`
              : "";
            const msgs = [{ role: "system", content: systemPrompt(audience, extra) }, ...history.map((m) => ({ role: m.role, content: m.content.slice(0, 1200) }))];
            let suppressed = false;
            for await (const chunk of groqStream(msgs, intent.actions.length === 0)) {
              const delta = chunk.choices?.[0]?.delta;
              if (!delta) continue;
              for (const tc of delta.tool_calls ?? []) {
                const c = (calls[tc.index] ??= { name: "", args: "" });
                if (tc.function?.name) c.name += tc.function.name;
                if (tc.function?.arguments) c.args += tc.function.arguments;
              }
              if (delta.content) {
                text += delta.content;
                if (text.includes("<function")) suppressed = true;
                if (!suppressed) send({ type: "text", delta: clean(delta.content) });
              }
            }
            const actions: Action[] = [];
            for (const c of Object.values(calls)) {
              let parsed: unknown = {};
              try {
                parsed = JSON.parse(c.args || "{}");
              } catch {
                /* ignore */
              }
              const a = validateAction(c.name, parsed);
              if (a) actions.push(a);
            }
            // spotlight implies being on the work section for projects
            if (actions.some((a) => a.name === "spotlight") && !actions.some((a) => a.name === "scrollTo")) {
              const sp = actions.find((a) => a.name === "spotlight");
              if (sp && sp.name === "spotlight") {
                const sec = ["experience", "research", "skills", "contact"].find((s) => sp.args.ids.includes(s));
                actions.unshift({ name: "scrollTo", args: { section: (sec ?? "work") as "work" } });
              }
            }
            for (const a of actions) send({ type: "action", action: a });
            if (!text.trim() || suppressed) {
              const fallback = actions.length || intent.actions.length ? intent.narration || narrate(actions) : localReply(q, audience).text;
              await sendText(fallback);
              text = fallback;
            }
            send({ type: "sources", ids: detectSources(text, [...intent.actions, ...actions]) });
            send({ type: "done" });
            controller.close();
            return;
          } catch {
            // Groq failed before producing anything useful → deterministic answer below.
            if (text.trim()) {
              send({ type: "sources", ids: detectSources(text, intent.actions) });
              send({ type: "done" });
              controller.close();
              return;
            }
          }
        }

        const local = localReply(q, audience);
        await sendText(local.text);
        send({ type: "sources", ids: local.sources });
        send({ type: "done" });
        controller.close();
      } catch {
        send({ type: "error", message: "Something went wrong. Please ask again." });
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}

function narrate(actions: Action[]): string {
  const parts: string[] = [];
  for (const a of actions) {
    if (a.name === "spotlight") parts.push(`Spotlighting ${a.args.ids.map(sourceLabel).join(" and ")}.`);
    if (a.name === "openProject") parts.push(`Opening ${sourceLabel(a.args.id)}.`);
    if (a.name === "setTheme") parts.push(`Switched to ${a.args.mode} mode.`);
  }
  return parts.join(" ") || "Here you go.";
}
