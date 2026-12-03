"use client";
import { motion } from "framer-motion";

/** Animated award seal: rotating conic ring, drawn laurel and a light sweep. */
export function AwardBadge({ label = "Best Paper Award", sub = "ICCMM-26" }: { label?: string; sub?: string }) {
  return (
    <motion.div
      className="relative inline-flex items-center gap-4"
      initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
      whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 160, damping: 14 }}
    >
      <div className="relative h-[86px] w-[86px] shrink-0">
        <div className="absolute inset-0 animate-[spin_8s_linear_infinite] rounded-full [background:conic-gradient(from_0deg,var(--lime),var(--violet),var(--lime))]" />
        <div className="absolute inset-[3px] grid place-items-center rounded-full bg-bg">
          <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden>
            {[0, 1].map((side) => (
              <motion.path
                key={side}
                d={side ? "M33 44c9-3 14-11 13-21M37 40c3-2 6-2 8-1M40 34c3-1 5 0 7 1M42 27c2-1 4-1 6 0" : "M23 44c-9-3-14-11-13-21M19 40c-3-2-6-2-8-1M16 34c-3-1-5 0-7 1M14 27c-2-1-4-1-6 0"}
                stroke="var(--lime)"
                strokeWidth="2"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, delay: 0.3 }}
              />
            ))}
            <motion.path
              d="M28 14l3.2 6.6 7.2.9-5.3 5 1.4 7.1L28 30.2l-6.5 3.4 1.4-7.1-5.3-5 7.2-.9z"
              fill="var(--violet)"
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", delay: 0.8, stiffness: 300, damping: 12 }}
              style={{ transformOrigin: "28px 24px" }}
            />
          </svg>
        </div>
      </div>
      <div className="relative overflow-hidden">
        <div className="font-display text-xl font-medium tracking-tight md:text-2xl">{label}</div>
        <div className="label mt-1 text-violet">{sub}</div>
        <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 animate-[sweep_3.2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent mix-blend-overlay" />
      </div>
      <style>{`@keyframes sweep{0%{transform:translateX(0)}60%,100%{transform:translateX(450%)}}`}</style>
    </motion.div>
  );
}
