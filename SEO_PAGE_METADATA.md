# MyOwnBillBook — Page Metadata Inventory

All public routes use the Next.js Metadata API (`metadata` or `generateMetadata`) with unique titles, unique descriptions, self-referencing canonicals, Open Graph, Twitter Cards (`summary_large_image`), and `index: true, follow: true` (unless explicitly `noindex`).

| Route | Title | Canonical | Robots |
| :--- | :--- | :--- | :--- |
| `/` | `MyOwn BillBook — GST Billing, Inventory & Accounting Software` | `https://myownbillbook.com/` | `index, follow` |
| `/features` | `Features — GST Billing, Inventory, POS & Accounting \| MyOwn BillBook` | `https://myownbillbook.com/features` | `index, follow` |
| `/gst-calculator` | `GST Calculator – Calculate GST, CGST, SGST & IGST Online \| MyOwnBillBook` | `https://myownbillbook.com/gst-calculator` | `index, follow` |
| `/invoice-generator` | `GST Invoice Generator – Create & Print Tax Invoices \| MyOwnBillBook` | `https://myownbillbook.com/invoice-generator` | `index, follow` |
| `/gst-invoice-generator` | `GST Invoice Generator Online – Free Tax Invoice Maker \| MyOwnBillBook` | `https://myownbillbook.com/gst-invoice-generator` | `index, follow` |
| `/profit-calculator` | `Profit Margin & Markup Calculator Online \| MyOwnBillBook` | `https://myownbillbook.com/profit-calculator` | `index, follow` |
| `/inventory-calculator` | `Inventory Calculator – EOQ, Reorder Point & Safety Stock \| MyOwnBillBook` | `https://myownbillbook.com/inventory-calculator` | `index, follow` |
| `/free-billing-software` | `Free Billing Software for Small Business India \| MyOwnBillBook` | `https://myownbillbook.com/free-billing-software` | `index, follow` |
| `/online-billing-software` | `Online Billing Software India – Cloud GST Billing \| MyOwnBillBook` | `https://myownbillbook.com/online-billing-software` | `index, follow` |
| `/restaurant-billing-software` | `Restaurant Billing Software India – POS & Thermal Receipt \| MyOwnBillBook` | `https://myownbillbook.com/restaurant-billing-software` | `index, follow` |
| `/small-business-accounting-software` | `Small Business Accounting Software India \| MyOwnBillBook` | `https://myownbillbook.com/small-business-accounting-software` | `index, follow` |
| `/online-invoicing-software` | `Online Invoicing Software – Create & Share Invoices \| MyOwnBillBook` | `https://myownbillbook.com/online-invoicing-software` | `index, follow` |
| `/expense-management-software` | `Expense Management Software for Small Business \| MyOwnBillBook` | `https://myownbillbook.com/expense-management-software` | `index, follow` |
| `/payment-tracking-software` | `Payment Tracking Software – Receivables & Dues \| MyOwnBillBook` | `https://myownbillbook.com/payment-tracking-software` | `index, follow` |
| `/blog` | `GST Billing, Inventory & Accounting Blog \| MyOwnBillBook` | `https://myownbillbook.com/blog` | `index, follow` |
| `/in`, `/us`, `/uk`, `/ae` | Localized regional titles with `en-IN`, `en-US`, `en-GB`, `en-AE` `hreflang` | Self-referencing canonical per region | `index, follow` |
| `/intro`, `/rojmek` | Legacy routes | `https://myownbillbook.com/` | `noindex, follow` |
| App routes (`/dashboard`, `/sales/*`, `/home/*`, etc.) | Workspace routes | N/A | `noindex, nofollow, noarchive` (`X-Robots-Tag`) |
