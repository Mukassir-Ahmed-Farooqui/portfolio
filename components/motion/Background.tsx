"use client";
import { motion, useScroll, useTransform } from "framer-motion";

/** Fixed grid, grain and scroll-parallaxed glow blobs (transform-only). */
export function Background() {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 3000], [0, -420]);
  const y2 = useTransform(scrollY, [0, 3000], [0, 260]);
  const y3 = useTransform(scrollY, [0, 3000], [0, -180]);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <motion.div style={{ y: y1 }} className="absolute right-[-12%] top-[-8%] h-[70vh] w-[70vh] rounded-full will-change-transform"
        >
        <div className="h-full w-full rounded-full" style={{ background: "radial-gradient(circle, var(--glow-lime), transparent 65%)" }} />
      </motion.div>
      <motion.div style={{ y: y2 }} className="absolute left-[18%] top-[62vh] h-[55vh] w-[55vh] rounded-full will-change-transform">
        <div className="h-full w-full rounded-full" style={{ background: "radial-gradient(circle, var(--glow-violet), transparent 65%)" }} />
      </motion.div>
      <motion.div style={{ y: y3 }} className="absolute right-[-6%] top-[-12%] h-[34vh] w-[34vh] rounded-full will-change-transform">
        <div className="h-full w-full rounded-full" style={{ background: "radial-gradient(circle, var(--glow-violet), transparent 65%)" }} />
      </motion.div>
      <div className="grid-bg absolute inset-0" />
      <div className="grain absolute inset-0" />
    </div>
  );
}
