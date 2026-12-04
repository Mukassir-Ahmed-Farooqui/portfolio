"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { profile } from "@/lib/knowledge";
import { useSite } from "../SiteProvider";
import { useChat, tidyIntro, type IntroData } from "./ChatProvider";

/** Editable intro the visitor confirms before it's sent to Mukassir. */
export function IntroDraft({ initial }: { initial: IntroData }) {
  const { jdText } = useSite();
  const { cancelIntro } = useChat();
  const [msg, setMsg] = useState(initial.message);
  const [state, setState] = useState<"edit" | "sending" | "sent" | "mailto" | "error">("edit");
  const [err, setErr] = useState("");
  const shownAt = useRef(Date.now());
  const hp = useRef<HTMLInputElement>(null);

  const t = tidyIntro(initial);
  const subjectText = `Intro: ${t.name} (${t.company}) · ${t.role}`;
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}&su=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(msg)}`;
  const mailtoUrl = `mailto:${profile.email}?subject=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(msg)}`;

  const send = async () => {
    setState("sending");
    try {
      const res = await fetch("/api/intro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...initial, message: msg, jd: jdText, website: hp.current?.value ?? "", elapsed: Date.now() - shownAt.current }),
      });
      const j = await res.json().catch(() => ({}));
      if (j.ok) {
        setState("sent");
        cancelIntro();
      } else if (j.fallback === "mailto") {
        setState("mailto");
        cancelIntro();
      } else {
        setErr(j.error || "Couldn't send. Try again or email him directly.");
        setState("error");
      }
    } catch {
      setErr("Network error. Try again or email him directly.");
      setState("error");
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-2 rounded-2xl border border-line p-3">
      <AnimatePresence mode="wait">
        {state === "sent" ? (
          <motion.div key="ok" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-3 py-2">
            <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden>
              <motion.circle cx="20" cy="20" r="17" stroke="var(--lime)" strokeWidth="2.5" fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />
              <motion.path d="M12 20.5l5.5 5.5L28 15" stroke="var(--lime)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.5 }} />
            </svg>
            <div>
              <div className="text-sm font-medium">Sent to Mukassir</div>
              <div className="text-xs text-muted">He&apos;ll reply to {initial.email}.</div>
            </div>
          </motion.div>
        ) : state === "mailto" ? (
          <motion.div key="mail" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[13px] text-muted">
            <div className="mb-2">Your intro is ready. Send it from Gmail in one click.</div>
            <div className="flex flex-wrap items-center gap-3">
              <a href={gmailUrl} target="_blank" rel="noopener noreferrer" className="rounded-full bg-lime px-4 py-1.5 text-[13px] font-medium text-black transition-transform hover:scale-[1.03]">Open in Gmail ↗</a>
              <a href={mailtoUrl} className="text-xs underline hover:text-fg">Other mail app</a>
            </div>
          </motion.div>
        ) : (
          <motion.div key="edit" exit={{ opacity: 0 }}>
            <div className="label mb-2 text-[10px]">Intro draft · to Mukassir</div>
            <textarea data-lenis-prevent value={msg} onChange={(e) => setMsg(e.target.value)} rows={7} maxLength={2000} className="w-full resize-y rounded-xl border border-line bg-transparent p-2.5 text-[13px] leading-relaxed outline-none focus:border-lime/60" />
            {/* honeypot: hidden from people, irresistible to bots */}
            <input ref={hp} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
            {state === "error" && <div className="mt-1 text-xs text-red-400">{err}</div>}
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={send} disabled={state === "sending"} className="rounded-full bg-lime px-3.5 py-1.5 text-[12px] font-medium text-[#0a0a0a] disabled:opacity-60">
                {state === "sending" ? "Sending…" : "Confirm & send"}
              </button>
              <button type="button" onClick={cancelIntro} className="rounded-full border border-line px-3 py-1.5 text-[12px] text-muted hover:text-fg">Cancel</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
