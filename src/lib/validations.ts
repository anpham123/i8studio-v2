import { z } from "zod";

export const PostSchema = z.object({
  title: z.string().min(1).max(500),
  titleJa: z.string().max(500).optional().default(""),
  slug: z.string().min(1).max(500),
  content: z.string().optional().default(""),
  contentJa: z.string().optional().default(""),
  excerpt: z.string().max(1000).optional().default(""),
  excerptJa: z.string().max(1000).optional().default(""),
  coverImage: z.string().optional().default(""),
  category: z.enum(["NEWS", "BLOG"]).default("NEWS"),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  metaTitle: z.string().max(200).optional().default(""),
  metaDescription: z.string().max(500).optional().default(""),
  publishedAt: z.string().nullable().optional(),
});

export const WorkSchema = z.object({
  title: z.string().min(1).max(300),
  titleJa: z.string().max(300).optional().default(""),
  subtitle: z.string().max(300).optional().default(""),
  category: z.enum(["3DCG", "Animation", "VR", "BIM"]).default("3DCG"),
  type: z.enum(["still", "animation", "composite", "vr360", "walkthrough", "ar", "digital"]).default("still"),
  buildingCategory: z.enum(["residential", "apartment", "resort", "commercial", "office", "public", "urban"]).default("residential"),
  image: z.string().optional().default(""),
  beforeImage: z.string().optional().default(""),
  videoUrl: z.string().optional().default(""),
  vrUrl: z.string().optional().default(""),
  order: z.number().int().optional().default(0),
  homeOrder: z.number().int().optional().default(0),
  featured: z.boolean().optional().default(false),
});

export const ServiceSchema = z.object({
  name: z.string().min(1).max(200),
  nameJa: z.string().max(200).optional().default(""),
  slug: z.string().min(1).max(200),
  description: z.string().optional().default(""),
  descriptionJa: z.string().optional().default(""),
  icon: z.string().max(100).optional().default(""),
  image: z.string().optional().default(""),
  priceHint: z.string().max(200).optional().default(""),
  priceHintJa: z.string().max(200).optional().default(""),
  order: z.number().int().optional().default(0),
  isPublished: z.boolean().optional().default(true),
  heroImage: z.string().optional().default(""),
  heroVideo: z.string().optional().default(""),
  featuresJson: z.string().optional().default("[]"),
  heroTaglineJa: z.string().optional().default(""),
  heroTaglineEn: z.string().optional().default(""),
  heroDescJa: z.string().optional().default(""),
  heroDescEn: z.string().optional().default(""),
  heroCtaTextJa: z.string().optional().default(""),
  heroCtaTextEn: z.string().optional().default(""),
  heroCtaLink: z.string().optional().default(""),
  heroLabelColor: z.string().max(20).optional().default(""),
  heroTitleColor: z.string().max(20).optional().default(""),
  heroDescColor: z.string().max(20).optional().default(""),
  heroCtaBgColor: z.string().max(20).optional().default(""),
  heroCtaTextColor: z.string().max(20).optional().default(""),
  feature1TitleJa: z.string().optional().default(""),
  feature1TitleEn: z.string().optional().default(""),
  feature1DescJa: z.string().optional().default(""),
  feature1DescEn: z.string().optional().default(""),
  feature1Image: z.string().optional().default(""),
  feature2TitleJa: z.string().optional().default(""),
  feature2TitleEn: z.string().optional().default(""),
  feature2DescJa: z.string().optional().default(""),
  feature2DescEn: z.string().optional().default(""),
  feature2Image: z.string().optional().default(""),
  processJson: z.string().optional().default("[]"),
  plansJson: z.string().optional().default("[]"),
  mediaEmbedUrl: z.string().optional().default(""),
});

export const CollectionSchema = z.object({
  slug: z.string().min(1).max(200),
  titleJa: z.string().optional().default(""),
  titleEn: z.string().optional().default(""),
  descJa: z.string().optional().default(""),
  descEn: z.string().optional().default(""),
  coverImage: z.string().optional().default(""),
  imagesJson: z.string().optional().default("[]"),
  order: z.number().int().optional().default(0),
  active: z.boolean().optional().default(true),
});

export const CollectionItemSchema = z.object({
  collectionId: z.string().min(1),
  image: z.string().optional().default(""),
  captionJa: z.string().optional().default(""),
  captionEn: z.string().optional().default(""),
  order: z.number().int().optional().default(0),
});

export const PriceItemSchema = z.object({
  serviceSlug: z.string().optional().default(""),
  icon: z.string().optional().default(""),
  titleJa: z.string().optional().default(""),
  titleEn: z.string().optional().default(""),
  bulletsJson: z.string().optional().default("[]"),
  bulletsEnJson: z.string().optional().default("[]"),
  priceFrom: z.string().optional().default(""),
  priceLabelJa: z.string().optional().default(""),
  priceLabelEn: z.string().optional().default(""),
  cardImage: z.string().optional().default(""),
  order: z.number().int().optional().default(0),
});

export const CompanyContentSchema = z.object({
  section: z.string().min(1),
  contentJson: z.string().optional().default("{}"),
});

export const BlogCategorySchema = z.object({
  slug: z.string().min(1).max(200),
  nameJa: z.string().optional().default(""),
  nameEn: z.string().optional().default(""),
  order: z.number().int().optional().default(0),
  active: z.boolean().optional().default(true),
});

export const SlideSchema = z.object({
  title: z.string().min(1).max(300),
  titleJa: z.string().max(300).optional().default(""),
  subtitle: z.string().max(500).optional().default(""),
  subtitleJa: z.string().max(500).optional().default(""),
  image: z.string().optional().default(""),
  gradient: z.string().max(200).optional().default(""),
  order: z.number().int().optional().default(0),
  active: z.boolean().optional().default(true),
});

export const QASchema = z.object({
  question: z.string().min(1).max(500),
  questionJa: z.string().max(500).optional().default(""),
  answer: z.string().min(1),
  answerJa: z.string().optional().default(""),
  order: z.number().int().optional().default(0),
});

export const TestimonialSchema = z.object({
  clientName: z.string().min(1).max(200),
  clientTitle: z.string().max(200).optional().default(""),
  clientCompany: z.string().max(200).optional().default(""),
  clientPhoto: z.string().optional().default(""),
  quote: z.string().min(1),
  quoteJa: z.string().optional().default(""),
  rating: z.number().int().min(1).max(5).optional().default(5),
  featured: z.boolean().optional().default(false),
  order: z.number().int().optional().default(0),
});

export const PartnerSchema = z.object({
  name: z.string().min(1).max(200),
  logo: z.string().optional().default(""),
  url: z.string().optional().default(""),
  order: z.number().int().optional().default(0),
  active: z.boolean().optional().default(true),
});

export const CaseStudySchema = z.object({
  title: z.string().min(1).max(500),
  titleJa: z.string().max(500).optional().default(""),
  slug: z.string().min(1).max(500),
  client: z.string().max(200).optional().default(""),
  challenge: z.string().optional().default(""),
  challengeJa: z.string().optional().default(""),
  solution: z.string().optional().default(""),
  solutionJa: z.string().optional().default(""),
  result: z.string().optional().default(""),
  resultJa: z.string().optional().default(""),
  beforeImage: z.string().optional().default(""),
  afterImage: z.string().optional().default(""),
  metrics: z.string().optional().default("[]"),
  serviceType: z.string().max(100).optional().default(""),
  featured: z.boolean().optional().default(false),
});

export const FlipbookSchema = z.object({
  title: z.string().min(1).max(300),
  titleJa: z.string().max(300).optional().default(""),
  description: z.string().optional().default(""),
  descriptionJa: z.string().optional().default(""),
  coverImage: z.string().optional().default(""),
  pdfUrl: z.string().min(1),
  order: z.number().int().optional().default(0),
  active: z.boolean().optional().default(true),
});

export const SettingSchema = z.object({
  key: z.string().min(1),
  value: z.string(),
});

export const BlogPostSchema = z.object({
  slug: z.string().min(1).max(500),
  category: z.string().max(200).optional().default(""),
  eyebrow: z.string().max(300).optional().default(""),
  title: z.string().min(1).max(500),
  titleJp: z.string().max(500).optional().default(""),
  subtitle: z.string().optional().default(""),
  heroImage: z.string().optional().default(""),
  introDropcap: z.string().optional().default(""),
  introPullquote: z.string().optional().default(""),
  sections: z.string().optional().default("[]"),
  comparisonBefore: z.string().optional().default(""),
  comparisonAfter: z.string().optional().default(""),
  insightHeading: z.string().optional().default(""),
  insightBody: z.string().optional().default(""),
  excerpt: z.string().optional().default(""),
  coverImage: z.string().optional().default(""),
  coverOrientation: z.string().optional().default("landscape"),
  author: z.string().max(200).optional().default(""),
  authorRole: z.string().max(200).optional().default(""),
  readTime: z.number().int().optional().default(5),
  publishedAt: z.string().nullable().optional(),
  isPublished: z.boolean().optional().default(false),
  isFeatured: z.boolean().optional().default(false),
  locale: z.enum(["ja", "en"]).optional().default("ja"),
});

export const CompositeExampleSchema = z.object({
  title: z.string().min(1).max(300),
  titleJp: z.string().max(300).optional().default(""),
  category: z.string().min(1).max(100),
  location: z.string().max(300).optional().default(""),
  beforeImage: z.string().min(1),
  afterImage: z.string().min(1),
  isFeatured: z.boolean().optional().default(false),
  order: z.number().int().optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

export const PortfolioSchema = z.object({
  title: z.string().min(1).max(300),
  titleJa: z.string().max(300).optional().default(""),
  description: z.string().optional().default(""),
  descriptionJa: z.string().optional().default(""),
  coverImage: z.string().optional().default(""),
  galleryJson: z.string().optional().default("[]"),
  category: z.string().max(200).optional().default(""),
  order: z.number().int().optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

export const HomeMediaSchema = z.object({
  title: z.string().max(300).optional().default(""),
  image: z.string().optional().default(""),
  videoUrl: z.string().optional().default(""),
  type: z.enum(["image", "video"]).optional().default("image"),
  orientation: z.enum(["auto", "landscape", "portrait"]).optional().default("auto"),
  order: z.number().int().optional().default(0),
  active: z.boolean().optional().default(true),
});
