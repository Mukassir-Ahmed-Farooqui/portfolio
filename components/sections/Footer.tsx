"use client";
import { gmailCompose } from "@/lib/gmail";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { profile } from "@/lib/knowledge";

function Letter({ ch, i, total, progress }: { ch: string; i: number; total: number; progress: ReturnType<typeof useScroll>["scrollYProgress"] }) {
  const start = (i / total) * 0.5;
  const y = useTransform(progress, [start, start + 0.45], ["105%", "0%"]);
  return (
    <span className="inline-block overflow-hidden align-bottom">
      <motion.span className="inline-block will-change-transform" style={{ y }}>
        {ch === " " ? "\u00a0" : ch}
      </motion.span>
    </span>
  );
}

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const word = "Mukassir";
  return (
    <footer ref={ref} className="relative overflow-hidden border-t border-line pt-16">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 md:flex-row md:items-center md:justify-between md:px-[72px]">
        <p className="text-sm text-muted">© {new Date().getFullYear()} {profile.name} · Hyderabad</p>
        <nav className="flex gap-6 text-sm text-muted">
          <a className="hover:text-fg" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
          <a className="hover:text-fg" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="hover:text-fg" href={gmailCompose(profile.email)} target="_blank" rel="noopener noreferrer">Email</a>
          <a className="hover:text-fg" href={profile.resume} download>Résumé</a>
        </nav>
      </div>
      <div aria-hidden className="mx-auto mt-10 max-w-[1440px] select-none px-3 md:px-[60px]">
        <div className="font-display text-[clamp(4.5rem,22vw,21rem)] font-medium leading-[0.8] tracking-[-0.06em] text-fg">
          {word.split("").map((c, i) => (
            <Letter key={i} ch={c} i={i} total={word.length} progress={scrollYProgress} />
          ))}
          <span className="inline-block overflow-hidden align-bottom">
            <motion.span className="inline-block text-violet" style={{ y: useTransform(scrollYProgress, [0.5, 0.95], ["105%", "0%"]) }}>.</motion.span>
          </span>
        </div>
      </div>
    </footer>
  );
}
