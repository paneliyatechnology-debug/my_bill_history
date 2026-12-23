import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "./auth-normalization") {
      return nextResolve("./auth-normalization.ts", context);
    }
    return nextResolve(specifier, context);
  },
});

// Minimal browser storage & window polyfills for Node unit testing api-client
const store = new Map();
globalThis.window = {
  location: { hostname: "localhost", pathname: "/dashboard", search: "", replace: () => {} },
};
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};
globalThis.sessionStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  clear: () => {},
};

const { apiClient, refreshSessionToken, setStoredTokens } = await import("./api-client.ts");

describe("api-client concurrent refresh & session safety", () => {
  beforeEach(() => {
    store.clear();
    apiClient.clearCache();
  });

  it("deduplicates 10 simultaneous 401 responses into a single refresh-token POST", async () => {
    setStoredTokens("expired-tok-1", "valid-refresh-1");
    let refreshPosts = 0;

    globalThis.fetch = async (url, init) => {
      if (String(url).includes("/auth/refresh-token")) {
        refreshPosts += 1;
        await new Promise((r) => setTimeout(r, 25));
        return new Response(
          JSON.stringify({ accessToken: "fresh-tok-2", refreshToken: "valid-refresh-2" }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      }
      const authHeader = init?.headers?.Authorization || init?.headers?.authorization;
      if (authHeader === "Bearer expired-tok-1") {
        return new Response(JSON.stringify({ message: "Unauthorized" }), {
          status: 401,
          headers: { "content-type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    };

    const results = await Promise.all(
      Array.from({ length: 10 }, (_, i) => apiClient.get(`/reports/test-${i}`)),
    );

    assert.equal(refreshPosts, 1);
    assert.equal(results.length, 10);
    assert.ok(results.every((r) => r.ok === true));
  });

  it("discards in-flight refresh result if clearCache (logout/switch) occurs mid-flight", async () => {
    setStoredTokens("expired-tok-1", "valid-refresh-1");

    globalThis.fetch = async (url) => {
      if (String(url).includes("/auth/refresh-token")) {
        await new Promise((r) => setTimeout(r, 30));
        return new Response(
          JSON.stringify({ accessToken: "stale-tok", refreshToken: "stale-refresh" }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      }
      return new Response("{}", { status: 200, headers: { "content-type": "application/json" } });
    };

    const p = refreshSessionToken();
    // Simulate logout before refresh resolves
    store.clear();
    apiClient.clearCache();

    const tok = await p;
    assert.equal(tok, null);
    assert.equal(store.get("billing_auth_token"), undefined);
  });

  it("reuses already-refreshed token for a delayed 401 (>2s after refresh) without firing a second refresh POST", async () => {
    setStoredTokens("expired-tok-1", "valid-refresh-1");
    let refreshPosts = 0;
    let firstWaveStarted = false;

    globalThis.fetch = async (url, init) => {
      if (String(url).includes("/auth/refresh-token")) {
        refreshPosts += 1;
        return new Response(
          JSON.stringify({ accessToken: "fresh-tok-2", refreshToken: "valid-refresh-2" }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      }
      const authHeader = init?.headers?.Authorization || init?.headers?.authorization;
      if (String(url).includes("/delayed-slow")) {
        // First attempt captures expired-tok-1, waits >2.1s, then receives 401
        if (authHeader === "Bearer expired-tok-1") {
          firstWaveStarted = true;
          await new Promise((r) => setTimeout(r, 2150));
          return new Response(JSON.stringify({ message: "Unauthorized" }), {
            status: 401,
            headers: { "content-type": "application/json" },
          });
        }
        return new Response(JSON.stringify({ delayedOk: true }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      if (authHeader === "Bearer expired-tok-1") {
        return new Response(JSON.stringify({ message: "Unauthorized" }), {
          status: 401,
          headers: { "content-type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ fastOk: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    };

    // Start slow request with expired-tok-1 and fast request that triggers the single refresh
    const slowPromise = apiClient.get("/delayed-slow");
    while (!firstWaveStarted) {
      await new Promise((r) => setTimeout(r, 5));
    }
    const fastResult = await apiClient.get("/fast-trigger");
    assert.equal(fastResult.fastOk, true);
    assert.equal(refreshPosts, 1);

    // Wait for slowPromise to return 401 after >2.1s and retry using fresh-tok-2
    const slowResult = await slowPromise;
    assert.equal(slowResult.delayedOk, true);
    assert.equal(refreshPosts, 1);
  });
});
