"use client";
import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { useSite } from "../SiteProvider";
import { Scramble } from "../motion/Scramble";
import { ChatPanel } from "../chat/ChatPanel";
import { profile } from "@/lib/knowledge";

const LINES: { w: string; grad?: boolean }[][] = [
  [{ w: "Building" }, { w: "intelligent", grad: true }],
  [{ w: "things" }, { w: "that" }],
  [{ w: "actually" }, { w: "ship" }],
];

const STRIP = [
  { id: "open-doc", tag: "RAG · Python", name: "OpenDoc", hl: true },
  { id: "research", tag: "Best Paper · ICCMM-26", name: "Fairness under shift" },
  { id: "quick-dataset", tag: "LLM data · BYOK", name: "Quick Dataset" },
  { id: "experience", tag: "Full-stack · TS", name: "NashtaNow" },
];

export function Hero() {
  const { ready, setHeroChatVisible, focusSource } = useSite();
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = chatRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setHeroChatVisible(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [setHeroChatVisible]);

  let i = 0;
  return (
    <section id="hero" className="relative mx-auto flex min-h-[100svh] max-w-[1440px] flex-col px-5 pb-10 pt-28 md:px-[72px] md:pt-40 lg:pb-12">
      <div className="grid flex-1 items-center gap-10 lg:grid-cols-[1fr_420px] lg:gap-10">
        <div>
          {ready && <Scramble text={`${profile.name} — ${profile.role}, Hyderabad`} className="label mb-6 block md:mb-7" delay={150} />}
          {!ready && <span className="label mb-6 block opacity-0 md:mb-7">{profile.name}</span>}
          <h1 className="font-display text-[clamp(3rem,7.6vw,5.9rem)] font-medium leading-[0.95] tracking-[-0.045em]">
            <span className="sr-only">Building intelligent things that actually ship.</span>
            {LINES.map((line, li) => (
              <span key={li} className="block lg:whitespace-nowrap" aria-hidden>
                {line.map((word, wi) => {
                  const d = 0.08 * i++;
                  const last = li === LINES.length - 1 && wi === line.length - 1;
                  return (
                    <span key={wi} className="-mb-[0.1em] inline-block overflow-hidden pb-[0.2em] align-bottom">
                      <motion.span
                        className={`inline-block ${word.grad ? "grad-text" : ""}`}
                        initial={{ y: "110%", filter: "blur(10px)", opacity: 0 }}
                        animate={ready ? { y: "0%", filter: "blur(0px)", opacity: 1 } : {}}
                        transition={{ duration: 1, delay: 0.1 + d, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {word.w}
                        {last && <span className="text-violet">.</span>}
                      </motion.span>
                      {wi < line.length - 1 && <span className="inline-block w-[0.26em]" />}
                    </span>
                  );
                })}
              </span>
            ))}
          </h1>
          <motion.p
            className="mt-7 max-w-[580px] text-[17px] leading-relaxed text-muted md:mt-9 md:text-[19px]"
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.75 }}
          >
            Final-year AIML at CBIT. I build RAG systems with real evals, ship full-stack at NashtaNow, and publish on fairness in ML.
          </motion.p>
          <motion.button
            type="button"
            onClick={() => focusSource("research")}
            className="group mt-6 inline-flex items-center gap-3 rounded-full border border-violet/40 bg-violet/10 py-1.5 pl-1.5 pr-4 text-sm text-fg transition-colors hover:border-violet"
            initial={{ opacity: 0, y: 10 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.95 }}
          >
            <span className="relative grid h-7 w-7 place-items-center rounded-full bg-violet text-[#0a0a0a]">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.2 6.8.7-5.1 4.6 1.5 6.7L12 16.8 5.9 20.2l1.5-6.7L2.3 8.9l6.8-.7z" /></svg>
              <span className="absolute inset-0 animate-ping rounded-full bg-violet/40" />
            </span>
            <span className="text-left">
              <b className="font-medium">Best Paper Award</b> <span className="text-muted">· ICCMM-26<span className="hidden sm:inline">, first author</span></span>
            </span>
            <span className="text-muted transition-transform group-hover:translate-x-1">→</span>
          </motion.button>
        </div>

        <motion.div
          ref={chatRef}
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          animate={ready ? { opacity: 1, y: 0, scale: 1 } : {}}
          transition={{ duration: 1, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <ChatPanel variant="hero" />
        </motion.div>
      </div>

      <motion.div
        className="mt-12 grid grid-cols-2 gap-3 md:gap-[18px] lg:mt-14 lg:grid-cols-4"
        initial="hidden"
        animate={ready ? "show" : "hidden"}
        variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 1.0 } } }}
      >
        {STRIP.map((c) => (
          <motion.button
            type="button"
            key={c.id}
            onClick={() => focusSource(c.id)}
            variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } } }}
            whileHover={{ y: -4 }}
            className={`card rounded-2xl px-4 py-4 text-left md:px-5 ${c.hl ? "border-violet/50 shadow-[0_0_0_1px_color-mix(in_srgb,var(--violet)_14%,transparent),0_10px_40px_-12px_var(--violet)]" : ""}`}
          >
            <span className={`block font-mono text-[10px] uppercase tracking-[0.1em] md:text-[11px] ${c.hl ? "text-violet" : "text-muted"}`}>{c.tag}</span>
            <b className="mt-1 block text-[15px] font-medium md:text-base">{c.name}</b>
          </motion.button>
        ))}
      </motion.div>
    </section>
  );
}
