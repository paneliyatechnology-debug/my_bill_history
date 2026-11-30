import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isPublicBypassRoute,
  normalizePathname,
  PUBLIC_MARKETING_ROUTES,
  shouldRedirectToLogin,
} from "./route-access.ts";

describe("route-access AppShell public/private guards", () => {
  it("normalizes trailing slashes safely", () => {
    assert.equal(normalizePathname("/"), "/");
    assert.equal(normalizePathname("/gst-calculator/"), "/gst-calculator");
    assert.equal(normalizePathname("/features///"), "/features");
    assert.equal(normalizePathname(null), "/");
  });

  it("renders all public SEO routes without workspace loader or login redirect", () => {
    const allPublic = ["/", ...PUBLIC_MARKETING_ROUTES];
    for (const route of allPublic) {
      assert.equal(isPublicBypassRoute(route, true, false), true, `${route} loading SSR`);
      assert.equal(isPublicBypassRoute(`${route}/`, false, false), true, `${route}/ anon`);
      assert.equal(shouldRedirectToLogin(route, false, false), false, `${route} no redirect`);
      assert.equal(shouldRedirectToLogin(`${route}/`, false, false), false, `${route}/ no redirect`);
    }
  });

  it("protects private application routes for unauthenticated users", () => {
    const privateRoutes = [
      "/dashboard",
      "/sales/invoices",
      "/sales/invoices/new",
      "/purchases/new",
      "/masters/parties",
      "/masters/items",
      "/settings",
      "/gst",
      "/reports",
      "/accounting/vouchers",
      "/pos",
    ];
    for (const route of privateRoutes) {
      assert.equal(isPublicBypassRoute(route, true, false), false, `${route} loading`);
      assert.equal(isPublicBypassRoute(route, false, false), false, `${route} anon`);
      assert.equal(shouldRedirectToLogin(route, false, false), true, `${route} redirects`);
      assert.equal(shouldRedirectToLogin(route, true, false), false, `${route} waits while loading`);
      assert.equal(shouldRedirectToLogin(route, false, true), false, `${route} allowed when authed`);
    }
  });

  it("allows authenticated users on / into workspace shell and /pos fullscreen", () => {
    assert.equal(isPublicBypassRoute("/", false, true), false);
    assert.equal(isPublicBypassRoute("/pos", false, true), true);
    assert.equal(isPublicBypassRoute("/sales/pos", false, true), true);
  });
});
