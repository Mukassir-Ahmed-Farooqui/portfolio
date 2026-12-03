"use client";
import { motion } from "framer-motion";
import { experience } from "@/lib/knowledge";
import { Reveal, RevealTitle } from "../motion/Reveal";
import { Scramble } from "../motion/Scramble";

export function Experience() {
  return (
    <section id="experience" className="relative mx-auto max-w-[1440px] px-5 py-24 md:px-[72px] md:py-32">
      <Scramble text="02 / Experience" className="label mb-4 block" />
      <RevealTitle className="mb-12 md:mb-16">
        Where I <span className="text-lime-ink">work</span>
      </RevealTitle>
      <div data-source="experience" className="relative rounded-3xl">
        <motion.div
          aria-hidden
          className="absolute left-[7px] top-2 hidden w-px origin-top bg-gradient-to-b from-lime via-violet to-transparent md:block"
          style={{ height: "calc(100% - 16px)" }}
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        />
        <div className="space-y-6 md:space-y-10">
          {experience.map((j, i) => (
            <Reveal key={j.company} delay={i * 0.1}>
              <div className="relative grid gap-6 md:grid-cols-[260px_1fr] md:pl-12">
                <span className={`absolute left-0 top-2 hidden h-[15px] w-[15px] rounded-full border-2 md:block ${i === 0 ? "border-lime bg-lime shadow-[0_0_16px_var(--lime)]" : "border-line bg-bg"}`} />
                <div>
                  <div className="label">{j.period}</div>
                  <div className="mt-2 font-display text-3xl font-medium tracking-tight">{j.company}</div>
                  <div className="mt-1 text-sm text-muted">{j.context} · {j.location}</div>
                </div>
                <div className="card sheen relative rounded-3xl p-6 md:p-8">
                  <div className="text-lg font-medium">{j.role}</div>
                  <ul className="mt-4 space-y-3">
                    {j.points.map((pt) => (
                      <li key={pt} className="flex gap-3 text-[15px] leading-relaxed text-muted">
                        <span className="mt-2.5 h-1 w-3 shrink-0 rounded-full bg-lime" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {j.stack.map((s) => (
                      <span key={s} className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted">{s}</span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
