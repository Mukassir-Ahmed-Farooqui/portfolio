// Pure, isomorphic agent logic: action types, the deterministic intent parser,
// grounded local answers, and the JD skill-overlap scorer. No network here.
import { WORK_TAGS, type WorkTag, categories, engineering, faq, localAnswer, projects, sourceLabel, sources } from "./knowledge";

export const SECTIONS = ["hero", "work", "experience", "research", "skills", "contact"] as const;
export type Section = (typeof SECTIONS)[number];
export type Audience = "recruiter" | "engineer";
export type ThemeMode = "dark" | "light";

export const PROJECT_IDS = projects.filter((p) => !p.placeholder).map((p) => p.slug);
export const SOURCE_IDS = sources.map((s) => s.id);

export type Action =
  | { name: "scrollTo"; args: { section: Section } }
  | { name: "spotlight"; args: { ids: string[] } }
  | { name: "filterWork"; args: { tag: WorkTag } }
  | { name: "openProject"; args: { id: string } }
  | { name: "setTheme"; args: { mode: ThemeMode } }
  | { name: "reorderWork"; args: { order: string[] } };

export type FitMatch = { n: number; source: string; label: string; terms: string[]; why: string };
/** What the browser sees after a JD match: strengths only. Score and gaps never leave the server. */
export type PublicFit = {
  role: string;
  matches: FitMatch[];
  order: string[];
  terms: string[];
  summary: string;
};
export type CodeSnippet = {
  id: string;
  title: string;
  repo: string;
  path: string;
  url: string;
  lang: string;
  startLine: number;
  lines: string[];
  highlight: number[];
  explanation: string;
};

/** Server → client stream events (NDJSON). */
export type StreamEvent =
  | { type: "text"; delta: string }
  | { type: "action"; action: Action }
  | { type: "sources"; ids: string[] }
  | { type: "fit"; report: PublicFit }
  | { type: "code"; snippet: CodeSnippet }
  | { type: "intro" }
  | { type: "meta"; mode: "groq" | "local" }
  | { type: "error"; message: string }
  | { type: "done" };

// ---------------------------------------------------------------------------
// Validation (used on Groq tool-call output so the model can't send junk)
// ---------------------------------------------------------------------------
export function validateAction(name: string, raw: unknown): Action | null {
  const a = (raw ?? {}) as Record<string, unknown>;
  switch (name) {
    case "scrollTo":
      return SECTIONS.includes(a.section as Section) ? { name, args: { section: a.section as Section } } : null;
    case "spotlight": {
      const list = Array.isArray(a.ids) ? a.ids : typeof a.projectId === "string" ? [a.projectId] : typeof a.id === "string" ? [a.id] : [];
      const ids = list.filter((x): x is string => typeof x === "string" && SOURCE_IDS.includes(x)).slice(0, 4);
      return ids.length ? { name, args: { ids } } : null;
    }
    case "filterWork":
      return WORK_TAGS.includes(a.tag as WorkTag) ? { name, args: { tag: a.tag as WorkTag } } : null;
    case "openProject":
      return PROJECT_IDS.includes(a.id as string) ? { name, args: { id: a.id as string } } : null;
    case "setTheme":
      return a.mode === "dark" || a.mode === "light" ? { name, args: { mode: a.mode } } : null;
    default:
      return null;
  }
}

/** OpenAI-compatible tool schema sent to Groq. */
export const groqTools = [
  {
    type: "function",
    function: {
      name: "scrollTo",
      description: "Smooth-scroll the portfolio page to a section.",
      parameters: { type: "object", properties: { section: { type: "string", enum: [...SECTIONS] } }, required: ["section"] },
    },
  },
  {
    type: "function",
    function: {
      name: "spotlight",
      description: "Dim the page and glow-ring one or more projects or sections so the visitor sees them.",
      parameters: {
        type: "object",
        properties: { ids: { type: "array", items: { type: "string", enum: SOURCE_IDS }, description: "project or section ids" } },
        required: ["ids"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "filterWork",
      description: "Filter the Selected Work grid by tag.",
      parameters: { type: "object", properties: { tag: { type: "string", enum: [...WORK_TAGS] } }, required: ["tag"] },
    },
  },
  {
    type: "function",
    function: {
      name: "openProject",
      description: "Open the detail drawer for one project.",
      parameters: { type: "object", properties: { id: { type: "string", enum: PROJECT_IDS } }, required: ["id"] },
    },
  },
  {
    type: "function",
    function: {
      name: "setTheme",
      description: "Switch the site between dark and light mode.",
      parameters: { type: "object", properties: { mode: { type: "string", enum: ["dark", "light"] } }, required: ["mode"] },
    },
  },
];

// ---------------------------------------------------------------------------
// Text helpers
// ---------------------------------------------------------------------------
const norm = (s: string) => " " + s.toLowerCase().replace(/[“”"'’()[\]{}:;!?]/g, " ").replace(/\s+/g, " ") + " ";
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const has = (text: string, alias: string) => new RegExp(`(^|[^a-z0-9+#])${esc(alias.toLowerCase())}($|[^a-z0-9+#])`).test(text);
const any = (text: string, list: string[]) => list.some((w) => has(text, w));

const PROJECT_ALIASES: Record<string, string[]> = {
  "open-doc": ["opendoc", "open-doc", "open doc"],
  "quick-dataset": ["quick dataset", "quick-dataset", "quickdataset"],
  safeplate: ["safeplate", "safe plate", "food hygiene", "hygiene"],
  safescreen: ["safescreen", "safe screen", "parental"],
  airgap: ["airgap", "air gap", "offline llm", "offline ai", "offline chat"],
  sitescout: ["sitescout", "site scout", "crawler", "web crawler", "scraper"],
};

const TAG_ALIASES: Record<Exclude<WorkTag, "all">, string[]> = {
  android: ["android", "mobile", "kotlin", "phone"],
  ai: ["ai work", "ai projects", "ai stuff", "llm", "llms", "rag", "machine learning", "ml work", "genai"],
  fullstack: ["full-stack", "full stack", "fullstack", "web work", "web projects", "web apps"],
  python: ["python"],
};

const SECTION_ALIASES: Record<Section, string[]> = {
  hero: ["top", "beginning", "start", "home"],
  work: ["work", "projects", "portfolio"],
  experience: ["experience", "nashtanow", "nashta", "job history", "work history", "career"],
  research: ["research", "paper", "publication", "fairness", "iccmm"],
  skills: ["skills", "stack", "tech stack", "toolkit", "skill"],
  contact: ["contact", "email", "reach him", "get in touch", "hire him", "resume", "résumé", "cv"],
};

const NAV_VERBS = ["show", "take", "go", "scroll", "jump", "navigate", "see", "where", "highlight", "spotlight", "point", "bring", "find", "filter", "only", "open", "display", "view", "walk"];

export function mentionedProjects(text: string): string[] {
  const t = norm(text);
  return PROJECT_IDS.filter((id) => any(t, PROJECT_ALIASES[id]));
}

/** Deterministic intent parser: question → UI actions. Runs with or without a key. */
export function parseIntent(q: string): { actions: Action[]; narration: string } {
  const t = norm(q);
  const actions: Action[] = [];
  const navish = any(t, NAV_VERBS);

  // theme
  if (/(light mode|light theme|lights on|turn on the lights|bright)/.test(t)) {
    actions.push({ name: "setTheme", args: { mode: "light" } });
    return { actions, narration: "Lights on. Switched to light mode." };
  }
  if (/(dark mode|dark theme|lights off|turn off the lights)/.test(t)) {
    actions.push({ name: "setTheme", args: { mode: "dark" } });
    return { actions, narration: "Back to dark mode." };
  }

  const named = mentionedProjects(q);
  const tag = (Object.keys(TAG_ALIASES) as Exclude<WorkTag, "all">[]).find((k) => any(t, TAG_ALIASES[k]));
  const wantsOpen = any(t, ["open", "details", "detail", "deep dive", "expand", "more about"]);

  if (named.length === 1 && wantsOpen) {
    actions.push({ name: "scrollTo", args: { section: "work" } });
    actions.push({ name: "filterWork", args: { tag: "all" } });
    actions.push({ name: "spotlight", args: { ids: named } });
    actions.push({ name: "openProject", args: { id: named[0] } });
    return { actions, narration: `Opening ${sourceLabel(named[0])}.` };
  }
  if (named.length && (navish || named.length > 1)) {
    actions.push({ name: "scrollTo", args: { section: "work" } });
    actions.push({ name: "filterWork", args: { tag: "all" } });
    actions.push({ name: "spotlight", args: { ids: named } });
    return { actions, narration: `Here's ${named.map(sourceLabel).join(" and ")}.` };
  }
  if (tag && (navish || /\b(his|work|projects?)\b/.test(t))) {
    const ids = PROJECT_IDS.filter((id) => categories[id]?.includes(tag));
    actions.push({ name: "scrollTo", args: { section: "work" } });
    actions.push({ name: "filterWork", args: { tag } });
    actions.push({ name: "spotlight", args: { ids } });
    return { actions, narration: `Filtering to his ${tag === "ai" ? "AI" : tag === "fullstack" ? "full-stack" : tag === "android" ? "Android" : "Python"} work: ${ids.map(sourceLabel).join(", ")}.` };
  }
  if (named.length === 1) {
    actions.push({ name: "spotlight", args: { ids: named } });
    return { actions, narration: "" };
  }
  if (navish) {
    const section = (Object.keys(SECTION_ALIASES) as Section[]).find((s) => any(t, SECTION_ALIASES[s]));
    if (section) {
      actions.push({ name: "scrollTo", args: { section } });
      if (section !== "hero" && section !== "work") actions.push({ name: "spotlight", args: { ids: [section] } });
      return { actions, narration: `Taking you to ${section === "hero" ? "the top" : section}.` };
    }
  }
  return { actions, narration: "" };
}

/** Which knowledge sources a piece of text leans on (for source chips). */
export function detectSources(text: string, actions: Action[] = []): string[] {
  const t = norm(text);
  const ids = new Set<string>(mentionedProjects(text));
  if (any(t, ["nashtanow", "nashta"])) ids.add("experience");
  if (any(t, ["fairness", "iccmm-26", "iccmm", "paper"])) ids.add("research");
  if (any(t, ["mukassirahmedfarooqui23@gmail.com", "email"])) ids.add("contact");
  for (const a of actions) {
    if (a.name === "spotlight") a.args.ids.forEach((i) => ids.add(i));
    if (a.name === "openProject") ids.add(a.args.id);
  }
  return [...ids].filter((i) => SOURCE_IDS.includes(i)).slice(0, 5);
}

export const UNKNOWN = "I don't know that about Mukassir.";

/** Deterministic grounded answer for the no-key mode. */
export function localReply(q: string, audience: Audience): { text: string; actions: Action[]; sources: string[] } {
  const intent = parseIntent(q);
  const named = mentionedProjects(q);
  let body = "";

  if (audience === "engineer") {
    const ids = named.length ? named : intent.actions.flatMap((a) => (a.name === "spotlight" ? a.args.ids : [])).filter((i) => engineering[i]);
    if (ids.length) body = ids.slice(0, 2).map((id) => `${sourceLabel(id)}: ${engineering[id]}`).join("\n\n");
  }
  const filtered = intent.actions.find((x) => x.name === "filterWork");
  if (!body && filtered && filtered.name === "filterWork" && filtered.args.tag !== "all") {
    const ids = PROJECT_IDS.filter((id) => categories[id]?.includes(filtered.args.tag));
    body = ids.map((id) => `${sourceLabel(id)}: ${projects.find((p) => p.slug === id)?.tagline}`).join(" ");
  }
  if (!body) {
    const a = localAnswer(q);
    const isOffTopic = !faq.some((f) => f.answer === a) && !a.startsWith("Mukassir is");
    body = isOffTopic ? (intent.actions.length ? "" : `${UNKNOWN} I can only speak to his projects, research, experience and skills.`) : a;
    // Unknown specifics about him (salary, age, hobbies…) → honest unknown.
    if (/\b(salary|age|old|married|girlfriend|wife|religion|address|phone|hobby|hobbies|gpa|cgpa|marks)\b/.test(q.toLowerCase())) body = UNKNOWN;
  }
  const text = [intent.narration, body].filter(Boolean).join(" ");
  return { text: text || UNKNOWN, actions: intent.actions, sources: detectSources(text, intent.actions) };
}

