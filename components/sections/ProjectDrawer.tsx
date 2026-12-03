"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useLenis } from "lenis/react";
import { engineering, projects } from "@/lib/knowledge";
import { useSite } from "../SiteProvider";
import { useChat } from "../chat/ChatProvider";

export function ProjectDrawer() {
  const { openProject, setOpenProject } = useSite();
  const { ask } = useChat();
  const lenis = useLenis();
  const p = projects.find((x) => x.slug === openProject);

  useEffect(() => {
    if (!p) return;
    lenis?.stop();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpenProject(null);
    window.addEventListener("keydown", esc);
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", esc);
    };
  }, [p, lenis, setOpenProject]);

  return (
    <AnimatePresence>
      {p && (
        <div className="fixed inset-0 z-[75]" role="dialog" aria-modal aria-label={`${p.name} details`}>
          <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpenProject(null)} />
          <motion.aside
            data-lenis-prevent
            className="card absolute bottom-0 right-0 top-auto max-h-[88svh] w-full overflow-y-auto rounded-t-3xl border-b-0 p-6 md:top-0 md:max-h-none md:w-[560px] md:rounded-l-3xl md:rounded-tr-none md:p-10"
            style={{ background: "var(--bg)" }}
            initial={{ x: 0, y: "100%" }}
            animate={{ x: 0, y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 260, damping: 32 }}
          >
            <div className="flex items-start justify-between gap-4">
              <span className="label">{p.tag}</span>
              <button type="button" onClick={() => setOpenProject(null)} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full border border-line hover:border-violet">✕</button>
            </div>
            <h3 className="mt-4 font-display text-4xl font-medium tracking-tight md:text-5xl">{p.name}</h3>
            <p className="mt-2 text-lg text-fg/80">{p.tagline}</p>
            <p className="mt-5 leading-relaxed text-muted">{p.description}</p>
            <ul className="mt-6 space-y-3">
              {p.points.map((pt, i) => (
                <motion.li key={pt} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.06 }} className="flex gap-3 text-[15px] leading-relaxed">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />
                  {pt}
                </motion.li>
              ))}
            </ul>
            {engineering[p.slug] && (
              <div className="mt-8 rounded-2xl border border-line p-5">
                <div className="label mb-2">Under the hood</div>
                <p className="text-sm leading-relaxed text-muted">{engineering[p.slug]}</p>
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-1.5">
              {p.stack.map((s) => (
                <span key={s} className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted">{s}</span>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {p.live && <a href={p.live} target="_blank" rel="noreferrer" className="rounded-full bg-lime px-4 py-2 text-sm font-medium text-[#0a0a0a]">Live app ↗</a>}
              {p.demo && <a href={p.demo} target="_blank" rel="noreferrer" className="rounded-full border border-line px-4 py-2 text-sm hover:border-violet">Demo video ↗</a>}
              {p.repo && <a href={p.repo} target="_blank" rel="noreferrer" className="rounded-full border border-line px-4 py-2 text-sm hover:border-violet">Code ↗</a>}
              <button
                type="button"
                onClick={() => {
                  setOpenProject(null);
                  ask(`Show me code from ${p.name}`);
                }}
                className="rounded-full border border-violet/50 px-4 py-2 text-sm text-violet hover:bg-violet/10"
              >
                X-ray the code
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
