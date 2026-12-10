import { api } from "./api";

export interface BlogCategorySeo {
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  canonicalUrl?: string;
  schemaEnabled?: boolean;
  ogImage?: string;
  ogTitle?: string;
  ogDescription?: string;
}

export interface BlogCategory {
  _id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  parentCategory?: string;
  icon?: string;
  image?: string;
  bannerImage?: string;
  displayInNavigation: boolean;
  menuLabel?: string;
  menuPosition?: number;
  order: number;
  featured: boolean;
  color?: string;
  visibility: "Published" | "Hidden";
  seo: BlogCategorySeo;
  postCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface BlogCategoryInput {
  name: string;
  slug?: string;
  shortDescription?: string;
  description?: string;
  parentCategory?: string;
  icon?: string;
  image?: string;
  bannerImage?: string;
  displayInNavigation?: boolean;
  menuLabel?: string;
  menuPosition?: number;
  order?: number;
  featured?: boolean;
  color?: string;
  visibility?: "Published" | "Hidden";
  seo?: BlogCategorySeo;
}

export const blogCategoriesApi = {
  list: () => api.get<BlogCategory[]>("/blog-categories/admin"),
  getById: (id: string) => api.get<BlogCategory>(`/blog-categories/admin/${id}`),
  create: (input: BlogCategoryInput) => api.post<BlogCategory>("/blog-categories/admin", input),
  update: (id: string, input: Partial<BlogCategoryInput>) =>
    api.put<BlogCategory>(`/blog-categories/admin/${id}`, input),
  remove: (id: string) => api.delete<BlogCategory>(`/blog-categories/admin/${id}`),
};
