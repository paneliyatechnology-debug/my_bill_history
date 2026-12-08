#!/usr/bin/env node
/**
 * Submits all eligible public URLs from sitemap.xml to IndexNow.
 * Usage:
 *   node scripts/submit-indexnow.mjs --dry-run
 *   node scripts/submit-indexnow.mjs
 */

const HOST = "www.myownbillbook.com";
const SITE_URL = `https://${HOST}`;
const KEY = "8f4e2b9a1c7d4e6f9a0b3c5d7e8f1a2b";
const KEY_LOCATION = `${SITE_URL}/${KEY}.txt`;

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const sitemapRes = await fetch(`${SITE_URL}/sitemap.xml`);
  if (!sitemapRes.ok) {
    throw new Error(`Failed to fetch sitemap.xml: HTTP ${sitemapRes.status}`);
  }
  const xml = await sitemapRes.text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

  if (urls.length === 0) {
    throw new Error("No URLs found in sitemap.xml");
  }

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: urls,
  };

  if (dryRun) {
    console.log("Dry-run IndexNow payload:");
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  // Verify key file is live before submitting
  const keyCheck = await fetch(KEY_LOCATION);
  if (!keyCheck.ok) {
    throw new Error(
      `IndexNow key file not yet live at ${KEY_LOCATION} (HTTP ${keyCheck.status}). Deploy first, then re-run.`,
    );
  }

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });
  const body = await res.text();
  console.log(`IndexNow response: HTTP ${res.status} ${body}`);
  if (!res.ok) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
