"use client";

import { useCallback, useEffect, useState } from "react";
import Swal from "sweetalert2";
import { sitePagesApi, type SitePage } from "@/lib/sitePagesApi";
import type { CmsRecord } from "@/lib/cmsJson";

export function useLayoutCms() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState<SitePage | null>(null);

  // Individual section drafts
  const [contact, setContact] = useState<CmsRecord>({
    siteName: "Namo Gange Trust",
    tagline: "Compassionate support for the final journey",
    phone: "+91 9220147229",
    email: "info@namogange.in",
    whatsappNumber: "919220147229",
    whatsappMessage: "Hello Namo Gange Trust, I need assistance.",
  });

  const [social, setSocial] = useState<{ items: Array<{ label: string; href: string; iconName: string; color: string }> }>({
    items: [
      { label: "Facebook", href: "https://facebook.com", iconName: "facebook-f", color: "#1877f2" },
      { label: "Instagram", href: "https://instagram.com", iconName: "fi-brands-instagram", color: "#e1306c" },
      { label: "LinkedIn", href: "https://linkedin.com", iconName: "linkedin-in", color: "#0a66c2" },
      { label: "YouTube", href: "https://youtube.com", iconName: "fi-brands-youtube", color: "#ff0000" },
    ],
  });

  const [navigation, setNavigation] = useState<{ items: Array<{ label: string; href: string }> }>({
    items: [
      { label: "Home", href: "/" },
      { label: "About Us", href: "/about-us" },
      { label: "Our Services", href: "/services" },
      { label: "International", href: "/international" },
      { label: "Pre-Booking", href: "/pre-booking" },
      { label: "Process", href: "/how-it-works" },
      { label: "Service Areas", href: "/service-areas" },
      { label: "Blog", href: "/resources" },
      { label: "Contact Us", href: "/contact-us" },
      { label: "Career", href: "/careers" },
    ],
  });

  const [ctaLabel, setCtaLabel] = useState("Request a Service");
  const [ctaHref, setCtaHref] = useState("/contact-us");

  const [downloads, setDownloads] = useState<{ title: string; items: Array<{ name: string; file: string }> }>({
    title: "Downloads",
    items: [],
  });

  const [footerEnquiry, setFooterEnquiry] = useState<CmsRecord>({
    title: "Need Assistance or Have a",
    titleAccent: "Service Enquiry?",
    bookLabel: "Book a Consultation",
    bookHref: "/contact-us",
    callLabel: "Call Us",
  });

  const [footerBrand, setFooterBrand] = useState<CmsRecord>({
    tagline: "Honouring Traditions. Supporting Families.",
    brandOfLabel: "A Brand of",
    companyName: "Namo Gange Wellness Pvt. Ltd.",
    description:
      "Namo Gange Trust provides compassionate\nand professional assistance for last rites,\nfuneral logistics and related services,\nhelping families fulfil traditions with\ndignity and peace of mind.",
  });

  const [footerQuickLinks, setFooterQuickLinks] = useState<{ title: string; items: Array<{ label: string; href: string }> }>({
    title: "Quick Links",
    items: [
      { label: "Home", href: "/" },
      { label: "About Us", href: "/about-us" },
      { label: "Our Services", href: "/services" },
      { label: "Service Areas", href: "/service-areas" },
      { label: "How We Help", href: "/#how-it-works" },
      { label: "FAQs", href: "/resources#faqs" },
      { label: "Blogs", href: "/resources" },
      { label: "Contact Us", href: "/contact-us" },
    ],
  });

  const [footerServices, setFooterServices] = useState<{ title: string; items: Array<{ iconName: string; label: string; href: string }> }>({
    title: "Our Services",
    items: [
      { iconName: "svc-car", label: "Transportation Services", href: "/services/transportation-and-repatriation" },
      { iconName: "svc-document", label: "Documentation Support", href: "/services/documentation-legal-assistance" },
      { iconName: "svc-temple", label: "Religious Rituals", href: "/services/religious-rituals-ceremonies" },
      { iconName: "svc-box", label: "Mortuary & Preservation", href: "/services/mortuary-preservation" },
      { iconName: "svc-pandit", label: "Pandit Support", href: "/services/pandit-purohit-support" },
      { iconName: "svc-plane", label: "International Repatriation", href: "/international" },
      { iconName: "svc-care", label: "Family Assistance", href: "/services/family-assistance-coordination" },
      { iconName: "svc-family", label: "Pre-Booking", href: "/pre-booking" },
    ],
  });

  const [footerResources, setFooterResources] = useState<{ title: string; items: Array<{ iconName: string; label: string; href: string }> }>({
    title: "Resources",
    items: [
      { iconName: "res-ritual", label: "Ritual Guidance", href: "/resources" },
      { iconName: "res-knowledge", label: "Knowledge Centre", href: "/resources" },
      { iconName: "res-forms", label: "Forms & Documents", href: "/international#documentation" },
      { iconName: "res-privacy", label: "Privacy Policy", href: "/privacy-policy" },
      { iconName: "res-terms", label: "Terms & Conditions", href: "/terms" },
      { iconName: "res-refund", label: "Refund Policy", href: "/refund-policy" },
      { iconName: "res-disclaimer", label: "Disclaimer", href: "/terms#terms-13" },
    ],
  });

  const [footerOffices, setFooterOffices] = useState<{ title: string; items: Array<{ title: string; address: string }> }>({
    title: "Our Offices",
    items: [
      {
        title: "Head Office – Delhi-NCR, India",
        address:
          "Namo Gange Wellness Pvt. Ltd.\nPlot No. 12/29, Site II Industrial Area\nMohan Nagar, Ghaziabad – 201007\nUttar Pradesh, India.",
      },
      {
        title: "Regional Office – Visakhapatnam, India",
        address:
          "Namo Gange Wellness Pvt. Ltd.\nDoor No. 36-46-51, 2nd Floor, Main Road\nKancharapalem, Visakhapatnam – 530008\nAndhra Pradesh, India.",
      },
      {
        title: "Global Office – United Kingdom",
        address: "Namo Gange Wellness Ltd., 6 Liddel Close\nLuton, Bedfordshire, LU3 1TW\nUnited Kingdom.",
      },
    ],
  });

  const [footerBottom, setFooterBottom] = useState<CmsRecord>({
    brandLine: "A Brand of Namo Gange Wellness Pvt. Ltd.",
    rightsText: "All Rights Reserved.",
  });

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await sitePagesApi.getPage("siteLayout");
      setPage(data);
      const s = data.sections ?? {};

      if (s.contact) setContact((prev) => ({ ...prev, ...s.contact }));
      if (s.social?.items && Array.isArray(s.social.items) && s.social.items.length > 0) {
        setSocial({ items: s.social.items as any });
      }
      if (s.navigation?.items && Array.isArray(s.navigation.items) && s.navigation.items.length > 0) {
        setNavigation({ items: s.navigation.items as any });
      }
      if (s.navigation?.ctaLabel) setCtaLabel(s.navigation.ctaLabel as string);
      if (s.navigation?.ctaHref) setCtaHref(s.navigation.ctaHref as string);
      if (s.downloads) {
        const d = s.downloads as { title?: unknown; items?: unknown };
        setDownloads({
          title: typeof d.title === "string" && d.title ? d.title : "Downloads",
          items: Array.isArray(d.items) ? (d.items as Array<{ name: string; file: string }>) : [],
        });
      }
      if (s.footerEnquiry) setFooterEnquiry((prev) => ({ ...prev, ...s.footerEnquiry }));
      if (s.footerBrand) setFooterBrand((prev) => ({ ...prev, ...s.footerBrand }));
      if (s.footerQuickLinks) {
        setFooterQuickLinks((prev) => ({
          title: s.footerQuickLinks.title || prev.title,
          items: Array.isArray(s.footerQuickLinks.items) && s.footerQuickLinks.items.length > 0 ? (s.footerQuickLinks.items as any) : prev.items,
        }));
      }
      if (s.footerServices) {
        setFooterServices((prev) => ({
          title: s.footerServices.title || prev.title,
          items: Array.isArray(s.footerServices.items) && s.footerServices.items.length > 0 ? (s.footerServices.items as any) : prev.items,
        }));
      }
      if (s.footerResources) {
        setFooterResources((prev) => ({
          title: s.footerResources.title || prev.title,
          items: Array.isArray(s.footerResources.items) && s.footerResources.items.length > 0 ? (s.footerResources.items as any) : prev.items,
        }));
      }
      if (s.footerOffices) {
        setFooterOffices((prev) => ({
          title: s.footerOffices.title || prev.title,
          items: Array.isArray(s.footerOffices.items) && s.footerOffices.items.length > 0 ? (s.footerOffices.items as any) : prev.items,
        }));
      }
      if (s.footerBottom) setFooterBottom((prev) => ({ ...prev, ...s.footerBottom }));
    } catch (err: any) {
      console.warn("Could not load siteLayout from backend, using defaults:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveSection = async (sectionKey: string, payload: CmsRecord, silent = false) => {
    try {
      setSaving(true);
      await sitePagesApi.updateSection("siteLayout", sectionKey, payload);
      if (!silent) {
        Swal.fire({
          icon: "success",
          title: "Saved Successfully",
          text: `Section "${sectionKey}" has been updated.`,
          timer: 1800,
          showConfirmButton: false,
          toast: true,
          position: "top-end",
        });
      }
      return true;
    } catch (err: any) {
      Swal.fire({
        icon: "error",
        title: "Save Failed",
        text: err?.message || `Could not save section ${sectionKey}.`,
      });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const saveMultiple = async (sections: Record<string, CmsRecord>, title = "Changes Saved") => {
    try {
      setSaving(true);
      for (const [key, payload] of Object.entries(sections)) {
        await sitePagesApi.updateSection("siteLayout", key, payload);
      }
      await Swal.fire({
        icon: "success",
        title,
        text: "Website header/footer layout has been synchronized successfully.",
        timer: 2000,
        showConfirmButton: false,
      });
      return true;
    } catch (err: any) {
      Swal.fire({
        icon: "error",
        title: "Save Error",
        text: err?.message || "Could not save layout sections.",
      });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const resetToDefaults = async () => {
    const confirm = await Swal.fire({
      icon: "warning",
      title: "Reset to Website Defaults?",
      text: "This will restore the original built-in content for this section.",
      showCancelButton: true,
      confirmButtonText: "Yes, Reset",
      confirmButtonColor: "#d33",
    });
    if (!confirm.isConfirmed) return;

    try {
      setLoading(true);
      const defaults = await sitePagesApi.getDefaults("siteLayout");
      const s = defaults.sections ?? {};
      if (s.contact) setContact((prev) => ({ ...prev, ...s.contact }));
      if (s.social?.items && Array.isArray(s.social.items) && s.social.items.length > 0) {
        setSocial({ items: s.social.items as any });
      }
      if (s.navigation?.items && Array.isArray(s.navigation.items) && s.navigation.items.length > 0) {
        setNavigation({ items: s.navigation.items as any });
      }
      if (s.navigation?.ctaLabel) setCtaLabel(s.navigation.ctaLabel as string);
      if (s.navigation?.ctaHref) setCtaHref(s.navigation.ctaHref as string);
      if (s.downloads) {
        const d = s.downloads as { title?: unknown; items?: unknown };
        setDownloads({
          title: typeof d.title === "string" && d.title ? d.title : "Downloads",
          items: Array.isArray(d.items) ? (d.items as Array<{ name: string; file: string }>) : [],
        });
      }
      if (s.footerEnquiry) setFooterEnquiry((prev) => ({ ...prev, ...s.footerEnquiry }));
      if (s.footerBrand) setFooterBrand((prev) => ({ ...prev, ...s.footerBrand }));
      if (s.footerQuickLinks) {
        setFooterQuickLinks((prev) => ({
          title: s.footerQuickLinks.title || prev.title,
          items: Array.isArray(s.footerQuickLinks.items) && s.footerQuickLinks.items.length > 0 ? (s.footerQuickLinks.items as any) : prev.items,
        }));
      }
      if (s.footerServices) {
        setFooterServices((prev) => ({
          title: s.footerServices.title || prev.title,
          items: Array.isArray(s.footerServices.items) && s.footerServices.items.length > 0 ? (s.footerServices.items as any) : prev.items,
        }));
      }
      if (s.footerResources) {
        setFooterResources((prev) => ({
          title: s.footerResources.title || prev.title,
          items: Array.isArray(s.footerResources.items) && s.footerResources.items.length > 0 ? (s.footerResources.items as any) : prev.items,
        }));
      }
      if (s.footerOffices) {
        setFooterOffices((prev) => ({
          title: s.footerOffices.title || prev.title,
          items: Array.isArray(s.footerOffices.items) && s.footerOffices.items.length > 0 ? (s.footerOffices.items as any) : prev.items,
        }));
      }
      if (s.footerBottom) setFooterBottom((prev) => ({ ...prev, ...s.footerBottom }));

      Swal.fire({
        icon: "success",
        title: "Reset Complete",
        text: "Defaults loaded. Click Save Changes when ready.",
        timer: 1800,
        showConfirmButton: false,
        toast: true,
        position: "top-end",
      });
    } catch (err: any) {
      Swal.fire({ icon: "error", title: "Error", text: "Could not fetch defaults." });
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    saving,
    page,
    contact,
    setContact,
    social,
    setSocial,
    navigation,
    setNavigation,
    ctaLabel,
    setCtaLabel,
    ctaHref,
    setCtaHref,
    downloads,
    setDownloads,
    footerEnquiry,
    setFooterEnquiry,
    footerBrand,
    setFooterBrand,
    footerQuickLinks,
    setFooterQuickLinks,
    footerServices,
    setFooterServices,
    footerResources,
    setFooterResources,
    footerOffices,
    setFooterOffices,
    footerBottom,
    setFooterBottom,
    saveSection,
    saveMultiple,
    resetToDefaults,
    reload: loadData,
  };
}

