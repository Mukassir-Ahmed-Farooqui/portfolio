"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import type { PublicFit } from "@/lib/agent";
import { useSite } from "../SiteProvider";
import { ResumeButton } from "./ResumeButton";

/** Strengths-only fit report. The numeric score and gaps stay server-side by design. */
export function FitCard({ fit }: { fit: PublicFit }) {
  const { focusSource } = useSite();
  const [copied, setCopied] = useState(false);
  if (!fit.matches.length) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 220, damping: 22 }}
      className="mt-2 overflow-hidden rounded-2xl border border-violet/40 bg-violet/[0.06] p-4"
    >
      <div className="label text-[10px] text-violet">Fit report</div>
      <div className="mt-1 font-display text-lg font-medium leading-tight">Why Mukassir fits {fit.role}</div>
      <ol className="mt-3 space-y-2.5">
        {fit.matches.map((m, i) => (
          <motion.li key={m.source} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.1 }} className="text-[13px] leading-snug">
            <span className="font-medium">{m.label}</span>
            <button
              type="button"
              onClick={() => focusSource(m.source)}
              className="ml-1 inline-grid h-[18px] min-w-[18px] place-items-center rounded bg-lime px-1 align-[1px] font-mono text-[10px] font-bold text-[#0a0a0a] transition-transform hover:scale-110"
              aria-label={`Show source ${m.n}: ${m.label}`}
            >
              {m.n}
            </button>
            <span className="text-muted">: {m.why}.</span>
            {m.terms.length > 0 && (
              <span className="mt-1 flex flex-wrap gap-1">
                {m.terms.map((t) => (
                  <span key={t} className="rounded-full border border-line px-1.5 py-px font-mono text-[10px] text-muted">{t}</span>
                ))}
              </span>
            )}
          </motion.li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(fit.summary);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            } catch {}
          }}
          className="rounded-full border border-line px-3 py-1.5 text-[12px] transition-colors hover:border-violet"
        >
          {copied ? "✓ Copied" : "Copy summary for my hiring team"}
        </button>
        <ResumeButton fit={fit} />
      </div>
    </motion.div>
  );
}
