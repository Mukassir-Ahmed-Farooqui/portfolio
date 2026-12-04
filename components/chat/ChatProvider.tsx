"use client";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import type { Audience, CodeSnippet, PublicFit, StreamEvent } from "@/lib/agent";
import { useSite } from "../SiteProvider";

export type IntroData = { name: string; company: string; email: string; role: string; message: string };
export type Msg = {
  id: string;
  role: "user" | "assistant";
  text: string;
  pending?: boolean;
  sources?: string[];
  fit?: PublicFit;
  code?: CodeSnippet;
  intro?: IntroData;
  error?: boolean;
};
type Mode = "ask" | "jd";
type IntroStep = null | "name" | "company" | "email" | "role" | "draft";

type Chat = {
  messages: Msg[];
  busy: boolean;
  audience: Audience;
  setAudience: (a: Audience) => void;
  mode: Mode;
  setMode: (m: Mode) => void;
  introStep: IntroStep;
  ask: (text: string, opts?: { mode?: Mode }) => void;
  cancelIntro: () => void;
};

const Ctx = createContext<Chat | null>(null);
export const useChat = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useChat outside provider");
  return c;
};

const uid = () => Math.random().toString(36).slice(2, 10);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

const ACRONYMS = ["ml", "ai", "llm", "nlp", "sde", "swe", "ui", "ux", "qa", "cv", "mlops", "genai", "rag"];
const titleIfLower = (x: string) => (x && x === x.toLowerCase() ? x.replace(/\b\p{L}/gu, (c) => c.toUpperCase()) : x);
const tidyRole = (r: string) =>
  r.trim().split(/\s+/).map((w) => (ACRONYMS.includes(w.toLowerCase()) ? (w.toLowerCase() === "genai" ? "GenAI" : w.toLowerCase() === "mlops" ? "MLOps" : w.toUpperCase()) : w === w.toLowerCase() ? w[0].toUpperCase() + w.slice(1) : w)).join(" ");
const article = (w: string) => (/^([aeiou]|ML\b|AI\b|LLM\b|NLP\b|SDE\b|SWE\b|UI\b|UX\b|MLOps)/i.test(w) && !/^(u[nk]i|use)/i.test(w) ? "an" : "a");

export function tidyIntro(d: Omit<IntroData, "message">) {
  return { ...d, name: titleIfLower(d.name.trim()), company: d.company.trim() === d.company.trim().toLowerCase() && d.company.trim().length <= 4 ? d.company.trim().toUpperCase() : titleIfLower(d.company.trim()), role: tidyRole(d.role) };
}

export function draftIntro(raw: Omit<IntroData, "message">, fitRole?: string) {
  const d = tidyIntro(raw);
  const role = d.role.replace(/\s+role$/i, "");
  const fit = fitRole && tidyRole(fitRole) !== role ? ` It lines up well with the ${tidyRole(fitRole)} work on your site.` : "";
  return `Hi Mukassir,\n\nI'm ${d.name} from ${d.company}. I came across your portfolio and would like to talk to you about ${article(role)} ${role} role.${fit} Would you be open to a short call this week or next?\n\nYou can reach me at ${d.email}.\n\nBest regards,\n${d.name}\n${d.company}`;
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const site = useSite();
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: "hello",
      role: "assistant",
      text: "Hi! I'm Mukassir's AI. Ask about his work, paste a job description, or tell me to show you something. I'll drive the page.",
    },
  ]);
  const [busy, setBusy] = useState(false);
  const [audience, setAudience] = useState<Audience>("recruiter");
  const [mode, setMode] = useState<Mode>("ask");
  const [introStep, setIntroStep] = useState<IntroStep>(null);
  const intro = useRef<Partial<IntroData>>({});
  const siteRef = useRef(site);
  siteRef.current = site;

  const patch = (id: string, f: (m: Msg) => Msg) => setMessages((ms) => ms.map((m) => (m.id === id ? f(m) : m)));
  const say = (text: string, extra: Partial<Msg> = {}) => setMessages((ms) => [...ms, { id: uid(), role: "assistant", text, ...extra }]);

  const cancelIntro = useCallback(() => {
    setIntroStep(null);
    intro.current = {};
  }, []);

  /** Deterministic slot-filling for the intro handoff (no LLM needed). */
  const introTurn = (text: string): boolean => {
    const t = text.trim();
    if (/^(cancel|stop|never ?mind|no thanks)$/i.test(t)) {
      cancelIntro();
      say("No problem, cancelled. Ask me anything else.");
      return true;
    }
    switch (introStep) {
      case "name":
        intro.current.name = t.slice(0, 80);
        setIntroStep("company");
        say(`Nice to meet you, ${intro.current.name.split(" ")[0]}. Which company are you with?`);
        return true;
      case "company":
        intro.current.company = t.slice(0, 100);
        setIntroStep("email");
        say("What's the best email for Mukassir to reply to?");
        return true;
      case "email":
        if (!EMAIL_RE.test(t)) {
          say("That doesn't look like an email address. Could you check it?");
          return true;
        }
        intro.current.email = t;
        setIntroStep("role");
        say(siteRef.current.fit ? `And the role? Is it ${siteRef.current.fit.role}? (Reply "yes" or type the title.)` : "And which role is this for?");
        return true;
      case "role": {
        const fitRole = siteRef.current.fit?.role;
        intro.current.role = /^(y|yes|yep|yeah|correct|right)\b/i.test(t) && fitRole ? fitRole : t.slice(0, 120);
        const d = intro.current as Omit<IntroData, "message">;
        setIntroStep("draft");
        say("Here's a draft. Edit anything you like, then send it.", { intro: { ...d, message: draftIntro(d, fitRole) } });
        return true;
      }
    }
    return false;
  };

  const ask = useCallback(
    async (raw: string, opts?: { mode?: Mode }) => {
      const text = raw.trim();
      if (!text || busy) return;
      const m = opts?.mode ?? mode;
      const user: Msg = { id: uid(), role: "user", text };
      setMessages((ms) => [...ms, user]);
      if (introStep && introStep !== "draft" && introTurn(text)) return;
      if (introStep === "draft") cancelIntro();

      const id = uid();
      setMessages((ms) => [...ms, { id, role: "assistant", text: "", pending: true }]);
      setBusy(true);
      if (m === "jd") siteRef.current.setJdText(text);

      try {
        const history = [...messages.filter((x) => !x.pending && x.id !== "hello"), user].slice(-6).map((x) => ({ role: x.role, content: x.text }));
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history, audience, mode: m === "jd" ? "jd" : "chat" }),
        });
        if (!res.ok || !res.body) {
          const j = await res.json().catch(() => ({}));
          patch(id, (x) => ({ ...x, pending: false, error: true, text: j.error || "I couldn't answer that just now. Please ask again." }));
          return;
        }
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = "";
        const queue: StreamEvent[] = [];
        let running = Promise.resolve();
        const handle = (e: StreamEvent) => {
          switch (e.type) {
            case "text":
              patch(id, (x) => ({ ...x, pending: false, text: x.text + e.delta }));
              break;
            case "action":
              running = running.then(() => siteRef.current.runActions([e.action]));
              break;
            case "sources":
              patch(id, (x) => ({ ...x, sources: e.ids }));
              break;
            case "fit":
              siteRef.current.setFit(e.report);
              patch(id, (x) => ({ ...x, pending: false, fit: e.report }));
              break;
            case "code":
              patch(id, (x) => ({ ...x, pending: false, code: e.snippet }));
              break;
            case "intro":
              intro.current = {};
              setIntroStep("name");
              break;
            case "error":
              patch(id, (x) => ({ ...x, pending: false, error: true, text: e.message }));
              break;
          }
        };
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          for (const l of lines) {
            if (!l.trim()) continue;
            try {
              queue.push(JSON.parse(l));
            } catch {}
          }
          while (queue.length) handle(queue.shift()!);
        }
        await running;
      } catch {
        patch(id, (x) => ({ ...x, pending: false, error: true, text: "Connection hiccup. Please ask again." }));
      } finally {
        setBusy(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [busy, mode, audience, messages, introStep],
  );

  return (
    <Ctx.Provider value={{ messages, busy, audience, setAudience, mode, setMode, introStep, ask, cancelIntro }}>{children}</Ctx.Provider>
  );
}
