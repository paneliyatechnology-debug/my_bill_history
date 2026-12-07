#!/usr/bin/env node
/**
 * Google Search Console CSV Opportunity Analyzer
 * Usage: node scripts/analyze-gsc-csv.mjs <path-to-gsc-export.csv>
 * Required CSV columns: query, page, country, device, clicks, impressions, ctr, position, date
 * Preserves the original CSV untouched and outputs segmented opportunities to stdout.
 */
import fs from "node:fs";

const filePath = process.argv[2];
if (!filePath) {
  console.error("Usage: node scripts/analyze-gsc-csv.mjs <gsc-export.csv>");
  process.exit(1);
}

const raw = fs.readFileSync(filePath, "utf8").trim();
const lines = raw.split(/\r?\n/);
if (lines.length < 2) {
  console.error("CSV has no data rows.");
  process.exit(1);
}

const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
const col = (name) => headers.indexOf(name);
const required = ["query", "page", "country", "device", "clicks", "impressions", "position", "date"];
for (const r of required) {
  if (col(r) === -1) {
    console.error(`Missing required column: ${r}`);
    process.exit(1);
  }
}

const rows = lines.slice(1).map((line) => {
  const parts = line.split(",");
  const clicks = Number(parts[col("clicks")] || 0);
  const impressions = Number(parts[col("impressions")] || 0);
  const position = Number(parts[col("position")] || 0);
  const computedCtr = impressions > 0 ? (clicks / impressions) * 100 : 0;
  return {
    query: parts[col("query")]?.trim() || "",
    page: parts[col("page")]?.trim() || "",
    country: parts[col("country")]?.trim() || "",
    device: parts[col("device")]?.trim() || "",
    clicks,
    impressions,
    ctrPct: Number(computedCtr.toFixed(2)),
    position,
    date: parts[col("date")]?.trim() || "",
  };
});

const segments = {
  pos1to4: rows.filter((r) => r.position >= 1 && r.position <= 4),
  pos5to10: rows.filter((r) => r.position > 4 && r.position <= 10),
  pos11to20: rows.filter((r) => r.position > 10 && r.position <= 20),
  pos21to50: rows.filter((r) => r.position > 20 && r.position <= 50),
  highImprLowCtr: rows.filter((r) => r.impressions >= 200 && r.ctrPct < 2.0),
};

console.log(JSON.stringify({ totalRows: rows.length, counts: Object.fromEntries(Object.entries(segments).map(([k, v]) => [k, v.length])), segments }, null, 2));
