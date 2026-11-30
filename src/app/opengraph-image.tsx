import { ImageResponse } from "next/og";

export const alt = "MyOwn BillBook — GST Billing, Inventory & Accounting Software";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #0F172A 0%, #172554 55%, #1677E8 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "14px",
              background: "#1677E8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "26px",
              fontWeight: 800,
              border: "2px solid rgba(255,255,255,0.25)",
            }}
          >
            MB
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "28px", fontWeight: 800, letterSpacing: "-0.02em" }}>
              MyOwn BillBook
            </span>
            <span style={{ fontSize: "15px", color: "#93C5FD", fontWeight: 600 }}>
              by Paneliya Technology
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "960px" }}>
          <div
            style={{
              fontSize: "54px",
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
            }}
          >
            Complete GST Billing, Inventory &amp; Accounting Software
          </div>
          <div style={{ fontSize: "24px", color: "#CBD5E1", lineHeight: 1.4 }}>
            Statutory GST Invoicing, E-Invoicing, E-Way Bills, Multi-Godown Stock, POS Counter &amp;
            Double-Entry Accounting in English &amp; Gujarati.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.18)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#E2E8F0",
          }}
        >
          <span>myownbillbook.com</span>
          <span>Built for Indian Retailers, Wholesalers &amp; Distributors</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
