import { api } from "./api";

export type GalleryType = "image" | "video" | "audio" | "document";

export interface GalleryItem {
  _id: string;
  type: GalleryType;
  url: string;
  title?: string;
  folder?: string;
  tags?: string[];
  mimeType?: string;
  sizeBytes?: number;
  visibility?: "public" | "private" | "members" | "unlisted";
  status?: "Published" | "Draft";
  featured?: boolean;
  generateWebp?: boolean;
  optimizeImage?: boolean;
  watermark?: boolean;
  thumbnailUrl?: string;
  publicId?: string;
  thumbnailPublicId?: string;
  alt: string;
  caption?: string;
  description?: string;
  category?: string;
  credit?: string;
  sortOrder: number;
  downloadCount: number;
  isActive: boolean;
  createdAt: string;
}

export type GalleryInput = Omit<GalleryItem, "_id" | "createdAt" | "downloadCount">;

export const galleryApi = {
  list: () => api.get<GalleryItem[]>("/gallery/admin", { forceFresh: true }),
  create: (input: GalleryInput) => api.post<GalleryItem>("/gallery/admin", input),
  update: (id: string, input: Partial<GalleryInput>) => api.put<GalleryItem>(`/gallery/admin/${id}`, input),
  remove: (id: string) => api.delete<GalleryItem>(`/gallery/admin/${id}`),
};
