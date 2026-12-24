export const PUBLIC_MARKETING_ROUTES = new Set<string>([
  "/intro",
  "/about-us",
  "/desktop",
  "/pricing",
  "/solution",
  "/solutions",
  "/features",
  "/gst-calculator",
  "/gst-billing-software",
  "/free-billing-software",
  "/online-billing-software",
  "/invoice-generator",
  "/gst-invoice-generator",
  "/inventory-management-software",
  "/pos-billing-software",
  "/accounting-software",
  "/retail-billing-software",
  "/restaurant-billing-software",
  "/wholesale-billing-software",
  "/billing-software-for-small-business",
  "/small-business-accounting-software",
  "/online-invoicing-software",
  "/expense-management-software",
  "/payment-tracking-software",
  "/quotation-software",
  "/delivery-challan",
  "/profit-calculator",
  "/inventory-calculator",
  "/blog",
  "/in",
  "/us",
  "/uk",
  "/ae",
]);

export function normalizePathname(pathname: string | null | undefined): string {
  if (!pathname) return "/";
  const trimmed = pathname.trim();
  if (!trimmed || trimmed === "/") return "/";
  return trimmed.replace(/\/+$/, "") || "/";
}

function isAlwaysPublicPath(normalizedPath: string): boolean {
  const lower = normalizedPath.toLowerCase();
  return (
    normalizedPath === "/login" ||
    normalizedPath === "/copy-code" ||
    PUBLIC_MARKETING_ROUTES.has(normalizedPath) ||
    normalizedPath.startsWith("/blog/") ||
    lower === "/rojmek" ||
    normalizedPath === "/Myownbillbook" ||
    normalizedPath.startsWith("/portal/")
  );
}

/**
 * Determines whether AppShell should bypass the authenticated workspace shell
 * and render page children directly (used for SSR & public marketing/SEO pages).
 */
export function isPublicBypassRoute(
  pathname: string | null | undefined,
  isLoading: boolean,
  isAuthenticated: boolean,
): boolean {
  const normalized = normalizePathname(pathname);
  if (isAlwaysPublicPath(normalized)) {
    return true;
  }
  if (!isLoading && isAuthenticated && (normalized === "/pos" || normalized === "/sales/pos")) {
    return true;
  }
  if (!isAuthenticated && normalized === "/") {
    return true;
  }
  return false;
}

/**
 * Determines whether an unauthenticated visitor should be redirected to /login.
 * Public marketing/SEO routes and "/" never trigger a login redirect.
 */
export function shouldRedirectToLogin(
  pathname: string | null | undefined,
  isLoading: boolean,
  isAuthenticated: boolean,
): boolean {
  if (isLoading || isAuthenticated) return false;
  const normalized = normalizePathname(pathname);
  if (normalized === "/") return false;
  return !isAlwaysPublicPath(normalized);
}
