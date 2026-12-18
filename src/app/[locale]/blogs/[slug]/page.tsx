import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const revalidate = 0;
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { buildMetadata, articleJsonLd, getSiteUrl } from "@/lib/seo";
import BlogHero from "@/components/blog/BlogHero";
import BlogIntro from "@/components/blog/BlogIntro";
import ComparisonSection from "@/components/blog/sections/ComparisonSection";
import CheckcamSection from "@/components/blog/sections/CheckcamSection";
import StageSection from "@/components/blog/sections/StageSection";
import InsightSection from "@/components/blog/sections/InsightSection";
import type { SectionData } from "@/components/blog/sections/CheckcamSection";
import { sanitizeHtml } from "@/lib/sanitize";

type Props = {
  params: { locale: string; slug: string };
  searchParams?: { preview?: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  // Try multiple Unicode normalization forms to handle NFC/NFKD mismatch
  const slugVariants = [
    decodeURIComponent(params.slug),
    decodeURIComponent(params.slug).normalize("NFC"),
    decodeURIComponent(params.slug).normalize("NFKD"),
  ];
  let post = null;
  for (const s of slugVariants) {
    post = await prisma.blogPost.findFirst({
      where: { slug: s, isPublished: true, publishedAt: { lte: new Date() }, locale: params.locale },
    });
    if (post) break;
  }
  // Fallback: find any published post with this slug (cross-locale)
  if (!post) {
    for (const s of slugVariants) {
      post = await prisma.blogPost.findFirst({
        where: { slug: s, isPublished: true, publishedAt: { lte: new Date() } },
      });
      if (post) break;
    }
  }
  if (!post) return {};

  const sectionImages: string[] = [];
  try {
    const parsed = JSON.parse(post.sections || "[]");
    for (const sec of parsed) {
      if (sec.image) sectionImages.push(sec.image);
      if (Array.isArray(sec.additionalImages)) {
        for (const ai of sec.additionalImages) {
          const imgUrl = typeof ai === "string" ? ai : ai?.image;
          if (imgUrl) sectionImages.push(imgUrl);
        }
      }
    }
  } catch {}

  const allImages = [
    post.coverImage,
    post.heroImage,
    ...sectionImages,
  ].filter(Boolean) as string[];

  const canonicalLocale = post.locale === "en" ? "en" : "ja";

  return buildMetadata({
    title: post.title.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, ""),
    description: post.excerpt || post.subtitle || post.title.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, ""),
    path: `/blogs/${encodeURIComponent(post.slug)}`,
    locale: params.locale,
    canonicalLocale,
    singleLocaleOnly: true,
    image: post.coverImage || post.heroImage || undefined,
    images: allImages.length > 0 ? allImages : undefined,
    type: "article",
  });
}

export default async function BlogDetailPage({ params, searchParams }: Props) {
  const { locale, slug: rawSlug } = params;
  const isPreview = searchParams?.preview === "admin";
  const publicFilter = isPreview ? {} : { isPublished: true, publishedAt: { lte: new Date() } };

  // Try multiple Unicode normalization forms to handle NFC/NFKD mismatch
  const slugVariants = [
    decodeURIComponent(rawSlug),
    decodeURIComponent(rawSlug).normalize("NFC"),
    decodeURIComponent(rawSlug).normalize("NFKD"),
  ];
  let post = null;
  for (const s of slugVariants) {
    post = await prisma.blogPost.findFirst({
      where: { slug: s, locale, ...publicFilter },
    });
    if (post) break;
  }
  // Fallback: find any post with this slug (cross-locale)
  if (!post) {
    for (const s of slugVariants) {
      post = await prisma.blogPost.findFirst({
        where: { slug: s, ...publicFilter },
      });
      if (post) break;
    }
  }
  if (!post) notFound();
  const slug = post.slug;

  // Parse sections JSON
  let sections: SectionData[] = [];
  const sectionImages: string[] = [];
  try {
    sections = JSON.parse(post.sections || "[]");
    for (const sec of sections) {
      if (sec.image) sectionImages.push(sec.image);
      if (Array.isArray(sec.additionalImages)) {
        for (const ai of sec.additionalImages) {
          const imgUrl = typeof ai === "string" ? ai : (ai as { image?: string })?.image;
          if (imgUrl) sectionImages.push(imgUrl);
        }
      }
    }
  } catch {
    sections = [];
  }

  const allImages = [
    post.coverImage,
    post.heroImage,
    ...sectionImages,
  ].filter(Boolean) as string[];

  const siteUrl = getSiteUrl();
  const articleLd = articleJsonLd({
    title: post.title.replace(/<[^>]*>/g, ""),
    description: post.excerpt || post.subtitle || "",
    url: `${siteUrl}/${locale}/blogs/${slug}`,
    imageUrl: post.coverImage || post.heroImage || undefined,
    images: allImages,
    datePublished: post.publishedAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
  });

  const isUnpublishedOrScheduled = !post.isPublished || new Date(post.publishedAt).getTime() > Date.now();

  return (
    <article className="w-full max-w-full overflow-x-hidden">
      {isPreview && isUnpublishedOrScheduled && (
        <div className="bg-amber-500 text-black px-4 py-2 text-center text-xs sm:text-sm font-semibold sticky top-0 z-50 shadow-md">
          ⚠️ Chế độ xem trước ({!post.isPublished ? "Bản nháp - Chưa công khai" : `Lên lịch đăng lúc: ${new Date(post.publishedAt).toLocaleString("vi-VN")}`})
        </div>
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />

      {/* Hero */}
      <BlogHero
        category={post.category}
        eyebrow={post.eyebrow || undefined}
        title={post.title}
        subtitle={post.subtitle || undefined}
        heroImage={post.heroImage || undefined}
        locale={locale}
      />

      {/* Intro */}
      <BlogIntro
        dropcapText={post.introDropcap || undefined}
        pullquote={post.introPullquote || undefined}
      />

      {/* Dynamic sections */}
      {sections.map((section, idx) => {
        const key = `${section.type || "section"}-${idx}`;
        switch (section.type) {
          case "checkcam":
            return <CheckcamSection key={key} data={section} locale={locale} />;
          case "stage":
            return <StageSection key={key} data={section} locale={locale} />;
          case "insight":
            return <InsightSection key={key} data={section} />;
          case "comparison": {
            const firstAdditional =
              Array.isArray(section.additionalImages) && section.additionalImages.length > 0
                ? typeof section.additionalImages[0] === "string"
                  ? section.additionalImages[0]
                  : section.additionalImages[0].image
                : "";

            const beforeImg = section.image || firstAdditional;
            const afterImg = firstAdditional || section.image;

            return <ComparisonSection key={key} data={section} before={beforeImg} after={afterImg} locale={locale} />;
          }
          default:
            return <StageSection key={key} data={section} locale={locale} />;
        }
      })}

      {/* Comparison */}
      {(post.comparisonBefore || post.comparisonAfter) && (
        <ComparisonSection
          before={post.comparisonBefore || undefined}
          after={post.comparisonAfter || undefined}
          locale={locale}
        />
      )}

      {/* Insight block */}
      {(post.insightHeading || post.insightBody) && (
        <section className="bg-[#fbf6ec] py-[28px] sm:py-[36px]">
          <div className="w-full max-w-[1024px] mx-auto px-4 sm:px-6 lg:px-0">
            {post.insightHeading && (
              <h3
                className="font-serif text-[20px] sm:text-[26px] font-bold leading-[1.4] text-[#111] mb-8"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.insightHeading) }}
              />
            )}
            {post.insightBody && (
              <div
                className="blog-content text-[14px] sm:text-[15px] leading-[1.9] text-[#111]"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.insightBody) }}
              />
            )}
          </div>
        </section>
      )}
    </article>
  );
}
