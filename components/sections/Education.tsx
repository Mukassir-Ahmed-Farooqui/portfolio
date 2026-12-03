"use client";
import { achievements, education } from "@/lib/knowledge";
import { Reveal } from "../motion/Reveal";
import { Scramble } from "../motion/Scramble";

export function Education() {
  return (
    <section id="education" className="relative mx-auto max-w-[1440px] px-5 py-16 md:px-[72px] md:py-20">
      <div data-source="education" className="grid gap-4 rounded-3xl md:grid-cols-3">
        {education.map((e, i) => (
          <Reveal key={e.school} delay={i * 0.08}>
            <div className="card h-full rounded-3xl p-6">
              <Scramble text={`Education · ${e.period}`} className="label block" />
              <div className="mt-4 font-display text-2xl font-medium tracking-tight">{e.short}</div>
              <div className="mt-1 text-sm text-fg/80">{e.degree}</div>
              <div className="mt-4 inline-block rounded-full border border-line px-3 py-1 font-mono text-xs text-lime-ink">{e.score}</div>
            </div>
          </Reveal>
        ))}
        <Reveal delay={0.16}>
          <div className="card h-full rounded-3xl p-6">
            <Scramble text="Achievements" className="label block" />
            <ul className="mt-4 space-y-3">
              {achievements.map((a, i) => (
                <li key={a} className="flex gap-3 text-[15px] leading-snug">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${i === 0 ? "bg-violet shadow-[0_0_10px_var(--violet)]" : "bg-lime"}`} />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
