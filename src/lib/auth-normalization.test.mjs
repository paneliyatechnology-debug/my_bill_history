import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { normalizePermissions, normalizeAuthUser } from "./auth-normalization.ts";

describe("auth-normalization", () => {
  it("converts compact permission arrays into boolean maps", () => {
    const res = normalizePermissions(
      {
        sales_invoices: ["view", "create", "edit"],
        parties: ["view"],
      },
      "compact",
    );

    assert.deepEqual(res, {
      sales_invoices: { view: true, create: true, edit: true },
      parties: { view: true },
    });
    assert.equal(res.sales_invoices.delete, undefined);
  });

  it("preserves explicit boolean maps including explicit false overrides", () => {
    const res = normalizePermissions({
      sales_invoices: { view: true, create: true, delete: false },
    });

    assert.deepEqual(res, {
      sales_invoices: { view: true, create: true, delete: false },
    });
  });

  it("returns undefined for missing or malformed permission payloads", () => {
    assert.equal(normalizePermissions(null, "compact"), undefined);
    assert.equal(normalizePermissions(undefined), undefined);
    assert.equal(normalizePermissions(["view"], "compact"), undefined);
    assert.equal(normalizePermissions("invalid"), undefined);
  });

  it("normalizes compact user profile with fullName fallback and strips permissionsFormat", () => {
    const user = normalizeAuthUser({
      id: "u1",
      fullName: "Test Cashier",
      role: "CASHIER",
      permissionsFormat: "compact",
      permissions: {
        dashboard: ["view"],
        sales_invoices: ["view", "create"],
      },
    });

    assert.equal(user?.name, "Test Cashier");
    assert.equal(user?.permissionsFormat, undefined);
    assert.deepEqual(user?.permissions, {
      dashboard: { view: true },
      sales_invoices: { view: true, create: true },
    });
  });
});
