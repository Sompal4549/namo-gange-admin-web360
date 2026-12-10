import { api } from "./api";

export type DonationStatus = "pending" | "verified" | "completed" | "cancelled";
export type DonationFrequency = "one-time" | "monthly";
export type DonationPaymentMethod = "card" | "upi" | "cash" | "cheque" | "bank_transfer" | "other";

export interface DonationRecord {
  _id: string;
  receiptNumber: string;
  sewaId: string;
  sewaTitle: string;
  frequency: DonationFrequency;
  amount: number;
  customAmount?: number;
  paymentMethod: DonationPaymentMethod;
  fullName: string;
  phone: string;
  email: string;
  pinCode?: string;
  pan?: string;
  inMemory?: string;
  keepPrivate: boolean;
  source?: string;
  status: DonationStatus;
  transactionId?: string;
  razorpayOrderId?: string;
  razorpaySubscriptionId?: string;
  razorpayPaymentId?: string;
  paidAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DonationStats {
  totalAmount: number;
  completedAmount: number;
  pendingCount: number;
  completedCount: number;
  totalCount: number;
}

interface DonationListResponse {
  donations: DonationRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stats: DonationStats;
}

export interface CreateOfflineDonationPayload {
  sewaTitle: string;
  amount: number;
  frequency?: DonationFrequency;
  paymentMethod: "cash" | "cheque" | "bank_transfer" | "upi" | "card" | "other";
  fullName: string;
  phone: string;
  email: string;
  pinCode?: string;
  pan?: string;
  inMemory?: string;
  transactionId?: string;
  notes?: string;
  sendEmail?: boolean;
}

export const donationApi = {
  list: () => api.get<DonationListResponse>("/donations?limit=1000", { forceFresh: true }),
  getById: (id: string) => api.get<DonationRecord>(`/donations/${id}`, { forceFresh: true }),
  createOffline: (payload: CreateOfflineDonationPayload) =>
    api.post<DonationRecord>("/donations/offline", payload),
  update: (id: string, payload: { status?: DonationStatus; notes?: string }) =>
    api.put<DonationRecord>(`/donations/${id}`, payload),
  remove: (id: string) => api.delete<{ message: string }>(`/donations/${id}`),
  receiptHtml: (id: string) => api.getHtml(`/donations/${id}/receipt`),
};
