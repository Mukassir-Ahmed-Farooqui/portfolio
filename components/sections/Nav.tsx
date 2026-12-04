"use client";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { useLenis } from "lenis/react";
import { Monogram } from "../ui/Monogram";
import { Magnetic } from "../motion/Magnetic";
import { useSite } from "../SiteProvider";
import { profile } from "@/lib/knowledge";

const LINKS = [
  ["Work", "#work"],
  ["Research", "#research"],
  ["Experience", "#experience"],
  ["Contact", "#contact"],
] as const;

export function Nav() {
  const lenis = useLenis();
  const { theme, setTheme, ready } = useSite();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 40));
  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    lenis ? lenis.scrollTo(href, { offset: -80, duration: 1.2 }) : document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={ready ? { y: 0, opacity: 1 } : {}}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
      className="fixed inset-x-0 top-0 z-50"
    >
      <nav
        className={`mx-auto flex max-w-[1440px] items-center justify-between px-5 transition-all duration-500 md:px-[72px] ${scrolled ? "py-3" : "py-6 md:py-8"}`}
        aria-label="Primary"
      >
        <div className={`absolute inset-0 -z-10 transition-opacity duration-500 ${scrolled ? "opacity-100" : "opacity-0"}`}>
          <div className="h-full w-full border-b border-line bg-bg/70 backdrop-blur-xl" />
        </div>
        <a href="#main" onClick={(e) => go(e, "#hero")} aria-label="Back to top" data-cursor>
          <Monogram />
        </a>
        <div className="label hidden items-center gap-2 lg:flex">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-violet shadow-[0_0_14px_var(--violet)]" />
          </span>
          <span className="whitespace-nowrap">{profile.status}</span>
        </div>
        <div className="flex items-center gap-1 md:gap-3">
          <ul className="hidden items-center md:flex">
            {LINKS.map(([l, h]) => (
              <li key={h}>
                <Magnetic strength={0.4}>
                  <a href={h} onClick={(e) => go(e, h)} className="block px-4 py-2 text-[15px] text-muted transition-colors hover:text-fg">
                    {l}
                  </a>
                </Magnetic>
              </li>
            ))}
          </ul>
          <Magnetic strength={0.4}>
            <button
              type="button"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-violet hover:text-fg"
            >
              <motion.svg key={theme} initial={{ rotate: -90, scale: 0.5 }} animate={{ rotate: 0, scale: 1 }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {theme === "dark" ? <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" /> : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>}
              </motion.svg>
            </button>
          </Magnetic>
          <a href="#contact" onClick={(e) => go(e, "#contact")} className="rounded-full bg-lime px-4 py-2 text-sm font-medium text-[#0a0a0a] md:hidden">
            Contact
          </a>
        </div>
      </nav>
    </motion.header>
  );
}
