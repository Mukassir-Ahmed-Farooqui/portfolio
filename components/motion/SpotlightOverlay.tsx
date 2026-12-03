"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useSite } from "../SiteProvider";

type R = { x: number; y: number; w: number; h: number; r: number };

/** Dims the page with an SVG mask and cuts glowing holes around the spotlighted sources. */
export function SpotlightOverlay() {
  const { spotlight } = useSite();
  const [rects, setRects] = useState<R[]>([]);

  useEffect(() => {
    if (!spotlight.length) {
      setRects([]);
      return;
    }
    let raf = 0;
    const tick = () => {
      const next: R[] = [];
      for (const id of spotlight) {
        document.querySelectorAll(`[data-source="${id}"]`).forEach((el) => {
          const b = el.getBoundingClientRect();
          if (b.width && b.bottom > 0 && b.top < innerHeight) {
            const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 16;
            next.push({ x: b.left - 6, y: b.top - 6, w: b.width + 12, h: b.height + 12, r: radius + 6 });
          }
        });
      }
      setRects((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [spotlight]);

  return (
    <AnimatePresence>
      {spotlight.length > 0 && (
        <motion.svg
          key="spot"
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
        >
          <defs>
            <mask id="spot-mask">
              <rect width="100%" height="100%" fill="white" />
              {rects.map((r, i) => (
                <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} rx={r.r} fill="black" />
              ))}
            </mask>
            <filter id="spot-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          <rect width="100%" height="100%" fill="rgba(5,5,5,0.68)" mask="url(#spot-mask)" />
          {rects.map((r, i) => (
            <g key={i}>
              <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={r.r} fill="none" stroke="var(--violet)" strokeWidth="6" opacity=".55" filter="url(#spot-glow)" />
              <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={r.r} fill="none" stroke="var(--violet)" strokeWidth="1.5" />
            </g>
          ))}
        </motion.svg>
      )}
    </AnimatePresence>
  );
}
