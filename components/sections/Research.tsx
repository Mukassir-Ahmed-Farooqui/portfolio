"use client";
import { papers } from "@/lib/knowledge";
import { Reveal, RevealTitle } from "../motion/Reveal";
import { Scramble } from "../motion/Scramble";
import { Counter } from "../motion/Counter";
import { AwardBadge } from "../ui/AwardBadge";

export function Research() {
  const [lead, second] = papers;
  return (
    <section id="research" className="relative mx-auto max-w-[1440px] px-5 py-24 md:px-[72px] md:py-32">
      <Scramble text="03 / Research" className="label mb-4 block" />
      <RevealTitle className="mb-12 md:mb-16">
        Two papers, <span className="grad-text">one award</span>
      </RevealTitle>
      <div data-source="research" className="grid gap-5 rounded-3xl lg:grid-cols-[1.35fr_1fr]">
        <Reveal>
          <article className="card sheen relative h-full overflow-hidden rounded-3xl border-violet/40 p-6 shadow-[0_30px_80px_-40px_var(--violet)] md:p-10">
            <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full" style={{ background: "radial-gradient(circle, var(--glow-violet), transparent 65%)" }} />
            <AwardBadge label={lead.award} sub={`${lead.venue} · ${lead.year}`} />
            <h3 className="relative mt-8 font-display text-2xl font-medium leading-tight tracking-tight md:text-[34px]">{lead.title}</h3>
            <div className="relative mt-3 font-mono text-xs uppercase tracking-widest text-muted">{lead.role} · {lead.status}</div>
            <p className="relative mt-5 max-w-[640px] leading-relaxed text-muted">{lead.finding}</p>
            <div className="relative mt-8 grid grid-cols-2 gap-6 border-t border-line pt-6">
              {lead.stats.map((s) => (
                <div key={s.label}>
                  <Counter value={s.value} decimals={s.decimals} prefix={s.prefix} className="font-display text-4xl font-medium text-lime-ink" />
                  <div className="mt-1 text-xs text-muted">{s.label}</div>
                </div>
              ))}
            </div>
          </article>
        </Reveal>
        <Reveal delay={0.12}>
          <article className="card sheen relative flex h-full flex-col rounded-3xl p-6 md:p-10">
            <span className="w-fit rounded-full border border-lime/40 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-lime-ink">Oral presentation</span>
            <h3 className="mt-6 font-display text-2xl font-medium leading-tight tracking-tight">{second.title}</h3>
            <div className="mt-3 font-mono text-xs uppercase tracking-widest text-muted">{second.role} · {second.venue}</div>
            <p className="mt-5 leading-relaxed text-muted">{second.finding}</p>
            <div className="mt-auto grid grid-cols-3 gap-4 border-t border-line pt-6">
              {second.stats.map((s) => (
                <div key={s.label}>
                  <Counter value={s.value} decimals={s.decimals} suffix={s.suffix} className="font-display text-2xl font-medium text-lime-ink md:text-3xl" />
                  <div className="mt-1 text-[11px] leading-snug text-muted">{s.label}</div>
                </div>
              ))}
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
