import type { ContactEnquiry } from "./contactEnquiryApi";
import type { PreBookingEnquiry } from "./preBookingEnquiryApi";
import type { ServiceEnquiry } from "./serviceEnquiryApi";

/*
 * "AI call" on a website form: the name, why the agent is calling (said after its greeting, in Hindi) and what the
 * form says (for the agent to use, never read out) — for the Website Form Follow-up agent.
 */

export type FormCall = { name?: string; purpose: string; context: string };

const day = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "");
const quote = (text?: string) => (text?.trim() ? `"${text.trim().replace(/\s+/g, " ").slice(0, 500)}"` : "");
const join = (parts: unknown[]) => parts.filter((p): p is string => typeof p === "string" && p !== "").join("; ");

export const contactFormCall = (e: ContactEnquiry): FormCall => ({
  name: e.name,
  purpose: `आपने हमारी वेबसाइट पर संपर्क फ़ॉर्म भरा था${e.service ? `, ${e.service} के बारे में` : ""}, उसी के लिए कॉल किया है।`,
  context: `Contact Us form, ${day(e.createdAt)}: ${join([e.service && `service: ${e.service}`, e.subject && `subject: ${e.subject}`, e.message && `their message: ${quote(e.message)}`])}`,
});

export const preBookingFormCall = (e: PreBookingEnquiry): FormCall => ({
  name: e.fullName,
  purpose: "आपने हमारी वेबसाइट पर प्री-बुकिंग का फ़ॉर्म भरा था, उसी के लिए कॉल किया है।",
  context: `Pre-Booking form, ${day(e.createdAt)}: ${join([
    e.planningFor && `planning for: ${e.planningFor}`,
    e.plans?.length && `plans: ${e.plans.join(", ")}`,
    e.serviceCity && `service city: ${e.serviceCity}`,
    (e.city || e.state) && `lives in: ${[e.city, e.state].filter(Boolean).join(", ")}`,
    e.timeToConnect && `best time to call: ${e.timeToConnect}`,
    e.specialRequests && `special requests: ${quote(e.specialRequests)}`,
  ])}`,
});

export const serviceFormCall = (e: ServiceEnquiry): FormCall => ({
  name: e.name,
  purpose: `आपने हमारी वेबसाइट पर ${e.service || "हमारी सेवा"} के लिए फ़ॉर्म भरा था, उसी के लिए कॉल किया है।`,
  context: `${e.service || "Service"} enquiry form, ${day(e.createdAt)}: ${join([
    ...(e.fields || []).filter((f) => f.value?.trim()).map((f) => `${f.label}: ${f.value.trim().slice(0, 200)}`),
    e.details && `details: ${quote(e.details)}`,
  ])}`,
});
