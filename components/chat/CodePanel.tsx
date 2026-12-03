"use client";
import { motion } from "framer-motion";
import type { CodeSnippet } from "@/lib/agent";

const KW: Record<string, string[]> = {
  python: ["def", "class", "return", "if", "elif", "else", "for", "in", "not", "and", "or", "import", "from", "as", "async", "await", "with", "try", "except", "finally", "raise", "None", "True", "False", "is", "lambda", "while", "break", "continue", "pass", "assert"],
  ts: ["export", "function", "const", "let", "return", "if", "else", "for", "of", "in", "import", "from", "type", "interface", "new", "true", "false", "null", "undefined", "async", "await", "switch", "case", "default"],
  kotlin: ["fun", "val", "var", "class", "object", "interface", "return", "if", "else", "when", "try", "catch", "finally", "override", "private", "const", "companion", "import", "package", "suspend", "null", "true", "false", "in", "is", "as", "data", "enum"],
  cpp: ["extern", "return", "auto", "const", "char", "try", "catch", "if", "else", "void", "std", "jstring", "jlong", "jboolean", "nullptr", "true", "false"],
};

function tokens(line: string, lang: string) {
  const kws = new Set(KW[lang] ?? []);
  const out: { t: string; c: string }[] = [];
  const re = /(#.*$|\/\/.*$|"""[^]*?"""|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`|\b\d[\d_.]*\b|\b[A-Za-z_][\w]*\b|\s+|.)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    const t = m[0];
    let c = "";
    if ((lang === "python" && t.startsWith("#")) || t.startsWith("//")) c = "text-muted italic";
    else if (/^["'`]/.test(t)) c = "text-lime-ink";
    else if (/^\d/.test(t)) c = "text-violet";
    else if (kws.has(t)) c = "text-violet";
    else if (/^[A-Z][A-Za-z0-9_]+$/.test(t)) c = "text-fg";
    out.push({ t, c });
  }
  return out;
}

/** Real code from his repo, fetched server-side from GitHub; key lines highlighted. */
export function CodePanel({ s }: { s: CodeSnippet }) {
  const hl = new Set(s.highlight);
  return (
    <motion.figure initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-2 overflow-hidden rounded-2xl border border-line bg-[#0b0b0b] text-[#e6e6e6]">
      <figcaption className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2">
        <span className="flex min-w-0 items-center gap-2">
          <span className="flex gap-1">
            <i className="h-2 w-2 rounded-full bg-white/15" />
            <i className="h-2 w-2 rounded-full bg-white/15" />
            <i className="h-2 w-2 rounded-full bg-lime" />
          </span>
          <span className="truncate font-mono text-[10.5px] text-white/60">{s.repo}/{s.path}</span>
        </span>
        <a href={s.url} target="_blank" rel="noreferrer" className="shrink-0 font-mono text-[10.5px] text-[#c6f432] hover:underline">GitHub ↗</a>
      </figcaption>
      <div data-lenis-prevent className="max-h-[280px] overflow-auto py-2" style={{ ["--fg" as string]: "#e6e6e6", ["--muted" as string]: "#7a7a7a", ["--lime-ink" as string]: "#c6f432", ["--violet" as string]: "#a78bfa" }}>
        <pre className="font-mono text-[11.5px] leading-[1.6]">
          {s.lines.map((line, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(i * 0.018, 0.6) }}
              className={`flex pr-3 ${hl.has(i) ? "bg-[#c6f432]/[0.09] shadow-[inset_2px_0_0_#c6f432]" : ""}`}
            >
              <span className="w-10 shrink-0 select-none pr-3 text-right text-white/25">{s.startLine + i}</span>
              <code className="whitespace-pre">
                {tokens(line, s.lang).map((t, j) => (
                  <span key={j} className={t.c}>{t.t}</span>
                ))}
              </code>
            </motion.div>
          ))}
        </pre>
      </div>
    </motion.figure>
  );
}
