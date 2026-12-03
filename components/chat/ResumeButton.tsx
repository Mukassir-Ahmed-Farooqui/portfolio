"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { PublicFit } from "@/lib/agent";

/** Generates a one-page résumé tailored to the matched role, client-side (react-pdf loads on demand). */
export function ResumeButton({ fit, label = "Download résumé for this role" }: { fit: PublicFit | null; label?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const go = async () => {
    if (state === "busy") return;
    setState("busy");
    try {
      const { buildResume } = await import("../resume/buildResume");
      const blob = await buildResume(fit);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Mukassir_Ahmed_Farooqui_Resume${fit ? "_" + fit.role.replace(/[^a-z0-9]+/gi, "_") : ""}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setState("done");
      setTimeout(() => setState("idle"), 2200);
    } catch {
      setState("idle");
      window.open("/Mukassir_Ahmed_Farooqui_Resume.pdf", "_blank");
    }
  };
  return (
    <button type="button" onClick={go} className="relative overflow-hidden rounded-full bg-lime px-3 py-1.5 text-[12px] font-medium text-[#0a0a0a]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={state} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} className="relative z-10 inline-flex items-center gap-1.5">
          {state === "busy" && (
            <motion.svg width="12" height="12" viewBox="0 0 24 24" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}>
              <path d="M12 2a10 10 0 0110 10" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
            </motion.svg>
          )}
          {state === "idle" ? label : state === "busy" ? "Tailoring…" : "✓ Downloaded"}
        </motion.span>
      </AnimatePresence>
      {state === "busy" && (
        <motion.span className="absolute inset-y-0 left-0 bg-white/40" initial={{ width: "0%" }} animate={{ width: "92%" }} transition={{ duration: 1.6, ease: "easeOut" }} />
      )}
    </button>
  );
}
