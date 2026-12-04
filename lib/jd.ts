import "server-only";
import { evidence, gapTerms, profile, roleTemplates, sourceLabel } from "./knowledge";
import { PROJECT_IDS, type FitMatch, type PublicFit } from "./agent";

/** Full report. Server-only: score and gaps are private to Mukassir (sent only in the intro email). */
export type FitReport = PublicFit & { score: number | null; gaps: string[] };

const norm = (s: string) => " " + s.toLowerCase().replace(/[“”"'’()[\]{}:;!?]/g, " ").replace(/\s+/g, " ") + " ";
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const has = (text: string, alias: string) => new RegExp(`(^|[^a-z0-9+#])${esc(alias.toLowerCase())}($|[^a-z0-9+#])`).test(text);
const any = (text: string, list: string[]) => list.some((w) => has(text, w));
// ---------------------------------------------------------------------------
// JD match (deterministic skill overlap)
// ---------------------------------------------------------------------------
export function looksLikeJD(q: string): boolean {
  const t = q.toLowerCase();
  return q.length > 260 || /(responsibilit|requirement|qualification|we are looking|you will|must have|nice to have|years of experience|job description)/.test(t);
}

const REASONS: Record<string, string> = {
  "open-doc": "production RAG with hybrid retrieval, reranking and measured evals, live on free tiers",
  "quick-dataset": "LLM data pipeline with cost estimates, grounding checks and full lineage",
  safeplate: "full-stack Next.js + Postgres/PostGIS platform with an LLM extraction pipeline",
  safescreen: "on-device Android app with Keystore-bound PBKDF2 and tamper logging",
  sitescout: "a chat-driven sandboxed CLI crawler with validated tool calls, SSE streaming and SSRF guards",
  airgap: "offline LLM inference on Android via JNI to ggml, with Vulkan offload",
  experience: "part-time full-stack TypeScript developer at NashtaNow, a food-ordering startup",
  research: "first-author fairness-in-ML paper that won the Best Paper Award at ICCMM-26 (two published papers in total)",
  skills: "listed in his skills",
};

export function jdMatch(input: string): FitReport {
  const raw = input.trim();
  let t = norm(raw);
  const head = raw.split(/\n|\.\s/)[0].slice(0, 120);
  const template = roleTemplates.find((r) => r.match.test(head)) ?? roleTemplates.find((r) => r.match.test(raw));
  const isTitleOnly = raw.split(/\s+/).length <= 8;
  if (template && isTitleOnly) t = norm(raw + " " + template.terms.join(" , "));
  const role = template?.role ?? (isTitleOnly ? raw.replace(/\s+/g, " ").slice(0, 60) : "this role");

  const matchedTerms = evidence.filter((e) => any(t, e.aliases));
  const gaps = gapTerms.filter((g) => any(t, g.aliases)).map((g) => g.term);

  // years-of-experience honesty
  const yrs = raw.match(/(\d{1,2})\s*\+?\s*(?:years|yrs)/i);
  const yearsGap = yrs && Number(yrs[1]) >= 2 ? `${yrs[1]}+ years of full-time experience (he graduates in 2027, with part-time startup experience)` : null;

  // score: project-backed evidence counts fully, skill-list-only evidence counts 0.6
  let got = 0;
  for (const m of matchedTerms) got += m.sources.some((s) => s !== "skills") ? 1 : 0.6;
  const total = matchedTerms.length + gaps.length + (yearsGap ? 1 : 0);
  const score = total < 2 ? null : Math.max(8, Math.min(96, Math.round((got / total) * 100)));

  // rank sources
  const bySource = new Map<string, string[]>();
  for (const m of matchedTerms) for (const s of m.sources) bySource.set(s, [...(bySource.get(s) ?? []), m.term]);
  const ranked = [...bySource.entries()]
    .sort((a, b) => (a[0] === "skills" ? 1 : 0) - (b[0] === "skills" ? 1 : 0) || b[1].length - a[1].length)
    .filter(([s]) => s !== "contact");
  const matches: FitMatch[] = ranked.slice(0, 3).map(([source, terms], i) => ({
    n: i + 1,
    source,
    label: sourceLabel(source),
    terms: terms.slice(0, 4),
    why: REASONS[source] ?? "",
  }));

  const projectRank = new Map(ranked.map(([s, terms]) => [s, terms.length]));
  const order = [...PROJECT_IDS].sort((a, b) => (projectRank.get(b) ?? 0) - (projectRank.get(a) ?? 0));

  const allGaps = [...gaps, ...(yearsGap ? [yearsGap] : [])];
  const terms = [...new Set(matchedTerms.map((m) => m.term))];

  // Public, strengths-only summary for the visitor's hiring team. No score, no gaps.
  const summary = [
    `${profile.name}: relevant to ${role}`,
    `${profile.education}.`,
    "",
    "Strongest evidence:",
    ...matches.map((m) => `${m.n}. ${m.label}: ${m.why}${m.terms.length ? ` (${m.terms.join(", ")})` : ""}`),
    "",
    `Contact: ${profile.email} · ${profile.linkedin}`,
    `Résumé: ${profile.resume}`,
  ].join("\n");

  return { role, score, gaps: allGaps, matches, order, terms, summary };
}

export const toPublic = (r: FitReport): PublicFit => ({ role: r.role, matches: r.matches, order: r.order, terms: r.terms, summary: r.summary });

export function fitNarrative(r: PublicFit): string {
  if (!r.matches.length) return "I couldn't find specific skills in that to match. Paste the full job description and I'll point you to his most relevant work.";
  const top = r.matches.map((m) => m.label);
  return `For ${r.role}, his most relevant work is ${top.slice(0, -1).join(", ")}${top.length > 1 ? " and " : ""}${top.at(-1)}. I've moved the closest projects to the front of Selected Work; tap a citation to see the evidence.`;
}
