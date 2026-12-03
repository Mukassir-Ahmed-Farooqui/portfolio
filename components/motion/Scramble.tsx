"use client";
import { useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·<>_-";

/** Mono label that decodes from random glyphs when it scrolls into view (and on hover). */
export function Scramble({ text, className = "label", as: Tag = "span", delay = 0 }: { text: string; className?: string; as?: "span" | "p" | "div"; delay?: number }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [out, setOut] = useState(text);
  const raf = useRef(0);

  const run = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const dur = 420 + text.length * 14;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const reveal = Math.floor(p * text.length);
      setOut(
        text
          .split("")
          .map((c, i) => (i < reveal || c === " " ? c : CHARS[(Math.random() * CHARS.length) | 0]))
          .join(""),
      );
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (!inView) return;
    const t = setTimeout(run, delay);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  return (
    <Tag ref={ref as never} className={className} onMouseEnter={run} aria-label={text}>
      <span aria-hidden>{out}</span>
    </Tag>
  );
}
