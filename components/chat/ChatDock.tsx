"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useSite } from "../SiteProvider";
import { ChatPanel } from "./ChatPanel";

/** Floating chat once the hero chat scrolls away, so the agent can keep narrating while it drives. */
export function ChatDock() {
  const { dockOpen, setDockOpen, heroChatVisible, ready } = useSite();
  const show = ready && !heroChatVisible;
  return (
    <>
      <AnimatePresence>
        {show && !dockOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            onClick={() => setDockOpen(true)}
            className="fixed bottom-5 right-5 z-[70] flex items-center gap-2 rounded-full bg-lime py-3 pl-4 pr-5 text-sm font-medium text-[#0a0a0a] shadow-[0_10px_40px_-10px_var(--lime)]"
          >
            <span className="h-2 w-2 rounded-full bg-[#0a0a0a]" /> Ask my AI
          </motion.button>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {show && dockOpen && (
          <motion.div
            className="fixed inset-x-3 bottom-3 z-[70] h-[min(560px,72svh)] md:inset-x-auto md:bottom-5 md:right-5 md:w-[420px]"
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            style={{ background: "var(--bg)", borderRadius: 22 }}
          >
            <button type="button" aria-label="Minimise chat" onClick={() => setDockOpen(false)} className="absolute -top-3 right-4 z-10 grid h-7 w-7 place-items-center rounded-full border border-line bg-bg text-xs text-muted hover:text-fg">
              ✕
            </button>
            <ChatPanel variant="dock" />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
