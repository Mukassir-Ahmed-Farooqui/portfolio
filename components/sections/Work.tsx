"use client";
import { LayoutGroup, motion } from "framer-motion";
import { TAG_LABELS, WORK_TAGS, categories, projects } from "@/lib/knowledge";
import { useSite } from "../SiteProvider";
import { RevealTitle } from "../motion/Reveal";
import { Scramble } from "../motion/Scramble";
import { ProjectCard } from "./ProjectCard";

export function Work() {
  const { filter, setFilter, order, fit } = useSite();
  const list = order
    .map((id) => projects.find((p) => p.slug === id)!)
    .filter(Boolean)
    .filter((p) => filter === "all" || p.placeholder ? filter === "all" : categories[p.slug]?.includes(filter));
  // When re-ordered by a JD match, the most relevant project leads (and gets the large slot).
  const featuredId = fit ? list.find((p) => !p.placeholder)?.slug : "open-doc";

  return (
    <section id="work" className="relative mx-auto max-w-[1440px] px-5 py-24 md:px-[72px] md:py-36">
      <div className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
        <div>
          <Scramble text="01 / Selected work" className="label mb-4 block" />
          <RevealTitle>
            Things I&apos;ve <span className="text-lime-ink">shipped</span>
          </RevealTitle>
        </div>
        <LayoutGroup id="filters">
          <div role="tablist" aria-label="Filter projects" className="flex flex-wrap gap-2">
            {WORK_TAGS.map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={filter === t}
                type="button"
                onClick={() => setFilter(t)}
                className={`relative rounded-full px-4 py-2 text-sm transition-colors ${filter === t ? "text-[#0a0a0a]" : "text-muted hover:text-fg"}`}
              >
                {filter === t && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-lime" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                <span className="relative">{TAG_LABELS[t]}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
      </div>
      {fit && (
        <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mb-6 font-mono text-xs uppercase tracking-widest text-violet">
          ● Ordered by relevance to {fit.role}
        </motion.p>
      )}
      <LayoutGroup id="work">
        <motion.div layout className="grid grid-flow-dense grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
          {list.map((p, i) => (
            <ProjectCard key={p.slug} p={{ ...p, featured: p.slug === featuredId }} index={i} />
          ))}
        </motion.div>
      </LayoutGroup>
    </section>
  );
}
