/* Static demo data for the Health & Wellness Expo visitor screens. */

export const IHWE_API_URL = "";

const base = (i: number, kind: string) => ({
  _id: String(i + 1),
  id: String(i + 1),
  name: ["Aarav Sharma", "Priya Verma", "Rohan Gupta", "Sneha Patel", "Vikram Singh"][i % 5],
  email: `visitor${i + 1}@namogange.in`,
  phone: `+91 98765 4321${i % 10}`,
  company: `${kind} Organisation ${i + 1}`,
  organisation: `${kind} Organisation ${i + 1}`,
  city: ["New Delhi", "Haridwar", "Mumbai", "Bengaluru", "Jaipur"][i % 5],
  country: i % 3 === 0 ? "United Arab Emirates" : "India",
  interest: "Health & Wellness Expo",
  status: ["Registered", "Confirmed", "Visit Scheduled"][i % 3],
  createdAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
});

export const ihweApi = {
  getCorporateVisitors: async () => [0, 1, 2, 3].map((i) => base(i, "Corporate")),
  getGeneralVisitors: async () => [0, 1, 2, 3, 4].map((i) => base(i, "General")),
  getInternationalVisitors: async () => [0, 1, 2].map((i) => ({ ...base(i, "International"), country: ["UAE", "United Kingdom", "Singapore"][i % 3] })),
  getBuyers: async () => [0, 1, 2].map((i) => base(i, "Buyer")),
  getInternationalBuyers: async () => [0, 1].map((i) => ({ ...base(i, "International Buyer"), country: ["Germany", "Japan"][i % 2] })),
};
