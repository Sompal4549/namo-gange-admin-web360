import type { CmsPage } from "@/lib/cmsPages";

export function getTemplateForPage(p: { type?: string; configKey?: string; title: string }): string {
  return p.title;
}

/** The Pages & CMS page a template name opens: Home, otherwise the page with that title (e.g. "Resources", "About Us") */
export function getPageForTemplate(templateName: string, allPages: CmsPage[]): CmsPage | undefined {
  if (templateName === "Homepage" || templateName === "Home" || ["Topbar", "Navbar", "Footer"].includes(templateName)) {
    return allPages.find((p) => p.configKey === "home2Page") ?? allPages[0];
  }
  return allPages.find((p) => p.title.toLowerCase() === templateName.toLowerCase());
}
