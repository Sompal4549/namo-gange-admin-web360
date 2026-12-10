import MessageTemplatesManager from "@/components/message-templates/MessageTemplatesManager";

/*
 * Career Settings → Email Templates: the career emails from the backend's Message Templates (the same templates as the
 * Message Templates page, filtered to Careers). Each template is saved with its own Save button; the page's "Save Settings"
 * bar is for the other Career Settings tabs.
 */
export default function EmailTemplatesTab() {
  return (
    <MessageTemplatesManager
      channel="email"
      groups={["Careers"]}
      title="Email Templates"
      description="Edit the emails of the career application process. Each template is saved with its own Save button; use variables to personalise them."
    />
  );
}
