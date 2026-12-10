import { api } from "./api";

/** What the backend stores (namogange_backend: models/AdminNotification.model.ts) */
export type AdminNotificationType =
  | "ENQUIRY"
  | "MEDIA_ENQUIRY"
  | "SERVICE_ENQUIRY"
  | "PRE_BOOKING"
  | "DONATION"
  | "DONATION_CHECK"
  | "CAREER"
  | "VOLUNTEER"
  | "CALLBACK"
  | "FEEDBACK"
  | "SYSTEM";

export interface AdminNotificationItem {
  _id: string;
  type: AdminNotificationType;
  title: string;
  message: string;
  link?: string;
  team?: string;
  actionRequired?: boolean;
  isRead: boolean;
  createdAt: string;
}

export interface AdminNotificationsResult {
  notifications: AdminNotificationItem[];
  unreadCount: number;
}

// The admin's bell: new enquiries, donations, applications, volunteers, callbacks … (one shared team inbox)
export const adminNotificationsApi = {
  list: () => api.get<AdminNotificationsResult>("/notifications/admin", { forceFresh: true }),
  markRead: (id: string, read = true) => api.patch<null>(`/notifications/admin/${id}/read`, { read }),
  markAllRead: () => api.patch<null>("/notifications/admin/read-all", {}),
  remove: (id: string) => api.delete<null>(`/notifications/admin/${id}`),
};
