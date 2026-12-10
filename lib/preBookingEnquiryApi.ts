import { api } from "./api";

export type PreBookingStatus = "pending" | "contacted" | "resolved";

export interface PreBookingEnquiry {
  _id: string;
  registrationNumber?: string;
  planningFor: string;
  fullName: string;
  phone: string;
  email: string;
  country: string;
  state: string;
  city: string;
  pinCode: string;
  plans: string[];
  serviceCity: string;
  timeToConnect: string;
  specialRequests: string;
  agreePrivacy: boolean;
  source?: string;
  status: PreBookingStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface PreBookingListResponse {
  enquiries: PreBookingEnquiry[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const preBookingEnquiryApi = {
  list: () => api.get<PreBookingListResponse>("/pre-booking-enquiry?limit=1000"),
  getById: (id: string) => api.get<PreBookingEnquiry>(`/pre-booking-enquiry/${id}`),
  updateStatus: (id: string, status: PreBookingStatus, notes?: string) =>
    api.put<PreBookingEnquiry>(`/pre-booking-enquiry/${id}`, { status, notes }),
  remove: (id: string) => api.delete<{ message: string }>(`/pre-booking-enquiry/${id}`),
};

