"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, RotateCcw, Save, Loader2, PanelTop, Menu, PanelBottom } from "lucide-react";

interface LayoutHeaderProps {
  title: string;
  description: string;
  saving?: boolean;
  onSave: () => void;
  onReset?: () => void;
}

export function LayoutHeader({
  title,
  description,
  saving,
  onSave,
  onReset,
}: LayoutHeaderProps) {
  const pathname = usePathname();

  const tabs = [
    { label: "Topbar", href: "/layout/topbar", icon: PanelTop },
    { label: "Navbar (Header)", href: "/layout/navbar", icon: Menu },
    { label: "Footer", href: "/layout/footer", icon: PanelBottom },
  ];

  return (
    <div className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md px-6 py-4 shadow-xs">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Title & Tabs */}
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">{title}</h1>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 border border-blue-200">
              Header & Footer CMS
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">{description}</p>

          {/* Quick Tabs */}
          <div className="mt-3 flex items-center gap-1.5 rounded-xl bg-slate-100 p-1 w-fit">
            {tabs.map((tab) => {
              const active = pathname === tab.href;
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-white text-[#032566] shadow-xs font-semibold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? "text-[#032566]" : "text-slate-400"}`} />
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 self-end lg:self-center">
          <a
            href=""
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition"
          >
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            Preview Website
          </a>

          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-xs hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Defaults
            </button>
          )}

          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#032566] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#021a4d] transition active:scale-[0.98] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

