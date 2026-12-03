import type { MetadataRoute } from "next";
import { profile } from "@/lib/knowledge";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || profile.site;
  return [{ url: base, lastModified: new Date(), changeFrequency: "monthly", priority: 1 }];
}
