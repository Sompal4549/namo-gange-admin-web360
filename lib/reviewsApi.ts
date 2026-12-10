import { api } from "./api";

export type ReviewType = "Visitor" | "Exhibitor" | "Buyer" | "Speaker" | "Partner";
export type ReviewStatus = "Published" | "Pending" | "Follow Up" | "Draft";
export type ReviewSource = "Website Form" | "Event On-Site" | "Google Reviews" | "Email" | "Others";

/** One row of Feedback & Reviews, as the backend stores it */
export interface Review {
  _id: string;
  code: string;
  name: string;
  organisation: string;
  email?: string;
  phone?: string;
  location?: string;
  type: ReviewType;
  rating: number;
  title?: string;
  comment: string;
  status: ReviewStatus;
  source: ReviewSource;
  event?: string;
  ratingsBreakdown?: { overall?: number; networking?: number; participants?: number; management?: number };
  improvementSuggestions?: string;
  mediaConsent?: boolean;
  attachments?: { photo?: string; photoName?: string; logo?: string; logoName?: string };
  internalNotes?: string;
  /** Who last saved it in the admin */
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

/** What can be sent when adding or changing one */
export type ReviewInput = Partial<Omit<Review, "_id" | "code" | "updatedBy" | "createdAt" | "updatedAt">>;

// Admin → Feedback & Reviews. Backend: /reviews/admin
export const reviewsApi = {
  list: async () => (await api.get<{ items: Review[]; total: number }>("/reviews/admin", { forceFresh: true })).items,
  create: (data: ReviewInput) => api.post<Review>("/reviews/admin", data),
  update: (id: string, data: ReviewInput) => api.put<Review>(`/reviews/admin/${id}`, data),
  remove: (id: string) => api.delete<{ deleted: boolean }>(`/reviews/admin/${id}`),
};
