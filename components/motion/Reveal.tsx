"use client";
import { motion } from "framer-motion";

/** Fade + rise + blur-in on scroll. */
export function Reveal({ children, delay = 0, className = "", y = 24 }: { children: React.ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Section heading revealed through a rising clip-path (observed on a wrapper, since a fully clipped target never intersects). */
export function RevealTitle({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }} className={className}>
      <motion.h2
        className="font-display text-[clamp(2.4rem,6vw,5rem)] font-medium leading-[1] tracking-[-0.04em]"
        variants={{ hidden: { clipPath: "inset(0 0 100% 0)", y: 40 }, show: { clipPath: "inset(0 0 -10% 0)", y: 0 } }}
        transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
      >
        {children}
      </motion.h2>
    </motion.div>
  );
}
