"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useSite } from "../SiteProvider";

/** The "AI is driving" pointer that glides from the chat to whatever the agent is showing. */
export function GhostPointer() {
  const { ghost } = useSite();
  return (
    <AnimatePresence>
      {ghost.visible && (
        <motion.div
          aria-hidden
          className="pointer-events-none fixed left-0 top-0 z-[80]"
          initial={{ opacity: 0, x: ghost.x, y: ghost.y, scale: 0.6 }}
          animate={{ opacity: 1, x: ghost.x, y: ghost.y, scale: 1 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ type: "spring", stiffness: 90, damping: 18, mass: 0.8 }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" className="drop-shadow-[0_0_10px_var(--violet)]">
            <path d="M3 2l7.5 19 2.6-7.9L21 10.5z" fill="var(--violet)" stroke="#0a0a0a" strokeWidth="1.2" strokeLinejoin="round" />
          </svg>
          <span className="absolute left-6 top-5 whitespace-nowrap rounded-full bg-violet px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-widest text-[#0a0a0a]">
            AI is driving
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
