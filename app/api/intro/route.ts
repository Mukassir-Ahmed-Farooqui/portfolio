import { NextRequest } from "next/server";
import { jdMatch } from "@/lib/jd";
import { profile } from "@/lib/knowledge";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 5 intros / hour / IP
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
}

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, n) : "");

export async function POST(req: NextRequest) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (limited(ip)) return Response.json({ ok: false, error: "Too many intros from this network. Please email him directly." }, { status: 429 });

  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Bad request" }, { status: 400 });
  }

  // Honeypot + time trap: bots fill hidden fields and submit instantly. Pretend success.
  if (clip(b.website, 200) || (typeof b.elapsed === "number" && b.elapsed < 2500)) return Response.json({ ok: true });

  const name = clip(b.name, 80);
  const company = clip(b.company, 100);
  const email = clip(b.email, 200);
  const role = clip(b.role, 120);
  const message = clip(b.message, 2000);
  const jd = clip(b.jd, 6000);
  if (!name || !company || !role || !message || !EMAIL_RE.test(email)) {
    return Response.json({ ok: false, error: "Please check the name, company, email and role." }, { status: 400 });
  }

  // Private fit data: recomputed here, sent only to Mukassir's inbox, never returned to the browser.
  let privateBlock = "No job description was shared.";
  if (jd) {
    const r = jdMatch(jd);
    privateBlock = [
      `Skill-overlap score: ${r.score === null ? "n/a (too little detail)" : `${r.score}%`}`,
      `Strengths: ${r.matches.map((m) => `${m.label} (${m.terms.join(", ")})`).join("; ") || "none detected"}`,
      `Gaps: ${r.gaps.join(", ") || "none detected"}`,
      "",
      "Job description (as pasted):",
      jd,
    ].join("\n");
  }

  const subject = `Portfolio intro: ${name} (${company}) · ${role}`;
  const body = [
    message,
    "",
    "———",
    `From: ${name} <${email}>`,
    `Company: ${company}`,
    `Role: ${role}`,
    "",
    "PRIVATE · JD match (only you see this)",
    privateBlock,
    "",
    "Sent by Ask-my-AI on your portfolio.",
  ].join("\n");

  // 1) Web3Forms. Note: Web3Forms only accepts server-side calls on a paid plan with a safelisted IP.
  const w3f = process.env.WEB3FORMS_ACCESS_KEY;
  if (w3f) {
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: w3f, subject, from_name: "Portfolio · Ask my AI", name, email, replyto: email, message: body }),
        signal: AbortSignal.timeout(10_000),
      });
      const j = (await res.json().catch(() => ({}))) as { success?: boolean };
      if (res.ok && j.success) return Response.json({ ok: true });
    } catch {
      /* try next provider */
    }
  }

  // 2) Resend (free tier allows server-side sends to the account owner's own address).
  const resend = process.env.RESEND_API_KEY;
  if (resend) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${resend}` },
        body: JSON.stringify({ from: "Portfolio <onboarding@resend.dev>", to: [profile.email], reply_to: email, subject, text: body }),
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) return Response.json({ ok: true });
    } catch {
      /* fall through */
    }
  }

  // 3) No working provider: the client opens a prefilled mailto (without the private block).
  return Response.json({ ok: false, fallback: "mailto" });
}
