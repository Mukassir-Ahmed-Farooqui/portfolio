"use client";
import { Magnetic } from "../motion/Magnetic";

type Props = { href?: string; onClick?: () => void; children: React.ReactNode; variant?: "solid" | "ghost"; download?: boolean | string; external?: boolean; className?: string };

export function Button({ href, onClick, children, variant = "solid", download, external, className = "" }: Props) {
  const cls = `group relative inline-flex items-center gap-2 overflow-hidden rounded-full px-5 py-3 text-[15px] font-medium transition-colors ${
    variant === "solid" ? "bg-lime text-[#0a0a0a] hover:shadow-[0_0_30px_-6px_var(--lime)]" : "border border-line text-fg hover:border-violet"
  } ${className}`;
  const inner = (
    <>
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
    </>
  );
  return (
    <Magnetic>
      {href ? (
        <a href={href} className={cls} download={download} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
          {inner}
        </a>
      ) : (
        <button type="button" onClick={onClick} className={cls}>
          {inner}
        </button>
      )}
    </Magnetic>
  );
}
