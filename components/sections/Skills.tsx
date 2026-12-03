"use client";
import { motion, useAnimationFrame, useMotionValue, useTransform } from "framer-motion";
import { useRef } from "react";
import { skillGroups } from "@/lib/knowledge";
import { RevealTitle } from "../motion/Reveal";
import { Scramble } from "../motion/Scramble";

function Row({ items, dir = 1, base = 40 }: { items: string[]; dir?: 1 | -1; base?: number }) {
  const x = useMotionValue(0);
  const speed = useRef(base);
  const target = useRef(base);
  const pct = useTransform(x, (v) => `${v}%`);
  useAnimationFrame((_, dt) => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    speed.current += (target.current - speed.current) * 0.06;
    let next = x.get() - (dir * speed.current * dt) / 10000;
    if (next <= -50) next += 50;
    if (next > 0) next -= 50;
    x.set(next);
  });
  const doubled = [...items, ...items];
  return (
    <div className="overflow-hidden py-2" onMouseEnter={() => (target.current = base * 0.15)} onMouseLeave={() => (target.current = base)}>
      <motion.div style={{ x: pct }} className="flex w-max gap-3 will-change-transform md:gap-4">
        {doubled.map((s, i) => (
          <span key={i} className="whitespace-nowrap rounded-full border border-line px-5 py-3 font-display text-xl tracking-tight transition-colors hover:border-lime hover:text-lime-ink md:px-7 md:py-4 md:text-3xl">
            {s}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export function Skills() {
  const all = skillGroups.flatMap((g) => g.items);
  const half = Math.ceil(all.length / 2);
  return (
    <section id="skills" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-5 md:px-[72px]">
        <Scramble text="04 / Toolkit" className="label mb-4 block" />
        <RevealTitle className="mb-12">
          The <span className="text-lime-ink">stack</span>
        </RevealTitle>
      </div>
      <div data-source="skills" className="space-y-2 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <Row items={all.slice(0, half)} />
        <Row items={all.slice(half)} dir={-1} base={32} />
      </div>
      <div className="mx-auto mt-14 grid max-w-[1440px] gap-6 px-5 sm:grid-cols-2 md:px-[72px] lg:grid-cols-5">
        {skillGroups.map((g) => (
          <div key={g.label}>
            <div className="label mb-3">{g.label}</div>
            <p className="text-sm leading-relaxed text-muted">{g.items.join(" · ")}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
