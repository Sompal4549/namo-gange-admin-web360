import { api } from "./api";
import {
  cmsArticleToPost,
  cmsBlogId,
  cmsSlugFromId,
  deleteCmsBlogArticle,
  getCmsBlogArticle,
  isCmsBlogId,
  listCmsBlogArticles,
  saveCmsBlogArticle,
  setCmsBlogPublished,
} from "./blogCmsBridge";

export interface ISeoOptions {
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogImageWidth?: number;
  ogImageHeight?: number;
  twitterCard?: "summary_large_image" | "summary";
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  twitterImageAlt?: string;
  schemaMarkup?: string;
  h1Tag?: string;
  breadcrumbName?: string;
  internalLinks?: { label: string; url: string }[];
  robotsIndex?: boolean;
  robotsFollow?: boolean;
}

export interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  coverImage?: string;
  coverImageAlt?: string;
  bannerImage?: string;
  bannerImageAlt?: string;
  author: string;
  tags: string[];
  category?: string;
  views?: number;
  featured?: boolean;
  isAwareness?: boolean;
  isPublished: boolean;
  publishedAt?: string;
  seo?: ISeoOptions;
  createdAt: string;
  updatedAt: string;
}

/**
 * Posts written here are in the database (/blog/admin). The website's own articles (Pages & CMS → Blog Detail) are listed
 * with them and edited through the same screens: their id is "cms:<slug>" and lib/blogCmsBridge.ts reads / saves them.
 */
export const blogsApi = {
  getAll: async () => {
    const [posts, articles] = await Promise.all([api.get<BlogPost[]>("/blog/admin"), listCmsBlogArticles()]);
    return [...(Array.isArray(posts) ? posts : []), ...articles.map(cmsArticleToPost)];
  },
  getById: async (id: string) => {
    if (isCmsBlogId(id)) {
      const article = await getCmsBlogArticle(cmsSlugFromId(id));
      if (!article) throw new Error("This article is no longer on the website.");
      return cmsArticleToPost(article);
    }
    return await api.get<BlogPost>(`/blog/admin/${id}`, { forceFresh: true });
  },
  create: async (data: Partial<BlogPost>) => {
    return await api.post<BlogPost>("/blog/admin", data);
  },
  update: async (id: string, data: Partial<BlogPost>) => {
    if (isCmsBlogId(id)) return await saveCmsBlogArticle(cmsSlugFromId(id), data);
    return await api.put<BlogPost>(`/blog/admin/${id}`, data);
  },
  togglePublish: async (id: string, isPublished: boolean) => {
    if (isCmsBlogId(id)) {
      await setCmsBlogPublished(cmsSlugFromId(id), isPublished);
      return undefined as unknown as BlogPost;
    }
    return await api.put<BlogPost>(`/blog/admin/${id}`, { isPublished });
  },
  /** Is /blog/<slug> free? excludeId = the post being edited. A website article's address counts as taken too. */
  checkSlug: async (slug: string, excludeId?: string | null) => {
    const params = new URLSearchParams({ slug });
    if (excludeId && !isCmsBlogId(excludeId)) params.set("excludeId", excludeId);
    const result = await api.get<{ slug: string; available: boolean; usedBy: { id: string; title: string } | null }>(
      `/blog/admin/slug-check?${params.toString()}`,
      { forceFresh: true }
    );
    if (!result.available || !result.slug) return result;
    const owner = (await listCmsBlogArticles()).find(
      (a) => a.slug.toLowerCase() === result.slug.toLowerCase() && cmsBlogId(a.slug) !== excludeId
    );
    return owner ? { ...result, available: false, usedBy: { id: cmsBlogId(owner.slug), title: owner.title } } : result;
  },
  delete: async (id: string) => {
    if (isCmsBlogId(id)) {
      await deleteCmsBlogArticle(cmsSlugFromId(id));
      return undefined as unknown as void;
    }
    return await api.delete<void>(`/blog/admin/${id}`);
  },
};
