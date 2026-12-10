"use client";

import Image from "next/image";
import { Suspense, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import {
  usePathname,
  useSearchParams,
} from "next/navigation";

import { ChevronDown, Headphones } from "lucide-react";

const SECTIONS_STORAGE_KEY = "admin_sidebar_sections";

// Badges beside a menu item: DEV (still being built) saffron, a count (e.g. new subscribers) red
const BADGE_TINT: Record<string, string> = {
  DEV: "bg-[linear-gradient(180deg,#f8c230,#e0901f)] text-[#0d1f4e]",
  OTHER: "bg-[#c0392b] text-white",
};

import {
  NAV_SECTIONS,
  type NavItem,
} from "./navigation";

function isActive(
  pathname: string,
  href?: string,
  searchParams?: URLSearchParams,
) {
  if (!href) return false;

  if (href === "/") {
    return pathname === "/";
  }

  const [basePath, query = ""] = href.split("?");

  if (
    pathname !== basePath &&
    !pathname.startsWith(`${basePath}/`)
  ) {
    return false;
  }

  if (!query) return true;

  const expected = new URLSearchParams(query);

  for (const [key, value] of expected.entries()) {
    if (searchParams?.get(key) !== value) {
      return false;
    }
  }

  return true;
}

function SidebarContent({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // Dropdown groups the admin opened/closed by hand; otherwise a group is open while one of its pages is
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  // Sections the admin collapsed/expanded by hand (remembered in this browser); otherwise a
  // section is open while it holds the current page, and Main Navigation is always open
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SECTIONS_STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is readable only after mount
      if (saved) setOpenSections(JSON.parse(saved));
    } catch {
      // Storage unavailable: sections just follow the current page
    }
  }, []);
  const toggleSection = (title: string, open: boolean) =>
    setOpenSections((prev) => {
      const next = { ...prev, [title]: !open };
      try {
        window.localStorage.setItem(SECTIONS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  // Liquid glass under the mouse: moved by hand (no re-render per mouse move)
  const navRef = useRef<HTMLElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const glassOn = useRef<HTMLElement | null>(null);
  const glassTo = (e: ReactPointerEvent) => {
    const nav = navRef.current;
    const glass = glassRef.current;
    if (!nav || !glass || e.pointerType === "touch") return;
    const item = (e.target as HTMLElement).closest<HTMLElement>("[data-glass]");
    if (!item || !nav.contains(item)) return;
    if (item === glassOn.current) return;
    const n = nav.getBoundingClientRect();
    const r = item.getBoundingClientRect();
    const appearing = !glassOn.current;
    glassOn.current = item;
    // From nothing it appears where the mouse is; from one item to the next it flows
    if (appearing) glass.style.transition = "none";
    glass.style.transform = `translate3d(${r.left - n.left + nav.scrollLeft}px, ${r.top - n.top + nav.scrollTop}px, 0)`;
    glass.style.width = `${r.width}px`;
    glass.style.height = `${r.height}px`;
    if (appearing) {
      void glass.offsetWidth;
      glass.style.transition = "";
    }
    glass.style.opacity = "1";
  };
  const glassLight = (e: ReactPointerEvent) => {
    const glass = glassRef.current;
    if (!glass || !glassOn.current) return;
    const g = glass.getBoundingClientRect();
    glass.style.setProperty("--mx", `${e.clientX - g.left}px`);
    glass.style.setProperty("--my", `${e.clientY - g.top}px`);
  };
  const glassAway = () => {
    glassOn.current = null;
    if (glassRef.current) glassRef.current.style.opacity = "0";
  };

  const itemIsActive = (item: NavItem): boolean =>
    isActive(pathname, item.href, searchParams) || (item.children ?? []).some(itemIsActive);

  const renderItem = (item: NavItem) => {
    const Icon = item.icon;

    if (item.children?.length) {
      const childActive = item.children.some((c) => isActive(pathname, c.href, searchParams));
      const open = openGroups[item.label] ?? childActive;
      return (
        <div key={item.label}>
          <button
            type="button"
            onClick={() => setOpenGroups((g) => ({ ...g, [item.label]: !open }))}
            aria-expanded={open}
            title={item.label}
            data-glass
            className={`relative flex h-[31px] w-full items-center gap-[7px] rounded-[7px] px-[9px] text-left text-[12px] font-medium transition-all duration-150 ${
              childActive ? "bg-white/[0.06] text-white" : "text-[#e6edf8] hover:text-white"
            }`}
          >
            <span className="grid h-[21px] w-[21px] shrink-0 place-items-center text-[#f2c45c]">
              <Icon className="h-[15px] w-[15px]" strokeWidth={1.8} />
            </span>
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            <ChevronDown className={`h-[13px] w-[13px] shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
          </button>
          {open && (
            <div className="ml-[19px] mt-[1px] space-y-[1px] border-l border-[#f5b31f]/30 pl-[6px]">
              {item.children.map(renderItem)}
            </div>
          )}
        </div>
      );
    }

    const active = isActive(
      pathname,
      item.href,
      searchParams,
    );

    const content = (
      <>
        <span
          className={`
            grid
            h-[21px]
            w-[21px]
            shrink-0
            place-items-center
            ${active ? "text-[#ffd95f]" : "text-[#f2c45c]"}
          `}
        >
          <Icon
            className="h-[15px] w-[15px]"
            strokeWidth={1.8}
          />
        </span>

        <span className="min-w-0 flex-1 truncate">
          {item.label}
        </span>

        {item.badge &&
          item.badge !== "NEW" && (
            <span
              className={`
                flex
                h-[19px]
                min-w-[24px]
                shrink-0
                items-center
                justify-center
                rounded-[4px]
                ${BADGE_TINT[item.badge] || BADGE_TINT.OTHER}
                px-[5px]
                text-[9px]
                font-bold
                leading-none
                shadow-[0_2px_5px_rgba(0,0,0,0.25)]
              `}
            >
              {item.badge}
            </span>
          )}

      </>
    );

    // Modules that are not available yet are not listed
    if (item.disabled || !item.href) return null;

    return (
      <Link
        key={item.label}
        href={item.href}
        onClick={onNavigate}
        title={item.label}
        data-glass
        aria-current={active ? "page" : undefined}
        className={`
          relative
          flex
          h-[31px]
          items-center
          gap-[7px]
          overflow-hidden
          rounded-[7px]
          px-[9px]
          text-[12px]
          font-medium
          transition-all
          duration-150

          ${active
            ? `
                nav-glass-active
                font-semibold
                text-white
              `
            : `
                text-[#e6edf8]
                hover:text-white
              `
          }
        `}
      >
        {active && (
          <>
            {/* Gold marker on the current page */}
            <span className="pointer-events-none absolute left-0 top-[5px] bottom-[5px] w-[3px] rounded-r-full bg-[#f8c230] shadow-[0_0_6px_rgba(248,194,48,0.7)]" />
          </>
        )}

        <span className="relative z-10 contents">
          {content}
        </span>
      </Link>
    );
  };

  return (
    <aside
      className="
        relative
        flex
        h-full
        w-[240px]
        shrink-0
        flex-col
        overflow-hidden
        border-r
        border-[#0b2a6b]
        bg-[#081c4e]
        text-white
        shadow-[4px_0_18px_rgba(0,0,0,0.20)]
      "
    >
      {/* BACKGROUND: the website's navy (buttons #002760 → footer bar #081c4e) */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(180deg,#002760_0%,#062259_55%,#081c4e_100%)]" />

      {/* A soft gold glow behind the logo, as the sky over the website's footer */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[220px] bg-[radial-gradient(70%_60%_at_50%_0%,rgba(245,179,31,0.13),transparent_70%)]" />

      {/* The website's footer scene: the temple lit up at the sea, Kanyakumari (images/footer/footer-bg.jpg), at the
          foot of the menu; its sky fades into the navy, and it is kept dim so the menu reads over it */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-[58px] z-0 h-[200px] bg-cover bg-bottom bg-no-repeat opacity-[0.5]"
        style={{
          backgroundImage: 'url("/images/ganga-scene.jpg")',
          maskImage: "linear-gradient(180deg, transparent 0%, #000 55%, #000 88%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 55%, #000 88%, transparent 100%)",
        }}
      />

      {/* LIGHT OVERLAY */}
      <div
        className="
          pointer-events-none
          absolute
          inset-0
          z-[1]
          bg-[linear-gradient(
            180deg,
            rgba(245,179,31,0.05)_0%,
            rgba(8,28,78,0.10)_55%,
            rgba(8,28,78,0.25)_100%
          )]
        "
      />

      {/* LOGO AREA */}
      <div
        className="
          relative
          z-10
          shrink-0
          px-[10px]
          pt-[14px]
          pb-[12px]
          text-center
        "
      >
        {/* The logo with white letters, straight on the navy as in the website's footer (no white box) */}
        <Link href="/" className="sidebar-logo" aria-label="Namo Gange Trust Admin – Dashboard">
          <span className="flex h-[64px] items-center justify-center">
            <Image width={1000} height={206} unoptimized loading="eager"
              src="/sidebar/namo-gange-logo.png"
              alt="Namo Gange Trust Admin"
              className="
                relative
                z-[1]
                h-full
                max-h-[52px] rounded-[10px] bg-white/95 px-3 py-1.5
                w-auto
                max-w-full
                object-contain
              "
            />
          </span>
        </Link>
      </div>

      {/* NAVIGATION */}
      <nav
        ref={navRef}
        onPointerOver={glassTo}
        onPointerMove={glassLight}
        onPointerLeave={glassAway}
        className="
          relative
          z-10
          min-h-0
          flex-1
          overflow-y-auto
          overflow-x-hidden
          px-[14px]
          pb-[6px]

          [scrollbar-width:none]
          [&::-webkit-scrollbar]:hidden
        "
      >
        {/* Liquid glass: one frosted pill that flows to the item under the mouse (a springy glide), its light following the pointer */}
        <div ref={glassRef} className="nav-liquid-glass" aria-hidden />

        {NAV_SECTIONS.map((section, index) => {
          const items = section.items.filter((item) => !item.disabled && (item.href || item.children?.length));
          if (items.length === 0) return null;
          const holdsCurrentPage = items.some(itemIsActive);
          const open = index === 0 || (openSections[section.title] ?? holdsCurrentPage);

          return (
            <section
              key={section.title}
              className={`mb-[4px] ${index > 0 ? "border-t border-white/[0.07] pt-[4px]" : ""}`}
            >
              {index === 0 ? (
                <div className="mb-[3px] flex items-center gap-[7px] px-[6px] py-[4px]">
                  <h2 className="shrink-0 text-[9.5px] font-bold uppercase leading-[13px] tracking-[0.06em] text-[#f8c230]">{section.title}</h2>
                  <span className="h-px flex-1 bg-[linear-gradient(90deg,rgba(245,179,31,0.45),transparent)]" aria-hidden />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => toggleSection(section.title, open)}
                  aria-expanded={open}
                  className="group mb-[2px] flex w-full items-center gap-[6px] rounded-[6px] px-[6px] py-[5px] text-left transition-colors hover:bg-[#f5b31f]/[0.08]"
                >
                  <span className="shrink-0 truncate text-[9.5px] font-bold uppercase leading-[13px] tracking-[0.06em] text-[#f8c230]">
                    {section.title}
                  </span>
                  <span className="h-px min-w-[8px] flex-1 bg-[linear-gradient(90deg,rgba(245,179,31,0.40),transparent)]" aria-hidden />
                  {!open && (
                    <span className="rounded-full border border-[#f5b31f]/30 bg-[#f5b31f]/[0.12] px-[6px] py-[1px] text-[9px] font-semibold leading-[12px] text-[#f8d77a]">
                      {items.length}
                    </span>
                  )}
                  {holdsCurrentPage && !open && <span className="h-[6px] w-[6px] rounded-full bg-[#f5b31f]" aria-hidden />}
                  <ChevronDown
                    className={`h-[13px] w-[13px] shrink-0 text-[#f8c230]/80 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                  />
                </button>
              )}

              {open && <div className="space-y-[1px] pb-[3px]">{items.map(renderItem)}</div>}
            </section>
          );
        })}
      </nav>

      {/* HELP BOX */}
      <div
        className="
          relative
          z-10
          shrink-0
          px-[15px]
          pb-[13px]
          pt-[4px]
        "
      >
        <a
          href="mailto:info@namogange.in"
          className="
            relative
            flex
            h-[64px]
            items-center
            gap-[10px]
            overflow-hidden
            rounded-[9px]
            border
            border-[#f5b31f]/50
            bg-[linear-gradient(135deg,#0b2a6b_0%,#002760_60%,#081c4e_100%)]
            px-[13px]
            text-white
            shadow-[0_4px_14px_rgba(0,0,0,0.30),inset_0_1px_0_rgba(245,179,31,0.25)]
            transition
            hover:border-[#f5b31f]/80
            hover:brightness-110
          "
        >
          <span
            className="
              pointer-events-none
              absolute
              inset-0
              bg-[radial-gradient(80%_120%_at_100%_0%,rgba(245,179,31,0.18),transparent_60%)]
            "
          />

          <span className="relative z-10 grid h-[36px] w-[36px] shrink-0 place-items-center rounded-full bg-[linear-gradient(180deg,#f8c230,#e0901f)] text-[#0d1f4e] shadow-[0_2px_8px_rgba(0,0,0,0.3)]">
            <Headphones className="h-[19px] w-[19px]" strokeWidth={1.8} />
          </span>

          <span className="relative z-10 min-w-0">
            <span
              className="
                block
                text-[11px]
                font-bold
                leading-[15px]
                text-white
              "
            >
              Need Help?
            </span>

            <span
              className="
                mt-[1px]
                block
                text-[9.5px]
                font-semibold
                leading-[13px]
                text-[#f8d77a]
              "
            >
              Contact IT Support
            </span>
          </span>
        </a>
      </div>
    </aside>
  );
}

export default function Sidebar({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  return (
    <Suspense fallback={<aside className="flex h-screen w-[218px] shrink-0 flex-col border-r border-[#0b2a6b] bg-[#081c4e]" />}>
      <SidebarContent onNavigate={onNavigate} />
    </Suspense>
  );
}