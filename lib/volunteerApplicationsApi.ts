import { api } from "./api";

export type VolunteerApplicationStatus = "pending" | "contacted" | "approved" | "rejected";
export type VolunteerApplicationFile = "photograph" | "idProof";

export interface VolunteerIdProofScan {
  scanned: boolean;
  documentType?: string;
  idNumber?: string;
  displayNumber?: string;
  isValidFormat?: boolean;
  confidence?: "high" | "medium" | "low" | "none";
  hint?: string;
  scannedAt?: string;
  source?: "ai" | "ocr";
}

export interface VolunteerApplicationSummary {
  _id: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  skills: string[];
  volunteerAreas: string[];
  preferredRole?: string;
  schedulePreference?: string;
  status: VolunteerApplicationStatus;
  verified?: boolean;
  assignedRole?: string;
  assignedArea?: string;
  joiningDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VolunteerApplication extends VolunteerApplicationSummary {
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  state?: string;
  pincode?: string;
  motivation?: string;
  experience?: string;
  whatsappPhone?: string;
  occupation?: string;
  organisation?: string;
  availabilityDays: string[];
  preferredTimes: string[];
  emergencyOnCall?: boolean;
  canParticipateFieldCases?: boolean;
  ownVehicle?: boolean;
  languagesKnown?: string;
  hoursPerWeek?: string;
  volunteeredBefore?: boolean;
  previousOrganisationRole?: string;
  emergencyContact?: { name?: string; relationship?: string; phone?: string };
  idProofType?: string;
  idProofNumber?: string;
  idProofScan?: VolunteerIdProofScan;
  verified?: boolean;
  assignedRole?: string;
  assignedArea?: string;
  joiningDate?: string;
  notes?: string;
  declarationAccepted: boolean;
  documents: { photograph: boolean; idProof: boolean };
}

export interface VolunteerApplicationPage {
  applications: VolunteerApplicationSummary[];
  total: number;
  page: number;
  pages: number;
  dashboard: {
    total: number;
    newThisMonth: number;
    statusCounts: Record<VolunteerApplicationStatus, number>;
    roleCounts: { _id: string; count: number }[];
    locationCounts: { _id: string; count: number }[];
    availabilityOptions: { _id: string; count: number }[];
  };
}

export const volunteerApplicationsApi = {
  list: (filters: {
    status?: VolunteerApplicationStatus;
    search?: string;
    role?: string;
    city?: string;
    availability?: string;
    dateFrom?: string;
    dateTo?: string;
    page: number;
    limit?: number;
  }) => {
    const params = new URLSearchParams({ page: String(filters.page), limit: String(filters.limit ?? 50) });
    if (filters.status) params.set("status", filters.status);
    if (filters.search) params.set("search", filters.search);
    if (filters.role) params.set("role", filters.role);
    if (filters.city) params.set("city", filters.city);
    if (filters.availability) params.set("availability", filters.availability);
    if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
    if (filters.dateTo) params.set("dateTo", filters.dateTo);
    return api.get<VolunteerApplicationPage>(`/volunteers/admin/applications?${params}`, { forceFresh: true });
  },
  get: async (id: string) => {
    const result = await api.get<{ application: VolunteerApplication }>(`/volunteers/admin/applications/${id}`, {
      forceFresh: true,
    });
    return result.application;
  },
  updateStatus: async (id: string, status: VolunteerApplicationStatus) => {
    const result = await api.patch<{ application: VolunteerApplicationSummary }>(
      `/volunteers/admin/applications/${id}/status`,
      { status },
    );
    return result.application;
  },
  updateOfficeUse: async (
    id: string,
    payload: {
      verified?: boolean;
      assignedRole?: string;
      assignedArea?: string;
      joiningDate?: string | null;
      notes?: string;
    },
  ) => {
    const result = await api.patch<{ application: VolunteerApplication }>(
      `/volunteers/admin/applications/${id}/office-use`,
      payload,
    );
    return result.application;
  },
  remove: (id: string) => api.delete<null>(`/volunteers/admin/applications/${id}`),
  printHtml: (id: string) => api.getHtml(`/volunteers/admin/applications/${id}/print`),
  download: (id: string, file: VolunteerApplicationFile) =>
    api.getFile(`/volunteers/admin/applications/${id}/files/${file}`),
};
