# Mukassir Ahmed Farooqui · Portfolio

Personal portfolio built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion** and **Lenis**, with an AI agent that can drive the page.

> Building intelligent things that actually ship.

## Highlights

- **Ask my AI**: an agent grounded only in `lib/knowledge.ts`. It streams answers and drives the UI with tools: `scrollTo`, `spotlight`, `filterWork`, `openProject`, `setTheme`. A ghost "AI is driving" pointer glides to whatever it's showing. Recruiter and Engineer modes change the depth of the answers.
- **JD Match**: paste a job description or a role title. Visitors get a strengths-only fit report with numbered citations that scroll to and spotlight the evidence, a copyable summary, and a tailored résumé. Projects re-order by relevance with layout animation. The numeric score and the gaps are computed server-side and **only** go to Mukassir in the intro email; they never reach the browser.
- **Code X-ray**: "How does OpenDoc do citations?" fetches the real file from his public repos through the GitHub REST API (cached), and shows the snippet with highlighted lines, an explanation, and a link to the file. The curated map lives in `lib/codemap.ts`, and snippets are located by anchors, so the code is never paraphrased.
- **Tailored résumé PDF**: a one-page, ATS-friendly résumé generated client-side with `@react-pdf/renderer`, re-ordered to the matched role using only true facts.
- **AI intro handoff**: collects name, company, email and role in conversation, drafts an intro, and sends it after the visitor confirms. It is protected by a honeypot, a time trap and a per-IP rate limit, and falls back to `mailto:`.
- **Motion**: preloader monogram draw-in with a curtain wipe, a word-by-word masked headline, a drifting lime-to-violet gradient, text scramble, parallax glows, a scroll progress bar, clip-path titles, counters, tilt and spotlight cards, a magnetic UI, a custom cursor, a hover-slowing marquee, and a scroll-revealed footer. All animations use transforms and honour `prefers-reduced-motion`.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

No configuration is needed. Every key is optional (see `.env.example`):

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | LLM answers and tool calling (free tier). Without it, a deterministic intent parser and keyword matcher answer. |
| `GROQ_MODEL` | Optional model override (default `llama-3.1-8b-instant`). |
| `GITHUB_TOKEN` | Optional. Raises the GitHub API rate limit for Code X-ray. |
| `WEB3FORMS_ACCESS_KEY` | Intro email. Web3Forms only allows server-side calls on paid plans. |
| `RESEND_API_KEY` | Free server-side email alternative, tried after Web3Forms. |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for SEO and OG. |

## Structure

```
app/                 layout, page, OG image, robots, sitemap
app/api/chat         streaming NDJSON agent (Groq tools + deterministic fallback)
app/api/intro        intro handoff email (honeypot, rate limit, private JD block)
lib/knowledge.ts     every fact on the site (single source of truth)
lib/agent.ts         action types, intent parser, grounded local answers
lib/jd.ts            server-only JD scoring (score + gaps never leave the server)
lib/codemap.ts       curated real files per repo for Code X-ray
components/motion    animation primitives
components/sections  page sections
components/chat      chat, fit report, code panel, intro draft, résumé button
components/resume    react-pdf résumé
```

## Deploy

Import the repo on Vercel. It works with zero config; add the keys above as needed.

## TODO

- 6th project slot (candidate: Explainable Fingerprint Blood Group Detection, awaiting confirmation)
- Set `NEXT_PUBLIC_SITE_URL` after the first deploy
