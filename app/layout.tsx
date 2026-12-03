import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { profile } from "@/lib/knowledge";
import { Providers } from "@/components/Providers";

const space = Space_Grotesk({ subsets: ["latin"], variable: "--font-space", weight: ["400", "500", "600"], display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-jb", weight: ["400", "500"], display: "swap" });

const title = `${profile.name}: AIML Engineer`;
const description =
  "Final-year AIML at CBIT. Builds RAG systems with measured evals, ships full-stack at NashtaNow, and won the Best Paper Award at ICCMM-26. Ask the on-site AI anything.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || profile.site),
  title: { default: title, template: `%s · ${profile.name}` },
  description,
  keywords: ["Mukassir Ahmed Farooqui", "AIML", "RAG", "LLM", "machine learning", "full-stack", "CBIT", "Hyderabad", "portfolio"],
  authors: [{ name: profile.name, url: profile.github }],
  creator: profile.name,
  openGraph: { type: "website", title, description, siteName: profile.name, locale: "en_IN" },
  twitter: { card: "summary_large_image", title, description },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0a0a0a", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "AIML Engineer",
  email: `mailto:${profile.email}`,
  url: profile.site,
  sameAs: [profile.github, profile.linkedin],
  alumniOf: "Chaitanya Bharathi Institute of Technology",
  address: { "@type": "PostalAddress", addressLocality: "Hyderabad", addressCountry: "IN" },
  award: "Best Paper Award, ICCMM-26",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${space.variable} ${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
