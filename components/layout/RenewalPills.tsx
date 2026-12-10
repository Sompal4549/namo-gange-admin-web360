"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Globe2, Server, type LucideIcon } from "lucide-react";
import { externalServiceApi } from "@/lib/externalServiceApi";
import type { ExternalService } from "@/lib/types";
import { daysRemaining } from "@/lib/systemServiceUtils";

/** Expired, or inside the last two weeks: shown in amber */
const URGENT_DAYS = 14;

const PALETTE = {
  expired: { box: "border-[#fecaca] hover:border-[#fca5a5]", icon: "bg-[#fef2f2] text-[#dc2626]", value: "text-[#dc2626]" },
  urgent: { box: "border-[#fde68a] hover:border-[#fcd34d]", icon: "bg-[#fffbeb] text-[#b45309]", value: "text-[#b45309]" },
  ok: { box: "border-[#dbe5f4] hover:border-[#b9cbe8]", icon: "bg-[#eaf1fb] text-[#0b2a6b]", value: "text-[#0b2a6b]" },
  none: { box: "border-[#e2e7ef] hover:border-[#cbd5e1]", icon: "bg-[#f1f5f9] text-[#64748b]", value: "text-[#64748b]" },
};

function RenewalPill({ label, icon: Icon, service, onClick }: { label: string; icon: LucideIcon; service?: ExternalService; onClick: () => void }) {
  const days = service ? daysRemaining(service.expiryDate) : null;
  const state = days === null ? "none" : days < 0 ? "expired" : days <= URGENT_DAYS ? "urgent" : "ok";
  const palette = PALETTE[state];
  const value = days === null ? "--" : String(Math.max(days, 0)).padStart(2, "0");
  const status = days === null ? "Not Added" : days < 0 ? "Expired" : days === 1 ? "Day" : "Days";

  return (
    <button
      type="button"
      onClick={onClick}
      title={service ? `${service.name} — renews ${new Date(service.expiryDate).toLocaleDateString()}` : `Add the ${label.toLowerCase()} in Security Center`}
      className={`group flex h-[36px] items-center gap-1.5 rounded-[9px] border bg-white pl-1.5 pr-2 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:shadow-[0_4px_12px_rgba(15,23,42,0.08)] ${palette.box}`}
    >
      <span className={`grid h-[24px] w-[24px] shrink-0 place-items-center rounded-[7px] ${palette.icon}`}>
        <Icon className="h-[13px] w-[13px]" strokeWidth={2} />
      </span>
      <span className="whitespace-nowrap text-[11.5px] font-semibold text-slate-800">{label} Renewal</span>
      <span className={`ml-0.5 font-mono text-[13px] font-semibold tabular-nums ${palette.value}`}>{value}</span>
      <span className={`-ml-0.5 whitespace-nowrap text-[11.5px] font-semibold ${palette.value}`}>{status}</span>
      <ChevronRight className="h-[12px] w-[12px] text-slate-400 transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

/** Dashboard only: domain and hosting renewal status; a click opens Security Center */
export default function RenewalPills() {
  const router = useRouter();
  const [services, setServices] = useState<ExternalService[]>([]);

  useEffect(() => {
    externalServiceApi.summary().then(setServices).catch(() => setServices([]));
  }, []);

  const soonest = (category: ExternalService["category"]) =>
    services
      .filter((service) => service.category === category)
      .sort((a, b) => daysRemaining(a.expiryDate) - daysRemaining(b.expiryDate))[0];

  const openSecurityCenter = () => router.push("/system-services");

  return (
    <div className="hidden items-center gap-2 md:flex">
      <RenewalPill label="Domain" icon={Globe2} service={soonest("DOMAIN")} onClick={openSecurityCenter} />
      <RenewalPill label="Hosting" icon={Server} service={soonest("HOSTING")} onClick={openSecurityCenter} />
    </div>
  );
}
