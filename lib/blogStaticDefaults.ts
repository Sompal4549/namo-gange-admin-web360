export type DefaultBlogStatus = "Published" | "Draft" | "Scheduled";

export interface DefaultBlogPost {
  id: number | string;
  _id?: string;
  title: string;
  h1Title?: string;
  slug: string;
  excerpt?: string;
  content?: string;
  category: string;
  author?: string;
  tags?: string[] | string;
  status: DefaultBlogStatus | string;
  views: number | null;
  date: string | null;
  dateTime?: string | null;
  scheduledDate?: string | null;
  readTime?: string;
  image: string;
  imageAlt?: string;
  ogImage?: string;
  showOnHome?: boolean;
  featured?: boolean;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  canonicalTag?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  openGraphTags?: string;
  schemaMarkup?: string | Record<string, unknown>;
}

export const DEFAULT_BLOG_POSTS: DefaultBlogPost[] = [
  {
    id: 1,
    title: "Namo Gange Trust Announced at Yashobhoomi, Delhi",
    slug: "namo-gange-announced-at-yashobhoomi-delhi",
    category: "Expo News",
    status: "Published",
    views: 1245,
    date: "28 May 2026",
    author: "Admin",
    readTime: "4 min read",
    excerpt: "Highlights from the Namo Gange Trust announcement at Yashobhoomi, Delhi.",
    content: "<p>Highlights from the Namo Gange Trust announcement at Yashobhoomi, Delhi.</p>",
    image: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=220&q=80",
  },
  {
    id: 2,
    title: "How Organic Farmers Are Transforming Sustainable Agriculture",
    slug: "how-organic-farmers-are-transforming-sustainable-agriculture",
    category: "Industry Stories",
    status: "Published",
    views: 980,
    date: "26 May 2026",
    author: "Admin",
    readTime: "5 min read",
    excerpt: "How organic farming practices are building resilient and sustainable supply chains.",
    content: "<p>How organic farming practices are building resilient and sustainable supply chains.</p>",
    image: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=220&q=80",
  },
  {
    id: 3,
    title: "Global Organic Trade Trends & B2B Buyer Opportunities",
    slug: "global-organic-trade-trends-b2b-buyer-opportunities",
    category: "Organic Trends",
    status: "Published",
    views: 1560,
    date: "24 May 2026",
    author: "Admin",
    readTime: "5 min read",
    excerpt: "Key global demand shifts and B2B buyer opportunities across organic categories.",
    content: "<p>Key global demand shifts and B2B buyer opportunities across organic categories.</p>",
    image: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=220&q=80",
  },
  {
    id: 4,
    title: "Guide to NPOP Organic Certification & Export Standards",
    slug: "guide-to-npop-organic-certification-export-standards",
    category: "Producer Guidance",
    status: "Draft",
    views: null,
    date: null,
    author: "Admin",
    readTime: "6 min read",
    excerpt: "A practical guide to NPOP organic certification and export compliance.",
    content: "<p>A practical guide to NPOP organic certification and export compliance.</p>",
    image: "https://images.unsplash.com/photo-1516307365426-bea591f05011?auto=format&fit=crop&w=220&q=80",
  },
  {
    id: 5,
    title: "Sustainable Packaging Trends in Organic Food Industry",
    slug: "sustainable-packaging-trends-in-organic-food-industry",
    category: "Organic Trends",
    status: "Draft",
    views: null,
    date: null,
    author: "Admin",
    readTime: "4 min read",
    excerpt: "Emerging eco-friendly packaging materials for organic food brands.",
    content: "<p>Emerging eco-friendly packaging materials for organic food brands.</p>",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=220&q=80",
  },
  {
    id: 6,
    title: "Upcoming Organic Farming & Ayush Conclave 2026",
    slug: "upcoming-organic-farming-ayush-conclave-2026",
    category: "Expo News",
    status: "Scheduled",
    views: null,
    date: "02 Jun 2026",
    scheduledDate: "2026-06-02T10:00:00",
    author: "Admin",
    readTime: "4 min read",
    excerpt: "Key sessions, speakers, and schedules for the Organic Farming & Ayush Conclave 2026.",
    content: "<p>Key sessions, speakers, and schedules for the Organic Farming & Ayush Conclave 2026.</p>",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=220&q=80",
  },
];

export type StaticBlogRecord = DefaultBlogPost;

export function normalizeBlogStatus(status?: string | null): DefaultBlogStatus {
  const s = String(status || "").toLowerCase();
  if (s === "published") return "Published";
  if (s === "scheduled") return "Scheduled";
  return "Draft";
}
