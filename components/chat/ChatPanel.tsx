"use client";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { suggestions, sourceLabel } from "@/lib/knowledge";
import { useChat, type Msg } from "./ChatProvider";
import { useSite } from "../SiteProvider";
import { FitCard } from "./FitCard";
import { CodePanel } from "./CodePanel";
import { IntroDraft } from "./IntroDraft";

const JD_CHIPS = ["AI / LLM Engineer", "ML Engineer", "Full-stack Engineer"];

function Typing() {
  return (
    <span className="inline-flex items-center gap-1 py-1" aria-label="Thinking">
      {[0, 1, 2].map((i) => (
        <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-lime" animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />
      ))}
    </span>
  );
}

function Bubble({ m }: { m: Msg }) {
  const { focusSource } = useSite();
  if (m.role === "user")
    return (
      <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-fg/[0.06] px-3.5 py-2.5 text-[14px] leading-relaxed">
        {m.text.length > 280 ? m.text.slice(0, 280) + "…" : m.text}
      </motion.div>
    );
  return (
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-full">
      {(m.text || m.pending) && (
        <div className={`whitespace-pre-wrap rounded-2xl rounded-bl-md border px-3.5 py-2.5 text-[14px] leading-relaxed ${m.error ? "border-red-500/30 bg-red-500/10" : "border-lime/20 bg-lime/[0.08]"}`}>
          {m.pending && !m.text ? <Typing /> : m.text}
        </div>
      )}
      {m.fit && <FitCard fit={m.fit} />}
      {m.code && <CodePanel s={m.code} />}
      {m.intro && <IntroDraft initial={m.intro} />}
      {m.sources && m.sources.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {m.sources.map((s, i) => (
            <motion.button
              key={s}
              type="button"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => focusSource(s)}
              className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted transition-colors hover:border-violet hover:text-violet"
            >
              ↳ {sourceLabel(s)}
            </motion.button>
          ))}
        </div>
      )}
    </motion.div>
  );
}

export function ChatPanel({ variant }: { variant: "hero" | "dock" }) {
  const { messages, busy, ask, audience, setAudience, mode, setMode, introStep } = useChat();
  const { heroChatVisible } = useSite();
  const [value, setValue] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const submit = (t = value) => {
    if (!t.trim()) return;
    ask(t);
    setValue("");
  };
  const showChips = messages.length <= 1 || (!busy && !introStep);
  const chips = mode === "jd" ? JD_CHIPS : suggestions;
  const hidden = variant === "dock" ? heroChatVisible : !heroChatVisible;

  return (
    <div className={`card relative flex flex-col rounded-[22px] p-4 md:p-5 ${variant === "dock" ? "h-full" : ""}`} data-chat-anchor="" {...(hidden ? { "data-hidden": "" } : {})}>
      <div className="flex items-center justify-between gap-2">
        <div className="label flex items-center gap-2 text-[11px]">
          <span className="h-2 w-2 rounded-full bg-lime shadow-[0_0_12px_var(--lime)]" /> Ask my AI
        </div>
        <LayoutGroup id={`aud-${variant}`}>
          <div className="flex rounded-full border border-line p-0.5 text-[11px]" role="radiogroup" aria-label="Answer depth">
            {(["recruiter", "engineer"] as const).map((a) => (
              <button key={a} type="button" role="radio" aria-checked={audience === a} onClick={() => setAudience(a)} className={`relative rounded-full px-2.5 py-1 capitalize transition-colors ${audience === a ? "text-[#0a0a0a]" : "text-muted"}`}>
                {audience === a && <motion.span layoutId={`aud-pill-${variant}`} className="absolute inset-0 rounded-full bg-lime" />}
                <span className="relative">{a}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
      </div>

      <div className="mt-3 flex gap-4 border-b border-line text-[13px]">
        {(["ask", "jd"] as const).map((m) => (
          <button key={m} type="button" onClick={() => setMode(m)} className={`relative pb-2 transition-colors ${mode === m ? "text-fg" : "text-muted hover:text-fg"}`}>
            {m === "ask" ? "Ask" : "JD Match"}
            {mode === m && <motion.span layoutId={`mode-${variant}`} className="absolute inset-x-0 -bottom-px h-px bg-lime" />}
          </button>
        ))}
      </div>

      <div ref={listRef} data-lenis-prevent className={`mt-3 space-y-3 overflow-y-auto pr-1 ${variant === "hero" ? "max-h-[300px] min-h-[96px]" : "flex-1"}`} aria-live="polite">
        {messages.map((m) => (
          <Bubble key={m.id} m={m} />
        ))}
      </div>

      <AnimatePresence mode="popLayout">
        {showChips && (
          <motion.div key={mode} className="mt-3 flex flex-wrap gap-1.5" initial="h" animate="s" exit="h" variants={{ s: { transition: { staggerChildren: 0.06 } } }}>
            {chips.map((c) => (
              <motion.button
                key={c}
                type="button"
                variants={{ h: { opacity: 0, y: 6, scale: 0.95 }, s: { opacity: 1, y: 0, scale: 1 } }}
                onClick={() => (mode === "jd" ? ask(c, { mode: "jd" }) : ask(c))}
                className="rounded-full border border-line px-3 py-1.5 text-[12px] text-muted transition-colors hover:border-lime hover:text-fg"
              >
                {c}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <form
        className="mt-3 flex items-end gap-2 rounded-[20px] border border-line py-1.5 pl-4 pr-1.5 transition-colors focus-within:border-lime/60"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <textarea
          ref={inputRef}
          value={value}
          rows={mode === "jd" ? 2 : 1}
          maxLength={mode === "jd" ? 6000 : 600}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={introStep ? "Type your answer…" : mode === "jd" ? "Paste a job description or a role title…" : "Ask anything about Mukassir…"}
          aria-label="Message"
          className="max-h-32 min-h-[34px] flex-1 resize-none bg-transparent py-1.5 text-[14px] text-fg outline-none placeholder:text-muted"
        />
        <motion.button whileTap={{ scale: 0.9 }} type="submit" disabled={busy || !value.trim()} aria-label="Send" className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-lime font-bold text-[#0a0a0a] transition-opacity disabled:opacity-40">
          ↑
        </motion.button>
      </form>
    </div>
  );
}
