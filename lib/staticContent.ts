// Keep the legacy mock for website sections that still have no API.
const MANAGED_WEBSITE_PATH = /^\/website\/(?:home\/(?:testimonials-carousel|partners-brands)|participate\/(?:why-exhibit\/testimonials|exhibitor-list\/(?:header|items))|advisoryboardgrid(?:member)?|partners|gallery|faqs)(?:\/|$)/;

export function isManagedWebsitePath(path: string): boolean {
  return MANAGED_WEBSITE_PATH.test(path.split("?")[0].replace(/^\/api(\/v1)?(?=\/)/, ""));
}

// Paths as the backend sees them after /api (or /api/v1)
const STATIC_CONTENT_PATHS: RegExp[] = [
  // Every website section except the ones the backend really has
  /^\/website\/(?!seo(-settings)?(\/|$)|contact(-enquiry)?(\/|$)|verify(\/|$))/,
];

/** `path` may be "/blogs?x=1", "/api/v1/website/home/hero" or a full URL's pathname */
export function isStaticContentPath(path: string): boolean {
  const clean = path.split("?")[0].replace(/^\/api(\/v1)?(?=\/)/, "");
  return !isManagedWebsitePath(clean) && STATIC_CONTENT_PATHS.some((pattern) => pattern.test(clean));
}

/** What a page's own request gets for a static content path: an empty read, or a saved-on-screen write */
export function staticContentResponse(method: string): Response {
  const isRead = method.toUpperCase() === "GET";
  return new Response(
    JSON.stringify({
      success: true,
      message: isRead ? "Static content" : "Saved on screen only (static content)",
      data: null,
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}
