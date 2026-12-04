// Single source of truth for every fact on the site, in "Ask my AI" and in the tailored résumé.
// Source: his résumé (public/Mukassir_Ahmed_Farooqui_Resume.pdf) and each project's README.
// Never add a fact or metric that isn't in one of those. The phone number stays off the site.

export const profile = {
  name: "Mukassir Ahmed Farooqui",
  short: "Mukassir",
  initials: "MAF",
  role: "AI, Full-Stack & Android Engineer",
  location: "Hyderabad, India",
  education: "Final-year B.E. in Artificial Intelligence & Machine Learning at CBIT, Hyderabad (2023–2027)",
  status: "Open to AI/ML · Full-stack · Backend · Android · 2027",
  email: "mukassirahmedfarooqui23@gmail.com",
  github: "https://github.com/Mukassir-Ahmed-Farooqui",
  linkedin: "https://www.linkedin.com/in/mukassir-ahmed-farooqui-392a63230/",
  resume: "/Mukassir_Ahmed_Farooqui_Resume.pdf",
  // Set NEXT_PUBLIC_SITE_URL in Vercel once the final domain is known.
  site: process.env.NEXT_PUBLIC_SITE_URL || "https://mukassir.vercel.app",
  summary:
    "Full-stack developer and final-year AI & ML student (CBIT, 2027) who ships complete products with React, TypeScript, FastAPI, Node and PostgreSQL. Contributing to a live food-ordering startup; first author of a Best Paper Award–winning paper on ML fairness.",
};

export type Stat = { value: number; decimals?: number; suffix?: string; prefix?: string; label: string };
export type Project = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  points: string[];
  stack: string[];
  tag: string;
  repo?: string;
  live?: string;
  demo?: string;
  featured?: boolean;
  stats?: Stat[];
  placeholder?: boolean;
};

export const projects: Project[] = [
  {
    slug: "open-doc",
    name: "OpenDoc",
    tagline: "Document Q&A with citations.",
    description:
      "A live web app where you upload PDFs and ask questions. Answers stream back with page-level citations, and it declines when the documents don't contain the answer.",
    points: [
      "Hybrid search (vector + keyword, merged with Reciprocal Rank Fusion) with cross-encoder re-ranking; re-ranking raised Recall@1 from 0.447 to 0.605",
      "Defaults chosen from a 10-setup comparison on a 38-question test set plus 8 unanswerable questions",
      "97.3% faithfulness, 97.2% citation precision, 100% correct refusals, 2.05 s median latency",
      "JWT auth, rate limits and a background ingestion queue in Postgres; failures kept as regression tests in pytest + GitHub Actions CI",
    ],
    stack: ["React", "TypeScript", "FastAPI", "pgvector", "Docker", "Groq"],
    tag: "RAG · Python",
    repo: "https://github.com/Mukassir-Ahmed-Farooqui/open-doc",
    live: "https://open-doc-mocha.vercel.app",
    demo: "https://drive.google.com/file/d/1aKeAb076TGruKX4G9jywTGmfQ4lcWsxk/view?usp=sharing",
    featured: true,
    stats: [
      { value: 97.3, decimals: 1, suffix: "%", label: "Faithfulness" },
      { value: 97.2, decimals: 1, suffix: "%", label: "Citation precision" },
      { value: 100, suffix: "%", label: "Correct refusals" },
      { value: 2.05, decimals: 2, suffix: "s", label: "Median latency" },
    ],
  },
  {
    slug: "quick-dataset",
    name: "Quick Dataset",
    tagline: "LLM fine-tuning dataset platform.",
    description:
      "A multi-user platform that turns PDF, Word and Markdown files into training datasets: chunking, question generation, grounded answers (Q&A, MCQ, classification), quality checks, review, and export to JSONL, Alpaca and ShareGPT.",
    points: [
      "Bring-your-own-key for 4 LLM providers (OpenAI, Groq, Gemini, OpenRouter), encrypted at rest",
      "Cost estimate before every run and usage logged per call",
      "15-table PostgreSQL schema (SQLAlchemy, Alembic) with soft deletes, prompt versioning and full-text search",
      "Long jobs run in the background with live progress; 108 backend tests using mock LLM clients",
    ],
    stack: ["React", "TypeScript", "FastAPI", "PostgreSQL"],
    tag: "LLM data · BYOK",
    repo: "https://github.com/Mukassir-Ahmed-Farooqui/quick-dataset",
    stats: [
      { value: 4, label: "LLM providers" },
      { value: 15, label: "Table schema" },
      { value: 108, label: "Backend tests" },
    ],
  },
  {
    slug: "safeplate",
    name: "SafePlate Hyderabad",
    tagline: "Know what's behind the kitchen door.",
    description:
      "A live food-hygiene transparency platform for Hyderabad. Raids, licence suspensions, inspections and evidence-backed citizen reports roll up into one trust-weighted SafePlate Score per restaurant, with a right of reply for businesses and an \"inspect next\" queue for officers.",
    points: [
      "Built for the MJCET × IEEE SMC hackathon",
      "Trust tiers (Verified, Corroborated, Alleged) derived in the database",
      "6-hourly pipeline: news RSS → LLM extraction → fuzzy match → upsert",
      "Runs entirely on free tiers; zero-config demo mode",
    ],
    stack: ["Next.js", "Supabase PostGIS", "Groq", "GitHub Actions"],
    tag: "Civic tech · Next.js",
    repo: "https://github.com/Mukassir-Ahmed-Farooqui/SafePlate",
    live: "https://safeplate-hyderabad.vercel.app",
    stats: [
      { value: 64, label: "Restaurants tracked" },
      { value: 127, label: "Findings recorded" },
    ],
  },
  {
    slug: "safescreen",
    name: "SafeScreen",
    tagline: "On-device parental controls for Android.",
    description:
      "A parental-control app that runs entirely on the child's phone with no account and no internet. Time limits come from Android usage events, and it fails safe: if usage access is revoked, limited apps are paused rather than left unlimited.",
    points: [
      "Salted PBKDF2 PIN bound to a non-exportable Android Keystore key",
      "Clock and time-zone changes can't reset a day or a lockout",
      "Tamper log the parent sees behind the PIN",
    ],
    stack: ["Kotlin", "Jetpack Compose", "Android Keystore"],
    tag: "Android · Security",
    repo: "https://github.com/Mukassir-Ahmed-Farooqui/SafeScreen",
  },
  {
    slug: "airgap",
    name: "Airgap",
    tagline: "Fully local LLM chat on Android.",
    description:
      "An offline Android chat app that runs language-model inference on the device through a native JNI bridge to a ggml backend. No cloud keys, no network, with optional Vulkan GPU offload.",
    points: [
      "MVVM + Repository; tokens stream from C++ into Compose via coroutines",
      "Vulkan offload for faster token generation where supported",
      "Room (SQLite) for conversations and models",
    ],
    stack: ["Kotlin", "Compose", "JNI / C++", "Vulkan", "Room"],
    tag: "On-device AI · Kotlin",
    repo: "https://github.com/Mukassir-Ahmed-Farooqui/Airgap",
  },
  {
    slug: "sitescout",
    name: "SiteScout",
    tagline: "Ask for a website in plain English; a real CLI crawls it.",
    description:
      "A chat app where you name a website and a sandboxed command-line crawler actually runs on the server. You watch each page get fetched live, then get a summary and schema-validated JSON. The model never writes commands; it only fills a validated task spec.",
    points: [
      "LLM fills a Pydantic TaskSpec; an approved-tool registry launches the CLI as an argv list with no shell and no API keys in its env",
      "Live crawl over Server-Sent Events: radial crawl map, process console, honest exit-code statuses (partial, timed out, cancelled)",
      "SSRF guard re-checked on every redirect, robots.txt honoured, Prompt Guard on input and injection scan on crawled pages",
      "Summaries cite only pages really crawled, with a labelled extractive fallback; pytest covers SSRF, extraction and exit codes",
    ],
    stack: ["FastAPI", "Python", "React", "TypeScript", "Groq", "Docker"],
    tag: "AI agents · Python",
    repo: "https://github.com/Mukassir-Ahmed-Farooqui/sitescout",
    live: "https://sitescout-wz36.onrender.com/app",
  },
];

export type Job = { company: string; role: string; context: string; period: string; location: string; points: string[]; stack: string[] };
export const experience: Job[] = [
  {
    company: "NashtaNow",
    role: "Full-Stack Developer (Part-time)",
    context: "Live breakfast and food-ordering startup",
    period: "Current",
    location: "Hyderabad",
    points: [
      "Works in a small team on a TypeScript monorepo: a Fastify API on PostgreSQL (Supabase) serving four React apps for customers, restaurants, delivery partners and admins.",
      "Built features across database, API and UI, including pre-booked breakfast time slots, two-part ratings (food and delivery) and restaurant-level offers and promo codes.",
      "Shipped the customer app to Google Play with Capacitor; fixed a blank-map bug (an origin-restricted map key returning 403 on tiles) and added a secure reviewer login (hashed code, attempt lockout) when OTP SMS failed on Android.",
    ],
    stack: ["TypeScript", "Fastify", "PostgreSQL", "Supabase", "React", "Capacitor"],
  },
  {
    company: "Pixel Quest Solutions",
    role: "Industrial Training Intern (Android)",
    context: "Industrial training",
    period: "Dec 2023 – Jun 2024",
    location: "Hyderabad",
    points: [
      "Developed a doctor–patient Android app in Kotlin with separate flows for doctors and patients.",
      "Implemented push notifications to keep doctors and patients updated within the app.",
    ],
    stack: ["Kotlin", "Android"],
  },
];

export type Paper = {
  id: string;
  title: string;
  venue: string;
  year: string;
  role: string;
  status: string;
  award?: string;
  finding: string;
  stats: Stat[];
  link?: string;
};

export const papers: Paper[] = [
  {
    id: "fairness",
    title: "Fairness Under Distribution Shift: An Empirical Cross-Model Analysis on Tabular Benchmarks",
    venue: "ICCMM-26",
    year: "2026",
    role: "First author",
    status: "Accepted",
    award: "Best Paper Award",
    finding:
      "Tested 3 models on 3 datasets over 5 seeds. Under feature shift, logistic regression's fairness gap grew by 0.26 while Random Forest stayed near 0.03, and the paper shows mathematically why linear models fail this way.",
    stats: [
      { value: 0.26, decimals: 2, prefix: "+", label: "LR fairness-gap growth" },
      { value: 0.03, decimals: 2, prefix: "≈", label: "Random Forest gap" },
    ],
  },
  {
    id: "alzheimers",
    title: "Lightweight CNN Outperforms ImageNet-Pretrained ResNet18 for Alzheimer's Disease Classification",
    venue: "IEEE ICISC 2026",
    year: "2026",
    role: "Co-author",
    status: "Accepted · oral presentation",
    finding:
      "A compact CNN reached 98.3% accuracy on 6,400 brain MRI scans vs 40.41% for a pretrained ResNet18, showing generic transfer learning can fail on medical images.",
    stats: [
      { value: 98.3, decimals: 1, suffix: "%", label: "Compact CNN accuracy" },
      { value: 40.41, decimals: 2, suffix: "%", label: "Pretrained ResNet18" },
      { value: 6400, label: "MRI scans" },
    ],
  },
];

export const research = {
  title: papers[0].title,
  venue: papers[0].venue,
  award: papers[0].award!,
  count: papers.length,
};

export const education = [
  { school: "CBIT (Chaitanya Bharathi Institute of Technology), Hyderabad", short: "CBIT", degree: "B.E. Artificial Intelligence & Machine Learning", score: "CGPA 8.03/10", period: "Aug 2023 – May 2027" },
  { school: "Government Polytechnic College, Hyderabad", short: "Govt. Polytechnic", degree: "Diploma in Computer Science", score: "CGPA 9.36/10", period: "2020 – 2023" },
];

export const achievements = [
  "Best Paper Award, ICCMM-26 (first author)",
  "Smart India Hackathon: internal-round selection",
  "Top performer in CBIT department hackathons",
];

export const skillGroups: { label: string; items: string[] }[] = [
  { label: "Languages", items: ["JavaScript", "TypeScript", "Python", "Java", "SQL", "Kotlin"] },
  { label: "Frontend", items: ["React", "Vite", "Tailwind CSS", "TanStack Query", "React Router"] },
  { label: "Backend", items: ["FastAPI", "Node.js (Fastify)", "REST APIs", "JWT auth", "SQLAlchemy", "Alembic"] },
  { label: "Data & DevOps", items: ["PostgreSQL", "pgvector", "Docker", "GitHub Actions CI", "pytest", "Git", "Linux", "Render", "Vercel"] },
  { label: "AI / ML", items: ["TensorFlow", "PyTorch", "scikit-learn", "CNNs", "RAG", "LLM integration & evaluation"] },
];
export const skills = skillGroups.flatMap((g) => g.items);

export const suggestions = [
  "Show me his Android work",
  "What did his Best Paper find?",
  "How does OpenDoc do citations?",
];

export const knowledgeText = `
NAME: ${profile.name} (goes by Mukassir). Based in ${profile.location}. Phone: not shared here; use email.
SUMMARY: ${profile.summary}
STATUS: Open to AI/ML, full-stack, backend and Android roles starting 2027.
CONTACT: email ${profile.email}; GitHub ${profile.github}; LinkedIn ${profile.linkedin}; résumé PDF on the site.
EDUCATION: ${education.map((e) => `${e.degree}, ${e.school}, ${e.score}, ${e.period}`).join("; ")}.
EXPERIENCE:
${experience.map((j) => `- ${j.role} at ${j.company} (${j.context}, ${j.location}, ${j.period}): ${j.points.join(" ")}`).join("\n")}
RESEARCH (two papers):
${papers.map((r) => `- "${r.title}", ${r.role}, ${r.venue} (${r.year}), ${r.status}${r.award ? `, won the ${r.award}` : ""}. ${r.finding}`).join("\n")}
ACHIEVEMENTS: ${achievements.join("; ")}.
SKILLS: ${skillGroups.map((g) => `${g.label}: ${g.items.join(", ")}`).join(". ")}.
PROJECTS:
${projects
  .filter((p) => !p.placeholder)
  .map((p) => `- ${p.name}: ${p.tagline} ${p.description} ${p.points.join("; ")}. Stack: ${p.stack.join(", ")}.${p.live ? ` Live: ${p.live}.` : ""}${p.repo ? ` Repo: ${p.repo}.` : ""}`)
  .join("\n")}
OTHER PROJECT (on his résumé, not featured on this page yet): Explainable Fingerprint-Based Blood Group Detection: predicts blood group (8 classes) from a fingerprint; weighted ensemble of MobileNetV2, ResNet50 and EfficientNet-B3 at 87% test accuracy; Grad-CAM heatmaps; React on Vercel, Dockerised FastAPI on Render. Repo: https://github.com/Mukassir-Ahmed-Farooqui/Blood-Group-Prediction
`.trim();

export const faq: { keys: string[]; answer: string }[] = [
  { keys: ["impressive", "best", "proud", "flagship", "top", "built", "opendoc", "open-doc", "rag"], answer: "OpenDoc: a live document Q&A app with page-level citations that declines when the answer isn't in the documents. Measured 97.3% faithfulness, 97.2% citation precision and 100% correct refusals on a 38-question test set." },
  { keys: ["open", "hire", "hiring", "role", "roles", "available", "intern", "work with"], answer: "Yes. Mukassir is open to AI/ML, full-stack, backend and Android roles starting 2027, when he graduates from CBIT. Email mukassirahmedfarooqui23@gmail.com, or I can draft an intro for you." },
  { keys: ["research", "paper", "papers", "fairness", "publish", "publication", "iccmm", "award", "best paper", "alzheimer", "icisc", "mri"], answer: "He has two papers. As first author, \"Fairness Under Distribution Shift\" won the Best Paper Award at ICCMM-26: under feature shift, logistic regression's fairness gap grew by 0.26 while Random Forest stayed near 0.03. As co-author, an IEEE ICISC 2026 oral paper showed a compact CNN reaching 98.3% on 6,400 MRI scans vs 40.41% for a pretrained ResNet18." },
  { keys: ["nashtanow", "nashta", "experience", "job", "startup", "company", "full-stack", "fullstack", "intern", "internship", "pixel quest"], answer: "He's a part-time full-stack developer at NashtaNow, a live food-ordering startup, on a TypeScript monorepo (Fastify + PostgreSQL serving four React apps); he shipped the customer app to Google Play. Before that he was an Android intern at Pixel Quest Solutions (Dec 2023 – Jun 2024), building a Kotlin doctor–patient app." },
  { keys: ["quick", "dataset", "fine-tune", "finetune", "fine-tuning"], answer: "Quick Dataset turns PDF, Word and Markdown into fine-tuning datasets, bring-your-own-key across 4 LLM providers, with a cost estimate before every run, a 15-table Postgres schema and 108 backend tests." },
  { keys: ["safeplate", "hygiene", "food", "restaurant", "hackathon"], answer: "SafePlate Hyderabad is a food-hygiene transparency platform built for the MJCET × IEEE SMC hackathon. It folds raids, inspections and citizen reports into one trust-weighted score per restaurant, on free tiers." },
  { keys: ["safescreen", "parental", "android", "kotlin", "app"], answer: "SafeScreen is an on-device parental-control app for Android in Kotlin and Jetpack Compose, with a PBKDF2 PIN bound to the Keystore and a tamper log for parents." },
  { keys: ["sitescout", "crawler", "crawl", "scraper", "scraping", "agent", "agents", "cli", "tool use", "subprocess"], answer: "SiteScout: name a website in chat and a sandboxed CLI crawler really runs on the server. You watch pages being fetched live over SSE, then get a summary and schema-validated JSON. The model only fills a validated task spec; it never writes commands. Live at sitescout-wz36.onrender.com." },
  { keys: ["airgap", "offline", "local", "on-device", "vulkan", "jni"], answer: "Airgap runs LLM chat fully offline on Android: Kotlin and Compose on top, a native JNI bridge to ggml underneath, with optional Vulkan GPU offload." },
  { keys: ["blood", "fingerprint", "grad-cam", "gradcam", "ensemble"], answer: "His Explainable Fingerprint-Based Blood Group Detection app uses a weighted ensemble of MobileNetV2, ResNet50 and EfficientNet-B3 (87% test accuracy) and returns a Grad-CAM heatmap with each prediction." },
  { keys: ["skill", "skills", "stack", "tech", "language", "languages", "know", "tensorflow", "pytorch"], answer: `Languages: JavaScript, TypeScript, Python, Java, SQL, Kotlin. He works across React, FastAPI, Node (Fastify) and PostgreSQL/pgvector, and on the ML side TensorFlow, PyTorch, scikit-learn, RAG and LLM evaluation.` },
  { keys: ["contact", "email", "reach", "mail", "github", "linkedin", "resume", "résumé", "cv"], answer: "Email mukassirahmedfarooqui23@gmail.com, LinkedIn or GitHub, all linked in Contact. His résumé PDF is there too." },
  { keys: ["study", "college", "cbit", "education", "degree", "student", "university", "cgpa", "gpa", "diploma", "polytechnic"], answer: "B.E. in AI & ML at CBIT, Hyderabad (Aug 2023 – May 2027, CGPA 8.03/10), after a Diploma in Computer Science from Government Polytechnic College, Hyderabad (2020 – 2023, CGPA 9.36/10)." },
  { keys: ["achievement", "achievements", "sih", "smart india", "award", "awards"], answer: "Best Paper Award at ICCMM-26, a Smart India Hackathon internal-round selection, and top performer in CBIT department hackathons." },
];

export const OFF_TOPIC = "I only answer questions about Mukassir: his projects, research, experience and skills.";

export function localAnswer(q: string): string {
  const text = q.toLowerCase();
  let best = { score: 0, answer: OFF_TOPIC };
  for (const item of faq) {
    const score = item.keys.reduce((s, k) => (text.includes(k) ? s + (k.length > 4 ? 2 : 1) : s), 0);
    if (score > best.score) best = { score, answer: item.answer };
  }
  if (best.score === 0 && /\b(he|him|his|mukassir|you|your)\b/.test(text)) {
    return "Mukassir is a final-year AIML student at CBIT who builds RAG systems with measured evals, ships full-stack at NashtaNow, and won the Best Paper Award at ICCMM-26. Ask about any of those.";
  }
  return best.answer;
}

// ---------------------------------------------------------------------------
// Agent knowledge: categories, engineer-depth notes, and citable sources.
// ---------------------------------------------------------------------------

export const WORK_TAGS = ["all", "ai", "android", "fullstack", "python"] as const;
export type WorkTag = (typeof WORK_TAGS)[number];

export const TAG_LABELS: Record<WorkTag, string> = {
  all: "All",
  ai: "AI / LLM",
  android: "Android",
  fullstack: "Full-stack",
  python: "Python",
};

export const categories: Record<string, WorkTag[]> = {
  "open-doc": ["ai", "fullstack", "python"],
  "quick-dataset": ["ai", "fullstack", "python"],
  safeplate: ["fullstack", "ai"],
  safescreen: ["android"],
  airgap: ["android", "ai"],
  sitescout: ["ai", "fullstack", "python"],
};

/** Deeper, architecture-level notes used in Engineer mode. Taken from each README. */
export const engineering: Record<string, string> = {
  "open-doc":
    "One stateless FastAPI container, Postgres with pgvector, and S3-compatible storage; no separate vector DB or queue. Ingestion uses magic-byte type checks, structure-aware parent-child chunking and bge-small-en-v1.5 embeddings via fastembed (ONNX), fed by a Postgres job queue (SKIP LOCKED) with an advisory lock so only one ingestion runs at a time. Retrieval fuses pgvector HNSW and Postgres full-text with Reciprocal Rank Fusion, then an optional MiniLM cross-encoder rerank and parent-section expansion; Groq streams the answer with Gemini as fallback, and a low relevance score abstains without calling the LLM. On 38 labelled questions, Recall@5 goes from 0.500 (dense) to 0.684 (hybrid RRF) to 0.763 with rerank.",
  "quick-dataset":
    "FastAPI backend with a repository/service split. Every LLM call goes through one tracked_complete() wrapper that writes exactly one usage-log row; LLMRunner runs calls in parallel (default 8) with rate-limit-aware retries while all DB writes stay in one coroutine. Prompts are append-only versioned, entities soft-delete, and every generation endpoint has a paired /estimate endpoint. JWT access tokens (15 min) plus refresh tokens (30 days).",
  safeplate:
    "Next.js app on Vercel with Supabase Postgres + PostGIS and row-level security on every table. SQL triggers and functions derive trust tiers, the decaying SafePlate Score (90-day time constant), outbreak detection (3+ sickness reports within 2 km in 48 h) and moderation SLAs. A GitHub Actions pipeline runs every 6 hours: Google News RSS, then Groq extraction to strict JSON (Gemini fallback), fuzzy matching and upsert. Citizen photos get magic-byte checks, an EXIF GPS check within 200 m, and SHA-256 plus perceptual-hash duplicate detection.",
  safescreen:
    "Kotlin + Jetpack Compose, fully on-device with no account or network. Time limits are computed from Android usage events; if Usage access is revoked, limited apps are paused rather than left unlimited. The PIN is a salted PBKDF2 hash bound to a non-exportable Android Keystore key, lockouts use the boot clock so clock or time-zone changes can't reset them, and tampering is logged for the parent. No data goes to cloud backup.",
  sitescout:
    "FastAPI orchestrator plus a standalone Python CLI (sitecrawl). gpt-oss-20b turns the prompt into a Pydantic TaskSpec (enum action, clamped limits, URL must be a host the user typed); an approved-tool registry builds an argv list and starts the CLI with asyncio.create_subprocess_exec in its own process group, stdin closed and no secrets in env. stderr JSON-lines events stream to the browser over SSE with Last-Event-ID resume; stdout must validate as sitecrawl.result/v1 and the exit code maps to the shown status. Timeouts and cancel send SIGTERM then SIGKILL to the group. gpt-oss-120b summarises inside an untrusted-content block and citations are kept only if they match crawled pages. Runs on Render's free tier in a non-root container.",
  airgap:
    "MVVM + Repository with no remote backend. Kotlin talks to a native ggml (llama.cpp) engine over JNI; generated tokens come back through callbacks into a coroutine Flow, and the ViewModel batches UI updates (about every 3 tokens) so Compose doesn't over-recompose. Generation runs on Dispatchers.Default, with optional Vulkan GPU offload. Room (SQLite) stores conversations and models; DataStore holds settings.",
};

export type Source = { id: string; label: string; kind: "project" | "section" };

export const sources: Source[] = [
  ...projects.filter((p) => !p.placeholder).map((p) => ({ id: p.slug, label: p.name, kind: "project" as const })),
  { id: "experience", label: "Experience", kind: "section" },
  { id: "education", label: "Education", kind: "section" },
  { id: "research", label: "Best Paper · ICCMM-26", kind: "section" },
  { id: "skills", label: "Skills", kind: "section" },
  { id: "contact", label: "Contact", kind: "section" },
];

export const sourceLabel = (id: string) => sources.find((s) => s.id === id)?.label ?? id;

/**
 * JD-match evidence. Each term lists the sources on this site that prove it.
 * `skills` alone means it is listed as a skill but not shown in a project here.
 */
export const evidence: { term: string; aliases: string[]; sources: string[] }[] = [
  { term: "Python", aliases: ["python"], sources: ["open-doc", "quick-dataset", "skills", "sitescout"] },
  { term: "PyTorch", aliases: ["pytorch", "torch"], sources: ["skills"] },
  { term: "Deep learning", aliases: ["deep learning", "neural network", "neural networks"], sources: ["skills"] },
  { term: "Machine learning", aliases: ["machine learning", "ml", "aiml", "ai/ml"], sources: ["research", "skills"] },
  { term: "RAG", aliases: ["rag", "retrieval augmented", "retrieval-augmented", "retrieval"], sources: ["open-doc"] },
  { term: "LLMs", aliases: ["llm", "llms", "large language model", "genai", "generative ai", "gen ai", "gpt", "prompt"], sources: ["open-doc", "quick-dataset", "airgap", "sitescout"] },
  { term: "Vector search / embeddings", aliases: ["vector", "embedding", "embeddings", "pgvector", "semantic search", "rerank"], sources: ["open-doc"] },
  { term: "LLM evaluation", aliases: ["evaluation", "evals", "eval", "benchmark", "metrics", "faithfulness"], sources: ["open-doc"] },
  { term: "Fine-tuning data", aliases: ["fine-tuning", "fine tuning", "finetuning", "fine-tune", "dataset", "data pipeline", "training data", "annotation"], sources: ["quick-dataset"] },
  { term: "NLP", aliases: ["nlp", "natural language", "text processing"], sources: ["open-doc", "quick-dataset"] },
  { term: "FastAPI / Python APIs", aliases: ["fastapi", "flask", "django", "rest api", "api", "apis", "backend", "back-end"], sources: ["open-doc", "quick-dataset", "sitescout"] },
  { term: "PostgreSQL / SQL", aliases: ["postgres", "postgresql", "sql", "database", "databases", "supabase"], sources: ["open-doc", "quick-dataset", "safeplate"] },
  { term: "TypeScript", aliases: ["typescript", "javascript", "js", "node"], sources: ["experience", "quick-dataset", "safeplate"] },
  { term: "React", aliases: ["react", "frontend", "front-end", "user interface"], sources: ["open-doc", "quick-dataset", "sitescout"] },
  { term: "Next.js", aliases: ["next.js", "nextjs"], sources: ["safeplate", "skills"] },
  { term: "Full-stack", aliases: ["full-stack", "full stack", "fullstack", "web app", "web development"], sources: ["experience", "open-doc", "safeplate"] },
  { term: "Android / Kotlin", aliases: ["android", "kotlin", "jetpack", "compose", "mobile"], sources: ["safescreen", "airgap", "experience"] },
  { term: "On-device / edge AI", aliases: ["on-device", "edge", "offline", "llama.cpp", "ggml", "quantization", "quantized"], sources: ["airgap"] },
  { term: "C++ / JNI", aliases: ["c++", "jni", "native"], sources: ["airgap"] },
  { term: "Security", aliases: ["security", "secure", "cryptography", "auth"], sources: ["sitescout", "safescreen", "open-doc"] },
  { term: "Responsible AI / fairness", aliases: ["fairness", "bias", "responsible ai", "ethics", "ethical"], sources: ["research"] },
  { term: "Research", aliases: ["research", "paper", "publication", "publish"], sources: ["research"] },
  { term: "Docker", aliases: ["docker", "container"], sources: ["open-doc", "skills", "sitescout"] },
  { term: "CI/CD", aliases: ["ci/cd", "github actions", "ci", "continuous integration"], sources: ["safeplate", "open-doc"] },
  { term: "Cloud deployment", aliases: ["deploy", "deployment", "vercel", "render", "production"], sources: ["open-doc", "safeplate", "sitescout"] },
  { term: "Java", aliases: ["java"], sources: ["skills"] },
  { term: "TensorFlow", aliases: ["tensorflow", "keras"], sources: ["skills"] },
  { term: "scikit-learn", aliases: ["scikit-learn", "sklearn", "scikit"], sources: ["research", "skills"] },
  { term: "AI agents / tool use", aliases: ["agent", "agents", "agentic", "tool use", "tool calling", "function calling", "crawler", "web scraping", "scraping", "sse", "streaming"], sources: ["sitescout"] },
  { term: "Computer vision / CNNs", aliases: ["computer vision", "cnn", "cnns", "image classification", "medical imaging"], sources: ["research"] },
  { term: "Node.js", aliases: ["node.js", "nodejs", "fastify", "express"], sources: ["experience"] },
  { term: "Testing", aliases: ["pytest", "testing", "unit tests", "test-driven"], sources: ["quick-dataset", "open-doc"] },
  { term: "Startup experience", aliases: ["startup", "fast-paced", "ownership"], sources: ["experience"] },
];

/** Common JD terms with no evidence on this site. Surfaced honestly as gaps. */
export const gapTerms: { term: string; aliases: string[] }[] = [
  { term: "AWS", aliases: ["aws", "sagemaker", "amazon web services"] },
  { term: "GCP", aliases: ["gcp", "google cloud", "vertex"] },
  { term: "Azure", aliases: ["azure"] },
  { term: "Spark / big data", aliases: ["spark", "hadoop", "databricks", "big data"] },
  { term: "Kafka / streaming infra", aliases: ["kafka", "kinesis", "flink"] },
  { term: "Airflow / orchestration", aliases: ["airflow", "dagster", "prefect"] },
  { term: "MLOps tooling", aliases: ["mlops", "mlflow", "kubeflow", "weights & biases", "wandb"] },
  { term: "OpenCV / detection", aliases: ["opencv", "image segmentation", "object detection"] },
  { term: "Reinforcement learning", aliases: ["reinforcement learning", "rlhf"] },
  { term: "Spring", aliases: ["spring boot", "spring"] },
  { term: "Scala", aliases: ["scala"] },
  { term: "Rust", aliases: ["rust"] },
  { term: "iOS / Swift", aliases: ["ios", "swift"] },
  { term: "Redis", aliases: ["redis"] },
  { term: "Kubernetes", aliases: ["kubernetes", "k8s"] },
  { term: "Go", aliases: ["golang", "go lang"] },
  { term: "GraphQL", aliases: ["graphql"] },
  { term: "Terraform / IaC", aliases: ["terraform", "infrastructure as code"] },
  { term: "Data warehousing", aliases: ["snowflake", "bigquery", "redshift", "dbt"] },
  { term: "BI dashboards", aliases: ["tableau", "power bi", "looker"] },
];

/** Bare role titles expand to the skills such a role usually asks for. */
export const roleTemplates: { match: RegExp; role: string; terms: string[] }[] = [
  { match: /(llm|genai|gen ai|generative|ai engineer|applied ai)/i, role: "AI / LLM Engineer", terms: ["llm", "rag", "python", "evaluation", "vector", "api", "docker"] },
  { match: /(ml engineer|machine learning engineer|mle\b)/i, role: "ML Engineer", terms: ["python", "pytorch", "machine learning", "llm", "docker", "api", "mlops"] },
  { match: /(data scien)/i, role: "Data Scientist", terms: ["python", "machine learning", "sql", "evaluation", "deep learning", "spark", "tableau"] },
  { match: /(full[- ]?stack)/i, role: "Full-stack Engineer", terms: ["typescript", "react", "next.js", "postgres", "api", "full-stack", "deploy"] },
  { match: /(back[- ]?end)/i, role: "Backend Engineer", terms: ["python", "fastapi", "postgres", "api", "docker", "kubernetes", "redis"] },
  { match: /(front[- ]?end)/i, role: "Frontend Engineer", terms: ["typescript", "react", "next.js", "user interface"] },
  { match: /(android|mobile)/i, role: "Android Engineer", terms: ["android", "kotlin", "compose", "security", "on-device"] },
  { match: /(research)/i, role: "Research Engineer", terms: ["research", "machine learning", "pytorch", "evaluation", "fairness", "python"] },
];
