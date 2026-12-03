"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useSite } from "../SiteProvider";

/** MAF monogram strokes draw in, then a two-panel curtain wipes up to reveal the hero. Once per session. */
export function Preloader() {
  const { setReady } = useSite();
  const [show, setShow] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem("intro") === "1";
      sessionStorage.setItem("intro", "1");
    } catch {}
    if (reduce || seen) {
      setShow(false);
      setReady(true);
      return;
    }
    const t1 = setTimeout(() => setShow(false), 1500);
    const t2 = setTimeout(() => setReady(true), 1750);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [setReady]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div className="fixed inset-0 z-[100] pointer-events-none" aria-hidden exit={{ opacity: 1 }} transition={{ duration: 0.9 }}>
          <motion.div
            className="absolute inset-x-0 top-0 h-1/2 bg-bg"
            initial={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 h-1/2 bg-bg"
            initial={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
          />
          <motion.div className="absolute inset-0 grid place-items-center" exit={{ opacity: 0, scale: 0.92 }} transition={{ duration: 0.35 }}>
            <svg width="132" height="132" viewBox="0 0 132 132" fill="none">
              <motion.rect
                x="2" y="2" width="128" height="128" rx="30" stroke="var(--line)" strokeWidth="2"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: "easeInOut" }}
              />
              {/* M */}
              <motion.path d="M26 86V46l14 22 14-22v40" stroke="var(--fg)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: 0.15, ease: "easeInOut" }} />
              {/* A */}
              <motion.path d="M60 86l11-40 11 40M64 72h14" stroke="var(--lime)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: 0.3, ease: "easeInOut" }} />
              {/* F */}
              <motion.path d="M106 46H90v40M90 64h13" stroke="var(--violet)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.45, ease: "easeInOut" }} />
            </svg>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
