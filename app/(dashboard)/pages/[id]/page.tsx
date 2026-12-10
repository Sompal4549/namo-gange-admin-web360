"use client";

import { redirect, useParams } from "next/navigation";
import Home2Editor from "@/components/home2/Home2Editor";
import SitePageEditor from "@/components/site-pages/SitePageEditor";
import { findCmsPageExact, isHome2PageRoute, sitePageKeyFor } from "@/lib/cmsPages";

/** Pages & CMS → a page: Home has its own editor, every other page uses the shared site-page editor. */
export default function CmsPageDetailPageRoute() {
  const { id } = useParams<{ id: string }>();
  if (isHome2PageRoute(id)) return <Home2Editor />;

  const cmsPage = findCmsPageExact(id);
  const pageKey = sitePageKeyFor(cmsPage?.configKey);
  if (pageKey === "siteLayout") redirect("/layout/topbar");
  if (cmsPage && pageKey) return <SitePageEditor key={pageKey} pageKey={pageKey} cmsPage={cmsPage} />;

  redirect("/pages");
}
