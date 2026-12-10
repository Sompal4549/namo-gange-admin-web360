"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { validateHeroBanners, type HeroBanner } from "./sections/HeroBannerScheduler";
import { cmsPages, getCmsPageRouteKey } from "@/lib/cmsPages";
import { home2Api, Home2Page, Home2Sections, Home2SectionKey } from "@/lib/home2Api";
import { sitePagesApi } from "@/lib/sitePagesApi";
import { defaultHome2Sections } from "@/lib/home2Defaults";
import CmsPageEditorShell from "@/components/cms-home/CmsPageEditorShell";
import { errorMessage, showError } from "@/components/cms-home/shared";
import { getPageForTemplate } from "@/components/pages-cms/utils/templateMapping";
import { useLayoutCms } from "@/components/layout-editor/useLayoutCms";
import { HomeSectionsContainer } from "./HomeSectionsContainer";
import { TopbarSectionsContainer } from "@/components/layout-editor/sections/TopbarSectionsContainer";
import { NavbarSectionsContainer } from "@/components/layout-editor/sections/NavbarSectionsContainer";
import { FooterSectionsContainer } from "@/components/layout-editor/sections/FooterSectionsContainer";

const home2CmsPage = cmsPages.find((p) => p.configKey === "home2Page") ?? cmsPages[0];

/**
 * Pages & CMS → Edit Page
 * Supports template switching via "Select Template" dropdown:
 * - Home (renders 11 landing sections)
 * - Topbar (renders Topbar contact, tagline, social channels)
 * - Navbar (renders Header brand, navigation menu links, action CTA)
 * - Footer (renders 7-column footer: Enquiry, Brand, Quick Links, Services, Resources, Offices, Bottom Bar)
 */
export default function Home2Editor() {
  const router = useRouter();
  const [activeTemplate, setActiveTemplate] = useState("Home");
  const [page, setPage] = useState<Home2Page | null>(null);
  const [loadError, setLoadError] = useState("");
  const [sectionsState, setSectionsState] = useState<Home2Sections>(defaultHome2Sections);

  const layoutCms = useLayoutCms();

  const loadAll = useCallback(async () => {
    try {
      const data = await home2Api.getPage();
      setPage(data);
      if (data?.sections) {
        const merged: Home2Sections = { ...defaultHome2Sections };
        for (const [sKey, sVal] of Object.entries(data.sections)) {
          if (sVal && typeof sVal === "object") {
            const defSection = (defaultHome2Sections as any)[sKey] || {};
            const sectionMerged = { ...defSection };
            for (const [propKey, propVal] of Object.entries(sVal as Record<string, unknown>)) {
              if (propVal !== "" && propVal !== null && propVal !== undefined) {
                sectionMerged[propKey] = propVal;
              }
            }
            const s = sVal as Record<string, unknown>;
            if (Array.isArray(s.stats) && s.stats.length > 0) sectionMerged.stats = s.stats;
            if (Array.isArray(s.points) && s.points.length > 0) sectionMerged.points = s.points;
            if (Array.isArray(s.rows) && s.rows.length > 0) sectionMerged.rows = s.rows;
            if (Array.isArray(s.cards) && s.cards.length > 0) sectionMerged.cards = s.cards;
            if (Array.isArray(s.steps) && s.steps.length > 0) sectionMerged.steps = s.steps;
            if (Array.isArray(s.reasons) && s.reasons.length > 0) sectionMerged.reasons = s.reasons;
            if (Array.isArray(s.items) && s.items.length > 0) sectionMerged.items = s.items;

            (merged as any)[sKey] = sectionMerged;
          }
        }
        setSectionsState(merged);
      }
    } catch (err) {
      setLoadError(errorMessage(err, "Could not load the Home page."));
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleTemplateChange = (templateName: string) => {
    if (["Home", "Topbar", "Navbar", "Footer"].includes(templateName)) {
      setActiveTemplate(templateName);
      return;
    }
    const target = getPageForTemplate(templateName, cmsPages);
    if (target) router.push(`/pages/${getCmsPageRouteKey(target)}`);
  };

  const resetToWebsiteDefaults = async () => {
    if (["Topbar", "Navbar", "Footer"].includes(activeTemplate)) {
      await layoutCms.resetToDefaults();
      return;
    }
    try {
      const defaults = await home2Api.getDefaults();
      if (defaults?.sections) {
        setSectionsState({
          ...defaultHome2Sections,
          ...defaults.sections,
        });
      }
      Swal.fire({
        title: "Reset to Website Content",
        text: "All 11 sections and their lists have been reset to the live website content. Click Update Page to keep them.",
        icon: "success",
        timer: 2400,
        confirmButtonColor: "#0b2a6b",
      });
    } catch (err) {
      showError(errorMessage(err, "Could not load the website defaults."));
    }
  };

  const saveContent = async () => {
    if (activeTemplate === "Topbar") {
      await sitePagesApi.updateSection("siteLayout", "contact", {
        isActive: layoutCms.contact.isActive !== false,
        siteName: layoutCms.contact.siteName || "Namo Gange Trust",
        tagline: layoutCms.contact.tagline || "",
        phone: layoutCms.contact.phone || "",
        email: layoutCms.contact.email || "",
        whatsappNumber: layoutCms.contact.whatsappNumber || "",
        whatsappMessage: layoutCms.contact.whatsappMessage || "",
      });
      await sitePagesApi.updateSection("siteLayout", "social", {
        isActive: true,
        items: layoutCms.social.items,
      });
    } else if (activeTemplate === "Navbar") {
      for (let i = 0; i < layoutCms.downloads.items.length; i++) {
        const it = layoutCms.downloads.items[i];
        if (!it.name.trim()) {
          Swal.fire({
            icon: "error",
            title: "Validation Error",
            text: `Download item #${i + 1} requires a name.`,
          });
          return;
        }
        if (!it.file.trim()) {
          Swal.fire({
            icon: "error",
            title: "Validation Error",
            text: `Download item "${it.name}" requires an uploaded file.`,
          });
          return;
        }
      }

      await sitePagesApi.updateSection("siteLayout", "navigation", {
        isActive: true,
        ctaLabel: layoutCms.ctaLabel,
        ctaHref: layoutCms.ctaHref,
        items: layoutCms.navigation.items,
      });

      await sitePagesApi.updateSection("siteLayout", "downloads", {
        isActive: true,
        title: layoutCms.downloads.title,
        items: layoutCms.downloads.items,
      });
    } else if (activeTemplate === "Footer") {
      await sitePagesApi.updateSection("siteLayout", "footerEnquiry", {
        isActive: layoutCms.footerEnquiry.isActive !== false,
        ...layoutCms.footerEnquiry,
      });
      await sitePagesApi.updateSection("siteLayout", "footerBrand", {
        isActive: layoutCms.footerBrand.isActive !== false,
        ...layoutCms.footerBrand,
      });
      await sitePagesApi.updateSection("siteLayout", "footerQuickLinks", {
        isActive: true,
        ...layoutCms.footerQuickLinks,
      });
      await sitePagesApi.updateSection("siteLayout", "footerServices", {
        isActive: true,
        ...layoutCms.footerServices,
      });
      await sitePagesApi.updateSection("siteLayout", "footerResources", {
        isActive: true,
        ...layoutCms.footerResources,
      });
      await sitePagesApi.updateSection("siteLayout", "footerOffices", {
        isActive: true,
        ...layoutCms.footerOffices,
      });
      await sitePagesApi.updateSection("siteLayout", "footerBottom", {
        isActive: true,
        ...layoutCms.footerBottom,
      });
    } else {
      const sectionKeys: Home2SectionKey[] = [
        "hero",
        "serviceAreas",
        "services",
        "specialisedServices",
        "preBooking",
        "whyChoose",
        "familySupport",
        "testimonials",
        "blog",
        "faq",
      ];

      for (const key of sectionKeys) {
        const sectionData = sectionsState[key] || {};
        await home2Api.updateSection(key, sectionData as any);
      }
    }
  };

  return (
    <CmsPageEditorShell
      cmsPage={home2CmsPage}
      websitePath={
        activeTemplate === "Topbar"
          ? "/#topbar"
          : activeTemplate === "Navbar"
          ? "/#navbar"
          : activeTemplate === "Footer"
          ? "/#footer"
          : "/home"
      }
      seoPageKey="home2"
      validate={() =>
        !["Topbar", "Navbar", "Footer"].includes(activeTemplate)
          ? validateHeroBanners((sectionsState.hero as { banners?: HeroBanner[] } | undefined)?.banners)
          : null
      }
      meta={page}
      loadError={loadError}
      defaultH1={
        activeTemplate === "Home"
          ? [sectionsState.hero?.title, sectionsState.hero?.titleAccent].filter(Boolean).join(" ")
          : activeTemplate
      }
      defaultBreadcrumb={activeTemplate}
      template={activeTemplate}
      onTemplateChange={handleTemplateChange}
      sectionsDraft={[]}
      setSectionsDraft={() => {}}
      blankItem={() => ({})}
      customSectionsPanel={
        activeTemplate === "Topbar" ? (
          <TopbarSectionsContainer
            contact={layoutCms.contact}
            setContact={layoutCms.setContact}
            social={layoutCms.social}
            setSocial={layoutCms.setSocial}
          />
        ) : activeTemplate === "Navbar" ? (
          <NavbarSectionsContainer
            navigation={layoutCms.navigation}
            setNavigation={layoutCms.setNavigation}
            ctaLabel={layoutCms.ctaLabel}
            setCtaLabel={layoutCms.setCtaLabel}
            ctaHref={layoutCms.ctaHref}
            setCtaHref={layoutCms.setCtaHref}
            downloads={layoutCms.downloads}
            setDownloads={layoutCms.setDownloads}
          />
        ) : activeTemplate === "Footer" ? (
          <FooterSectionsContainer
            footerEnquiry={layoutCms.footerEnquiry}
            setFooterEnquiry={layoutCms.setFooterEnquiry}
            footerBrand={layoutCms.footerBrand}
            setFooterBrand={layoutCms.setFooterBrand}
            footerQuickLinks={layoutCms.footerQuickLinks}
            setFooterQuickLinks={layoutCms.setFooterQuickLinks}
            footerServices={layoutCms.footerServices}
            setFooterServices={layoutCms.setFooterServices}
            footerResources={layoutCms.footerResources}
            setFooterResources={layoutCms.setFooterResources}
            footerOffices={layoutCms.footerOffices}
            setFooterOffices={layoutCms.setFooterOffices}
            footerBottom={layoutCms.footerBottom}
            setFooterBottom={layoutCms.setFooterBottom}
          />
        ) : (
          <HomeSectionsContainer
            sections={sectionsState}
            onChange={setSectionsState}
            onResetToDefaults={resetToWebsiteDefaults}
          />
        )
      }
      onResetSections={resetToWebsiteDefaults}
      saveContent={saveContent}
      saveSeo={home2Api.updateSeo}
      savePublish={home2Api.updatePublish}
      reload={loadAll}
    />
  );
}
