import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://i8studio.vn";
const LOCALES = ["ja", "en"] as const;

const STATIC_PATHS = [
  "",
  "/works",
  "/solution",
  "/solution/photo-composite",
  "/price",
  "/about-us",
  "/about-us/company-overview",
  "/about-us/portfolio",
  "/about-us/workflow",
  "/contact",
  "/blogs",
  "/blogs/case-study",
  "/blogs/tips",
  "/blogs/knowledge",
  "/blogs/ai-feature",
  "/blogs/life-gallery",
  "/news",
  "/qa",
  "/insights",
];

function buildBilingualEntry(
  path: string,
  locale: "ja" | "en",
  lastModified?: Date
): MetadataRoute.Sitemap[number] {
  const jaUrl = `${SITE_URL}/ja${path}`;
  const enUrl = `${SITE_URL}/en${path}`;
  return {
    url: locale === "ja" ? jaUrl : enUrl,
    lastModified: lastModified || new Date(),
    changeFrequency: path === "" || path === "/works" || path === "/blogs" ? "daily" : "weekly",
    priority: locale === "ja" ? (path === "" ? 1.0 : 0.9) : (path === "" ? 0.8 : 0.7),
    alternates: {
      languages: {
        ja: jaUrl,
        en: enUrl,
        "x-default": jaUrl,
      },
    },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  const seen = new Set<string>();

  const pushEntry = (entry: MetadataRoute.Sitemap[number]) => {
    if (!seen.has(entry.url)) {
      seen.add(entry.url);
      entries.push(entry);
    }
  };

  // 1. Static bilingual routes (excluding redirecting root "/" and duplicate "/service")
  for (const locale of LOCALES) {
    for (const path of STATIC_PATHS) {
      pushEntry(buildBilingualEntry(path, locale));
    }
  }

  // 2. Dynamic database routes — always live & synced with Admin CMS
  try {
    const now = new Date();
    const [services, settings, blogPosts, posts, caseStudies, collections] = await Promise.all([
      prisma.service.findMany({
        where: { isPublished: true },
        select: { slug: true, isPublished: true, createdAt: true },
      }),
      prisma.setting.findMany({
        select: { key: true, value: true },
      }),
      prisma.blogPost.findMany({
        where: { isPublished: true, publishedAt: { lte: now } },
        select: { slug: true, locale: true, updatedAt: true },
      }),
      prisma.post.findMany({
        where: { status: "PUBLISHED" },
        select: { slug: true, category: true, updatedAt: true },
      }),
      prisma.caseStudy.findMany({
        select: { slug: true, createdAt: true },
      }),
      prisma.collection.findMany({
        where: { active: true },
        select: { slug: true, createdAt: true },
      }),
    ]);

    const settingsMap = Object.fromEntries(settings.map((s) => [s.key, s.value]));
    const DEFAULT_HIDDEN_SLUGS = new Set(["pachinko-slot-cg", "anime-illustration", "bim-services"]);
    const visibleServices = services.filter((s) => {
      const toggleKey = `serviceVisible_${s.slug}`;
      if (toggleKey in settingsMap) return settingsMap[toggleKey] === "true";
      if (DEFAULT_HIDDEN_SLUGS.has(s.slug)) return false;
      return s.isPublished !== false;
    });

    // Published & visible Solutions only (canonical URLs — no duplicate /service/[slug])
    for (const service of visibleServices) {
      for (const locale of LOCALES) {
        pushEntry(
          buildBilingualEntry(
            `/solution/${encodeURIComponent(service.slug)}`,
            locale,
            service.createdAt
          )
        );
      }
    }

    // BlogPosts: emit ONLY the post's actual locale to avoid duplicate cross-locale pages
    for (const bp of blogPosts) {
      const postLocale: "ja" | "en" = bp.locale === "en" ? "en" : "ja";
      const url = `${SITE_URL}/${postLocale}/blogs/${encodeURIComponent(bp.slug)}`;
      pushEntry({
        url,
        lastModified: bp.updatedAt || now,
        changeFrequency: "weekly",
        priority: postLocale === "ja" ? 0.85 : 0.75,
        alternates: {
          languages: {
            [postLocale]: url,
          },
        },
      });
    }

    // Published News/Posts (bilingual content)
    for (const post of posts) {
      const section = post.category === "NEWS" ? "news" : "blogs";
      for (const locale of LOCALES) {
        pushEntry(
          buildBilingualEntry(
            `/${section}/${encodeURIComponent(post.slug)}`,
            locale,
            post.updatedAt
          )
        );
      }
    }

    // Case Studies
    for (const cs of caseStudies) {
      for (const locale of LOCALES) {
        pushEntry(
          buildBilingualEntry(
            `/case-studies/${encodeURIComponent(cs.slug)}`,
            locale,
            cs.createdAt
          )
        );
      }
    }

    // Active Collections (canonical route under /about-us/collection/[slug])
    for (const col of collections) {
      for (const locale of LOCALES) {
        pushEntry(
          buildBilingualEntry(
            `/about-us/collection/${encodeURIComponent(col.slug)}`,
            locale,
            col.createdAt
          )
        );
      }
    }
  } catch (err) {
    console.error("[sitemap] Failed to fetch dynamic routes:", err);
  }

  return entries;
}
