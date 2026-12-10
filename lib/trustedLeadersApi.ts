import { api } from "./api";

export interface PartnerLogoItem {
  id: string;
  name: string;
  image: string;
  imageAlt: string;
  category: string;
  order: number;
  status: "Published" | "Draft";
  updatedAt?: string;
  updatedBy?: string;
  fileSize?: string;
}

export interface PartnersAndBrandsData {
  _id?: string;
  industryLeadersLogos: PartnerLogoItem[];
  knowledgeLogos: PartnerLogoItem[];
  wellnessLogos: PartnerLogoItem[];
  supportingLogos: PartnerLogoItem[];
  emergingBrandsLogos: PartnerLogoItem[];
}

const PATH = "/website/home/partners-brands";

export const CATEGORY_KEYS: Record<string, keyof Omit<PartnersAndBrandsData, "_id">> = {
  "TRUSTED BY INDUSTRY LEADERS": "industryLeadersLogos",
  "Knowledge Partners": "knowledgeLogos",
  "Wellness Partners": "wellnessLogos",
  "Supporting Assoc.": "supportingLogos",
  "EMERGING ORGANIC BRANDS": "emergingBrandsLogos",
};

export const trustedLeadersApi = {
  get: () => api.get<PartnersAndBrandsData>(`${PATH}/admin`, { forceFresh: true }),
  update: (data: PartnersAndBrandsData) => api.put<PartnersAndBrandsData>(PATH, data),
};
