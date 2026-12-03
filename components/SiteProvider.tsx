"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import type { Action, PublicFit, ThemeMode } from "@/lib/agent";
import type { WorkTag } from "@/lib/knowledge";
import { projects } from "@/lib/knowledge";

type Ghost = { x: number; y: number; visible: boolean; label: string };

type Site = {
  ready: boolean;
  setReady: (v: boolean) => void;
  theme: ThemeMode;
  setTheme: (m: ThemeMode) => void;
  spotlight: string[];
  setSpotlight: (ids: string[]) => void;
  filter: WorkTag;
  setFilter: (t: WorkTag) => void;
  order: string[];
  setOrder: (o: string[]) => void;
  openProject: string | null;
  setOpenProject: (id: string | null) => void;
  ghost: Ghost;
  dockOpen: boolean;
  setDockOpen: (v: boolean) => void;
  heroChatVisible: boolean;
  setHeroChatVisible: (v: boolean) => void;
  fit: PublicFit | null;
  setFit: (f: PublicFit | null) => void;
  jdText: string;
  setJdText: (t: string) => void;
  runActions: (actions: Action[]) => Promise<void>;
  focusSource: (id: string) => Promise<void>;
};

const Ctx = createContext<Site | null>(null);
export const useSite = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSite outside provider");
  return c;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const DEFAULT_ORDER = projects.map((p) => p.slug);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const lenis = useLenis();
  const [ready, setReady] = useState(false);
  const [theme, setThemeState] = useState<ThemeMode>("dark");
  const [spotlight, setSpot] = useState<string[]>([]);
  const [filter, setFilter] = useState<WorkTag>("all");
  const [order, setOrderState] = useState<string[]>(DEFAULT_ORDER);
  const [openProject, setOpenProject] = useState<string | null>(null);
  const [ghost, setGhost] = useState<Ghost>({ x: 0, y: 0, visible: false, label: "AI" });
  const [dockOpen, setDockOpen] = useState(false);
  const [heroChatVisible, setHeroChatVisible] = useState(true);
  const [fit, setFit] = useState<PublicFit | null>(null);
  const [jdText, setJdText] = useState("");
  const spotTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const filterRef = useRef(filter);
  filterRef.current = filter;
  const heroRef = useRef(heroChatVisible);
  heroRef.current = heroChatVisible;

  useEffect(() => {
    const t = document.documentElement.dataset.theme as ThemeMode | undefined;
    if (t === "light" || t === "dark") setThemeState(t);
  }, []);

  const setTheme = useCallback((m: ThemeMode) => {
    setThemeState(m);
    document.documentElement.dataset.theme = m;
    try {
      localStorage.setItem("theme", m);
    } catch {}
  }, []);

  const setSpotlight = useCallback((ids: string[]) => {
    setSpot(ids);
    if (spotTimer.current) clearTimeout(spotTimer.current);
    if (ids.length) spotTimer.current = setTimeout(() => setSpot([]), 7000);
  }, []);

  // Any click or Esc clears the spotlight.
  useEffect(() => {
    if (!spotlight.length) return;
    const clear = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Escape") return;
      setSpot([]);
    };
    const t = setTimeout(() => {
      window.addEventListener("pointerdown", clear);
      window.addEventListener("keydown", clear);
    }, 50);
    return () => {
      clearTimeout(t);
      window.removeEventListener("pointerdown", clear);
      window.removeEventListener("keydown", clear);
    };
  }, [spotlight]);

  const setOrder = useCallback((o: string[]) => {
    const rest = DEFAULT_ORDER.filter((id) => !o.includes(id));
    setOrderState([...o.filter((id) => DEFAULT_ORDER.includes(id)), ...rest]);
  }, []);

  const scrollToEl = useCallback(
    async (target: string | HTMLElement | number, offset = -90) => {
      const r = reduced();
      if (lenis) {
        await new Promise<void>((res) => {
          lenis.scrollTo(target, { offset, duration: r ? 0 : 1.15, immediate: r, onComplete: () => res() });
          setTimeout(res, 1500);
        });
      } else {
        if (typeof target === "number") window.scrollTo({ top: target });
        const el = typeof target === "string" ? document.querySelector(target) : typeof target === "number" ? null : target;
        el?.scrollIntoView({ behavior: r ? "auto" : "smooth", block: "start" });
        await sleep(r ? 0 : 700);
      }
    },
    [lenis],
  );

  const moveGhost = useCallback(async (el: Element | null, label = "AI") => {
    if (!el || reduced()) return;
    const anchor = document.querySelector("[data-chat-anchor]:not([data-hidden])");
    const a = anchor?.getBoundingClientRect();
    const from = a && a.width ? { x: a.left + 24, y: a.top + 10 } : { x: window.innerWidth - 80, y: window.innerHeight - 80 };
    setGhost({ ...from, visible: true, label });
    await sleep(40);
    const r = el.getBoundingClientRect();
    setGhost({ x: r.left + Math.min(r.width * 0.5, 220), y: r.top + Math.min(r.height * 0.42, 140), visible: true, label });
    await sleep(620);
    setTimeout(() => setGhost((g) => ({ ...g, visible: false })), 900);
  }, []);

  const runActions = useCallback(
    async (actions: Action[]) => {
      for (const a of actions) {
        switch (a.name) {
          case "setTheme":
            setTheme(a.args.mode);
            break;
          case "filterWork":
            setFilter(a.args.tag);
            await sleep(250);
            break;
          case "reorderWork":
            setOrder(a.args.order);
            break;
          case "scrollTo":
            if (a.args.section !== "hero" && heroRef.current) setDockOpen(true);
            await scrollToEl(a.args.section === "hero" ? 0 : `#${a.args.section}`);
            break;
          case "spotlight": {
            const ids = a.args.ids;
            const els = ids.map((id) => document.querySelector(`[data-source="${id}"]`)).filter(Boolean) as HTMLElement[];
            if (els.length < ids.length && filterRef.current !== "all") {
              setFilter("all");
              await sleep(400);
            }
            const first = document.querySelector(`[data-source="${ids[0]}"]`) as HTMLElement | null;
            if (first) {
              const r = first.getBoundingClientRect();
              if (r.top < 60 || r.bottom > window.innerHeight - 40) {
                if (heroRef.current) setDockOpen(true);
                await scrollToEl(first, -120);
              }
              await moveGhost(first);
            }
            setSpotlight(ids);
            break;
          }
          case "openProject":
            await sleep(300);
            setOpenProject(a.args.id);
            break;
        }
      }
    },
    [moveGhost, scrollToEl, setOrder, setSpotlight, setTheme],
  );

  const focusSource = useCallback(
    async (id: string) => {
      const section = ["experience", "research", "skills", "contact", "education"].includes(id) ? id : "work";
      const el = document.querySelector(`[data-source="${id}"]`);
      if (!el) await runActions([{ name: "scrollTo", args: { section: section as "work" } }]);
      await runActions([{ name: "spotlight", args: { ids: [id] } }]);
    },
    [runActions],
  );

  const value = useMemo<Site>(
    () => ({
      ready, setReady, theme, setTheme, spotlight, setSpotlight, filter, setFilter, order, setOrder,
      openProject, setOpenProject, ghost, dockOpen, setDockOpen, heroChatVisible, setHeroChatVisible,
      fit, setFit, jdText, setJdText, runActions, focusSource,
    }),
    [ready, theme, setTheme, spotlight, setSpotlight, filter, order, setOrder, openProject, ghost, dockOpen, heroChatVisible, fit, jdText, runActions, focusSource],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
