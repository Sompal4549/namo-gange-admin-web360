import { api } from "./api";
import { Settings } from "./types";
import { CareerSettings, DEFAULT_CAREER_SETTINGS } from "./careerSettingsTypes";

type StoredSettings = Settings & { careerSettings?: Partial<CareerSettings> };

function mergeSection<T extends object>(defaults: T, stored: Partial<T> | undefined): T {
  if (!stored) return { ...defaults };
  return { ...defaults, ...stored };
}

export function mergeCareerSettings(stored: Partial<CareerSettings> | undefined): CareerSettings {
  const source = stored ?? {};
  const aiDefaults = DEFAULT_CAREER_SETTINGS.aiEligibility;
  const aiStored = source.aiEligibility;
  const notifDefaults = DEFAULT_CAREER_SETTINGS.notifications;
  const notifStored = source.notifications;
  const hrDefaults = DEFAULT_CAREER_SETTINGS.hrWorkflow;
  const hrStored = source.hrWorkflow;
  const docDefaults = DEFAULT_CAREER_SETTINGS.documents;
  const docStored = source.documents;
  const resultDefaults = DEFAULT_CAREER_SETTINGS.resultMessages;
  const resultStored = source.resultMessages;

  return {
    general: mergeSection(DEFAULT_CAREER_SETTINGS.general, source.general),
    aiEligibility: {
      ...aiDefaults,
      ...aiStored,
      cvAnalysis: { ...aiDefaults.cvAnalysis, ...aiStored?.cvAnalysis },
      screeningAreas: { ...aiDefaults.screeningAreas, ...aiStored?.screeningAreas },
      verification: { ...aiDefaults.verification, ...aiStored?.verification },
      weightage: { ...aiDefaults.weightage, ...aiStored?.weightage },
    },
    documents: {
      ...docDefaults,
      ...docStored,
      required: { ...docDefaults.required, ...docStored?.required },
      formFields: { ...docDefaults.formFields, ...docStored?.formFields },
      validationRules: { ...docDefaults.validationRules, ...docStored?.validationRules },
      additionalSettings: { ...docDefaults.additionalSettings, ...docStored?.additionalSettings },
    },
    emailTemplates: mergeSection(DEFAULT_CAREER_SETTINGS.emailTemplates, source.emailTemplates),
    notifications: {
      ...notifDefaults,
      ...notifStored,
      triggers: { ...notifDefaults.triggers, ...notifStored?.triggers },
      toggles: { ...notifDefaults.toggles, ...notifStored?.toggles },
    },
    hrWorkflow: {
      ...hrDefaults,
      ...hrStored,
      statusMessages: { ...hrDefaults.statusMessages, ...hrStored?.statusMessages },
      recipients: hrStored?.recipients ?? [...hrDefaults.recipients],
    },
    resultMessages: {
      eligible: mergeSection(resultDefaults.eligible, resultStored?.eligible),
      notEligible: mergeSection(resultDefaults.notEligible, resultStored?.notEligible),
      incomplete: mergeSection(resultDefaults.incomplete, resultStored?.incomplete),
    },
  };
}

export const careerSettingsApi = {
  get: async (): Promise<CareerSettings> => {
    const settings = await api.get<Settings>("/settings");
    return mergeCareerSettings((settings as StoredSettings | null)?.careerSettings);
  },
  save: (careerSettings: CareerSettings) => api.put<Settings>("/settings/admin", { careerSettings }),
};
