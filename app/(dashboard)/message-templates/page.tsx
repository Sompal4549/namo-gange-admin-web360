"use client";

import { useState } from "react";
import { Mail, MessageCircle } from "lucide-react";
import MessageTemplatesManager from "@/components/message-templates/MessageTemplatesManager";

/* Message Templates: every email and WhatsApp message the system sends (careers, website, chatbot), editable in one place.
   Career Settings → Email Templates shows the career emails of this same list. */
const TABS = [
  { id: "email", label: "Email Templates", icon: Mail },
  { id: "whatsapp", label: "WhatsApp Templates", icon: MessageCircle },
] as const;

export default function MessageTemplatesPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("email");

  return (
    <div className="h-full min-h-0 flex flex-col bg-[#F4F7FB]">
      <div className="px-[16px] pt-[12px] bg-white border-b border-[#E1E6EC] shrink-0">
        <div className="mb-[10px]">
          <h1 className="text-[16px] font-bold text-[#172762]">Message Templates</h1>
          <p className="mt-[2px] text-[9px] font-semibold text-[#506083]">Edit the emails and WhatsApp messages the system sends to candidates, HR, website visitors and admins.</p>
        </div>
        <div className="flex items-center gap-[20px]" role="tablist">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-[4px] pb-[6px] text-[9.5px] font-bold transition-colors relative cursor-pointer ${active ? "text-[#148943]" : "text-[#172762] hover:text-[#2563EB]"}`}
              >
                <Icon size={12} className={active ? "text-[#148943]" : "text-[#172762]"} />
                {t.label}
                {active && <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#148943] rounded-t-full" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* the page scrolls (the editor shows the whole template) */}
      <div className="flex-1 min-h-0 px-[16px] pb-[10px] pt-[8px] overflow-y-auto">
        {tab === "email" ? (
          <MessageTemplatesManager
            key="email"
            channel="email"
            title="Email Templates"
            description="Career, HR and website emails. Designed emails keep their layout; you edit their wording. Variables personalise each email."
          />
        ) : (
          <MessageTemplatesManager
            key="whatsapp"
            channel="whatsapp"
            title="WhatsApp Templates"
            description="WhatsApp messages sent through AiSensy. Choose the approved campaign, the admin number and the values that fill it."
          />
        )}
      </div>
    </div>
  );
}
