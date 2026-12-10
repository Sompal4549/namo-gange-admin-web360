import { api } from "./api";

export type ServiceEnquiryStatus = "pending" | "contacted" | "resolved";

/** A booking / request form sent from one of the website's service pages */
export interface ServiceEnquiry {
  _id: string;
  /** The form's heading, e.g. "Book Cremation & Antim Sanskar Service" */
  service: string;
  /** Website page it was sent from, e.g. "/services/cremation-antim-sanskar" */
  page: string;
  name: string;
  phone: string;
  /** "" when the visitor left it empty */
  email: string;
  details: string;
  /** The form's other answers, in the order the form shows them */
  fields: { label: string; value: string }[];
  status: ServiceEnquiryStatus;
  createdAt: string;
  updatedAt: string;
}

interface ServiceEnquiryListResponse {
  enquiries: ServiceEnquiry[];
  total: number;
}

export const serviceEnquiryApi = {
  // Fetched once and filtered / paginated in the browser, like Contact Us Messages
  list: () => api.get<ServiceEnquiryListResponse>("/service-enquiry?limit=1000"),
  updateStatus: (id: string, status: ServiceEnquiryStatus) => api.put<ServiceEnquiry>(`/service-enquiry/${id}`, { status }),
  remove: (id: string) => api.delete<{ message: string }>(`/service-enquiry/${id}`),
};
