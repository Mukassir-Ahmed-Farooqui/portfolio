"use client";
import { ReactLenis } from "lenis/react";
import { MotionConfig, useReducedMotion } from "framer-motion";
import { SiteProvider } from "./SiteProvider";
import { ChatProvider } from "./chat/ChatProvider";
import { Preloader } from "./motion/Preloader";
import { Cursor } from "./motion/Cursor";
import { ScrollProgress } from "./motion/ScrollProgress";
import { SpotlightOverlay } from "./motion/SpotlightOverlay";
import { GhostPointer } from "./motion/GhostPointer";
import { ProjectDrawer } from "./sections/ProjectDrawer";
import { ChatDock } from "./chat/ChatDock";

export function Providers({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <MotionConfig reducedMotion="user">
      <ReactLenis root options={{ lerp: reduce ? 1 : 0.1, smoothWheel: !reduce, wheelMultiplier: 1 }}>
        <SiteProvider>
          <ChatProvider>
            <Preloader />
            <ScrollProgress />
            {children}
            <SpotlightOverlay />
            <GhostPointer />
            <ProjectDrawer />
            <ChatDock />
            <Cursor />
          </ChatProvider>
        </SiteProvider>
      </ReactLenis>
    </MotionConfig>
  );
}
