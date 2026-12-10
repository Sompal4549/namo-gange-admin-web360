import { api } from "./api";

export type ContactEnquiryStatus = "pending" | "contacted" | "resolved";

export interface ContactEnquiry {
  _id: string;
  registrationNumber?: string;
  name: string;
  /** "" when the visitor left it empty (optional on the website form) */
  email: string;
  phone: string;
  alternatePhone?: string;
  subject?: string;
  service?: string;
  message: string;
  eventName?: string;
  /** "contact-page" for the website's Contact Us form */
  source?: string;
  status: ContactEnquiryStatus;
  createdAt: string;
  updatedAt: string;
}

interface ContactEnquiryListResponse {
  enquiries: ContactEnquiry[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const contactEnquiryApi = {
  // A large limit keeps this in line with how the rest of the admin (e.g.
  // Job Postings) fetches once and filters/paginates client-side, instead of
  // round-tripping to the server on every keystroke.
  list: (source?: "contact-page" | "general") =>
    api.get<ContactEnquiryListResponse>(`/contact-enquiry?limit=1000${source ? `&source=${source}` : ""}`),
  updateStatus: (id: string, status: ContactEnquiryStatus) =>
    api.put<ContactEnquiry>(`/contact-enquiry/${id}`, { status }),
  remove: (id: string) => api.delete<{ message: string }>(`/contact-enquiry/${id}`),
};
