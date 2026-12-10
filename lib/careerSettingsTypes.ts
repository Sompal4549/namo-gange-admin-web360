export interface CareerSettings {
  general: {
    moduleStatus: boolean;
    pageTitle: string;
    urlSlug: string;
    fromEmail: string;
    replyToEmail: string;
    autoAcknowledgement: boolean;
  };
  aiEligibility: {
    minScore: string;
    minAcademicPercentage: string;
    minWorkExperience: string;
    minAge: string;
    maxAge: string;
    locationPreference: string;
    cvAnalysis: Record<string, boolean>;
    screeningAreas: Record<string, boolean>;
    verification: Record<string, boolean>;
    weightage: Record<string, { percent: string; active: boolean }>;
    autoAction: string;
  };
  documents: {
    required: Record<string, boolean>;
    formFields: Record<string, { show: boolean; required: boolean }>;
    validationRules: Record<string, string>;
    additionalSettings: Record<string, boolean>;
  };
  emailTemplates: {
    active: Record<string, boolean>;
    selectedTemplate: string;
    subject: string;
    body: string;
    testRecipient: string;
  };
  notifications: {
    triggers: Record<string, { email: boolean; sms: boolean; whatsapp: boolean; notify: string; template: string }>;
    toggles: Record<string, boolean>;
    hrNotificationEmail: string;
    ccAdminEmail: string;
    notifyOnNewApplication: boolean;
    dailySummaryReport: boolean;
    followUpDays: string;
    dailySummaryTime: string;
    timeZone: string;
    workingDaysOnly: boolean;
    testTemplate: string;
    testRecipient: string;
    testChannel: string;
  };
  hrWorkflow: {
    recipients: string[];
    forwardToHr: boolean;
    notifyHr: boolean;
    showHrStatus: boolean;
    showHrRemark: boolean;
    showUpdatedBy: boolean;
    statusMessages: Record<string, { active: boolean; template: string }>;
    autoSendOnStatusUpdate: boolean;
    ccHrTeam: boolean;
    includeJobTitle: boolean;
    includeCompanyName: boolean;
    autoSendAfterDays: string;
    editorStatus: string;
  };
  resultMessages: {
    eligible: { active: boolean; message: string };
    notEligible: { active: boolean; message: string };
    incomplete: { active: boolean; message: string };
  };
}

export type CareerSettingsSection = keyof CareerSettings;

export type CareerSettingsUpdate = <K extends CareerSettingsSection>(
  section: K,
  patch: Partial<CareerSettings[K]>
) => void;

export const DEFAULT_CAREER_SETTINGS: CareerSettings = {
  general: {
    moduleStatus: true,
    pageTitle: "Careers at Namo Gange Trust",
    urlSlug: "careers",
    fromEmail: "careers@namogange.in",
    replyToEmail: "hr@namogange.in",
    autoAcknowledgement: true,
  },
  aiEligibility: {
    minScore: "40",
    minAcademicPercentage: "40",
    minWorkExperience: "No Minimum",
    minAge: "Minimum Age",
    maxAge: "Maximum Age",
    locationPreference: "Any Location",
    cvAnalysis: {
      "Analyse Uploaded CV (Resume)": true,
      "Extract Key Skills": true,
      "Identify Work Experience": true,
      "Check Education Details": true,
      "Detect Career Gaps": false,
      "Generate AI Summary": true,
    },
    screeningAreas: {
      "Skills Match": true,
      "Experience Match": true,
      "Education Match": true,
      "Role Relevance": true,
      "Industry Fit": true,
      "Communication Skills (CV Text)": true,
      "Career Continuity": true,
    },
    verification: {
      "Verify Photo (Face Detection)": true,
      "Validate Resume Format": true,
      "Check File Type (PDF, DOC, DOCX)": true,
      "Detect Fake / Blurry Documents": true,
      "Scan for Relevant Keywords": true,
    },
    weightage: {
      "Skills Match": { percent: "25%", active: true },
      "Experience Match": { percent: "20%", active: true },
      "Education Match": { percent: "15%", active: true },
      "Role Relevance": { percent: "15%", active: true },
      "Industry Fit": { percent: "10%", active: true },
      "Communication Skills": { percent: "10%", active: true },
      "Career Continuity": { percent: "5%", active: false },
    },
    autoAction: "Show result and allow eligible candidates to proceed",
  },
  documents: {
    required: {
      "Resume / CV": true,
      "Passport Size Photo": true,
      "Educational Certificates": false,
      "Experience Certificates": false,
      "ID Proof (Aadhaar / PAN)": false,
      "Portfolio / Work Samples": false,
      "Other Documents": false,
    },
    formFields: {
      "Full Name": { show: true, required: true },
      "Email Address": { show: true, required: true },
      "Mobile Number": { show: true, required: true },
      "Current Location": { show: true, required: true },
      "Current CTC": { show: true, required: false },
      "Expected CTC": { show: true, required: false },
      "Total Experience": { show: true, required: true },
      "Current Company": { show: true, required: false },
      "Notice Period": { show: true, required: false },
      "Willing to Relocate": { show: true, required: false },
      "LinkedIn Profile": { show: true, required: false },
      "Portfolio / Website": { show: true, required: false },
    },
    validationRules: {
      "Mobile Number": "10 digits (India)",
      "Email Address": "Valid email format",
      "CTC Fields": "Numeric value only",
      Experience: "Numeric (in years)",
      "Notice Period": "Dropdown (Predefined)",
      "LinkedIn URL": "Valid URL format",
    },
    additionalSettings: {
      "Enable multi-step application form": true,
      "Show progress bar": true,
      "Enable draft save (candidate can resume later)": true,
      "Enable terms & conditions checkbox": true,
      "Enable reCAPTCHA (Bot protection)": true,
      "Allow multiple applications per candidate": false,
      "Show expected time to complete form": true,
    },
  },
  emailTemplates: {
    active: {
      "Application Acknowledgement": true,
      "Eligible (Pass) Notification": true,
      "Not Eligible (Fail) Notification": true,
      "Incomplete Application": true,
      "Interview Invitation": true,
      "Interview Reschedule": true,
      "Selection & Offer": true,
      "Not Selected": true,
      "Application On Hold": true,
      "Join Confirmation": true,
    },
    selectedTemplate: "Interview Invitation",
    subject: "Interview Invitation - {{job_title}} | Namo Gange Trust",
    body: `Dear {{candidate_name}},

Congratulations! Your application for the position of "{{job_title}}" at Namo Gange Trust has been shortlisted.

We would like to invite you for an interview.

Please find the details below:
\u2022 Date: {{interview_date}}
\u2022 Time: {{interview_time}}
\u2022 Mode: {{interview_mode}}

Please confirm your availability by replying to this email.

For any queries, feel free to contact us.

Best regards,
HR Team
Namo Gange Trust`,
    testRecipient: "",
  },
  notifications: {
    triggers: {
      "Application Submitted\n(Thank You)": {
        email: true,
        sms: true,
        whatsapp: true,
        notify: "Candidate",
        template: "Submission Acknowledgement",
      },
      "AI Result - Eligible (Pass)": {
        email: true,
        sms: true,
        whatsapp: true,
        notify: "Candidate",
        template: "Eligible - Next Steps",
      },
      "AI Result - Not Eligible (Fail)": {
        email: true,
        sms: false,
        whatsapp: true,
        notify: "Candidate",
        template: "Not Eligible - Thank You",
      },
      "Application Forwarded to HR": {
        email: true,
        sms: false,
        whatsapp: false,
        notify: "HR Team",
        template: "New Application for Review",
      },
      "HR Status - Shortlisted": {
        email: true,
        sms: true,
        whatsapp: true,
        notify: "Candidate",
        template: "Shortlisted - Next Steps",
      },
      "HR Status - Interview": {
        email: true,
        sms: true,
        whatsapp: true,
        notify: "Candidate",
        template: "Interview Invitation",
      },
      "HR Status - Selected": {
        email: true,
        sms: true,
        whatsapp: true,
        notify: "Candidate",
        template: "Selection & Offer Process",
      },
      "HR Status - Rejected": {
        email: true,
        sms: false,
        whatsapp: true,
        notify: "Candidate",
        template: "Not Selected - Thank You",
      },
      "HR Status - On Hold": {
        email: true,
        sms: false,
        whatsapp: true,
        notify: "Candidate",
        template: "Application On Hold",
      },
      "HR Status - Joined": {
        email: true,
        sms: true,
        whatsapp: true,
        notify: "Candidate",
        template: "Welcome to the Team",
      },
      "No Response (Auto Follow-up)": {
        email: true,
        sms: false,
        whatsapp: false,
        notify: "Candidate",
        template: "Follow-up Reminder",
      },
    },
    toggles: {
      "Notify HR when application is forwarded": true,
      "Notify candidate when application is received": true,
      "Notify candidate on result (Eligible/Not Eligible)": true,
      "Notify HR on status updates (Shortlisted, Interview, etc.)": true,
      "Send daily application summary to HR": false,
      "Send weekly report to Admin": false,
    },
    hrNotificationEmail: "hr@namogange.in",
    ccAdminEmail: "info@namogange.in",
    notifyOnNewApplication: true,
    dailySummaryReport: true,
    followUpDays: "7",
    dailySummaryTime: "10:00 AM",
    timeZone: "(GMT+05:30) India Standard Time",
    workingDaysOnly: true,
    testTemplate: "Eligible - Next Steps",
    testRecipient: "vijay@namogange.org",
    testChannel: "Email",
  },
  hrWorkflow: {
    recipients: ["hr@namogangewellness.com", "recruitment@namogangewellness.com"],
    forwardToHr: true,
    notifyHr: true,
    showHrStatus: true,
    showHrRemark: true,
    showUpdatedBy: true,
    statusMessages: {
      Shortlisted: { active: true, template: "Shortlisted - Next Steps" },
      Interview: { active: true, template: "Interview Invitation" },
      Selected: { active: true, template: "Selection & Offer Process" },
      Rejected: { active: true, template: "Not Selected - Thank You" },
      "On Hold": { active: true, template: "Application On Hold" },
      Joined: { active: true, template: "Welcome to the Team" },
      "No Response": { active: true, template: "Follow-up Reminder" },
    },
    autoSendOnStatusUpdate: true,
    ccHrTeam: false,
    includeJobTitle: true,
    includeCompanyName: true,
    autoSendAfterDays: "7",
    editorStatus: "Shortlisted",
  },
  resultMessages: {
    eligible: {
      active: true,
      message: `Dear {{candidate_name}},\n\nCongratulations! Based on your information, you appear to be eligible for the position "{{job_title}}" at Namo Gange Trust.\n\nPlease complete and submit the application form to proceed further.\n\nBest regards,\nNamo Gange Trust Team`,
    },
    notEligible: {
      active: true,
      message: `Dear {{candidate_name}},\n\nThank you for your interest in "{{job_title}}".\n\nBased on the information provided, you do not meet the eligibility criteria for this position at this time. We encourage you to explore other opportunities with us in the future.\n\nBest regards,\nNamo Gange Trust Team`,
    },
    incomplete: {
      active: true,
      message: `Dear {{candidate_name}},\n\nYour application for "{{job_title}}" is incomplete.\n\nPlease provide the missing details to submit your application. You can continue from where you left off by clicking the link below.\n\nBest regards,\nNamo Gange Trust Team`,
    },
  },
};
