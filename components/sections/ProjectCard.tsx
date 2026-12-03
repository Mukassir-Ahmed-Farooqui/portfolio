"use client";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";
import type { Project } from "@/lib/knowledge";
import { Counter } from "../motion/Counter";
import { useSite } from "../SiteProvider";

/** Card with cursor-tracked spotlight sheen, 3D tilt and spring hover. */
export function ProjectCard({ p, index }: { p: Project; index: number }) {
  const { setOpenProject } = useSite();
  const ref = useRef<HTMLElement>(null);
  const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 });
  const glare = useTransform(ry, [-8, 8], ["20%", "80%"]);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ref.current.style.setProperty("--mx", `${px * 100}%`);
    ref.current.style.setProperty("--my", `${py * 100}%`);
    const k = p.featured ? 4 : 7;
    ry.set((px - 0.5) * k * 2);
    rx.set(-(py - 0.5) * k * 2);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  if (p.placeholder) {
    return (
      <motion.div layout className="flex flex-col gap-2 rounded-3xl border border-dashed border-line px-6 py-5 text-muted md:col-span-3 md:flex-row md:items-center md:justify-between md:px-7">
        <span className="label">06 · Coming soon</span>
        <span className="font-display text-xl text-fg/70">One more project is on its way.</span>
      </motion.div>
    );
  }

  return (
    <motion.article
      layout
      ref={ref}
      data-source={p.slug}
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className={`sheen card group relative flex flex-col overflow-hidden rounded-3xl p-6 md:p-7 ${p.featured ? "md:col-span-2 md:p-9" : "min-h-[260px]"} ${
        p.featured ? "border-violet/40 shadow-[0_0_0_1px_color-mix(in_srgb,var(--violet)_12%,transparent),0_20px_60px_-30px_var(--violet)]" : ""
      }`}
    >
      <motion.span aria-hidden className="pointer-events-none absolute -top-24 h-48 w-48 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100" style={{ left: glare, background: "radial-gradient(circle, var(--glow-lime), transparent 70%)" }} />
      <div className="relative flex items-start justify-between gap-4">
        <span className={`font-mono text-[11px] uppercase tracking-[0.12em] ${p.featured ? "text-violet" : "text-muted"}`}>
          {String(index + 1).padStart(2, "0")} · {p.tag}
        </span>
        {p.featured && <span className="rounded-full border border-violet/40 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-violet">Featured</span>}
      </div>
      <h3 className={`relative mt-5 font-display font-medium tracking-[-0.03em] ${p.featured ? "text-4xl md:text-6xl" : "text-[28px]"}`}>{p.name}</h3>
      <p className={`relative mt-2 text-fg/80 ${p.featured ? "text-lg md:text-xl" : ""}`}>{p.tagline}</p>
      <p className={`relative mt-4 text-[15px] leading-relaxed text-muted ${p.featured ? "max-w-[620px]" : "line-clamp-3"}`}>{p.description}</p>

      {p.featured && p.stats && (
        <div className="relative mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-7 md:grid-cols-4">
          {p.stats.map((s) => (
            <div key={s.label}>
              <Counter value={s.value} decimals={s.decimals} suffix={s.suffix} prefix={s.prefix} className="font-display text-3xl font-medium tracking-tight text-lime-ink md:text-4xl" />
              <div className="mt-1 text-xs leading-snug text-muted">{s.label}</div>
            </div>
          ))}
          {p.slug === "open-doc" && <div className="col-span-full -mt-2 text-xs text-muted">Measured on a 38-question test set plus 8 unanswerable questions. Re-ranking lifted Recall@1 from 0.447 to 0.605.</div>}
        </div>
      )}
      {!p.featured && p.stats && (
        <div className="relative mt-5 flex flex-wrap gap-x-6 gap-y-2">
          {p.stats.map((s) => (
            <div key={s.label} className="text-sm">
              <Counter value={s.value} decimals={s.decimals} suffix={s.suffix} className="font-display text-xl font-medium text-lime-ink" />
              <span className="ml-1.5 text-muted">{s.label}</span>
            </div>
          ))}
        </div>
      )}

      <div className="relative mt-auto flex flex-wrap items-end justify-between gap-4 pt-7">
        <ul className="flex flex-wrap gap-1.5">
          {p.stack.slice(0, p.featured ? 6 : 4).map((s) => (
            <li key={s} className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted">{s}</li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          {p.live && (
            <a href={p.live} target="_blank" rel="noreferrer" className="rounded-full bg-lime px-3.5 py-1.5 text-sm font-medium text-[#0a0a0a]">Live ↗</a>
          )}
          <button type="button" onClick={() => setOpenProject(p.slug)} className="rounded-full border border-line px-3.5 py-1.5 text-sm transition-colors hover:border-violet">
            Details
          </button>
        </div>
      </div>
    </motion.article>
  );
}
