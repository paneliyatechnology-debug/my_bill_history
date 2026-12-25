export interface InventoryPillarCard {
  id: string;
  title: string;
  description: string;
  icon: "sales" | "inventory" | "insights";
}

export interface InventoryWhyCard {
  id: string;
  title: string;
  description: string;
}

export interface InventoryPlan {
  id: string;
  name: string;
  price: string;
  pricePrefix?: string;
  period: string;
  promoPill?: string;
  promoHighlight?: string;
  promoSuffix?: string;
  badge?: string;
  highlight?: boolean;
  description: string;
  features: string[];
  cta: string;
}

export interface InventoryIntegrationCard {
  id: string;
  title: string;
  description: string;
  icon: "upi" | "whatsapp" | "barcode" | "printer" | "gst" | "cloud";
}

export interface InventoryUseCaseCard {
  id: string;
  title: string;
  image: string;
  bullets: string[];
}

export interface InventorySecurityCard {
  id: string;
  title: string;
  description: string;
  icon: "otp" | "encryption" | "multilayer";
}

export const INVENTORY_PILLARS: InventoryPillarCard[] = [
  {
    id: "sales-billing",
    title: "Sales & Billing",
    description: "Auto send reminders on due dates & follow-ups",
    icon: "sales",
  },
  {
    id: "inventory-control",
    title: "Inventory Control",
    description: "Set it once, let AI do the rest",
    icon: "inventory",
  },
  {
    id: "business-insights",
    title: "Business Insights",
    description: "Get insights & improve collection rate",
    icon: "insights",
  },
];

export const INVENTORY_WHY_CARDS: InventoryWhyCard[] = [
  {
    id: "same-system",
    title: "Bills and stock updates happen in the same system",
    description:
      "Every sales invoice, purchase bill, and return updates live godown quantities automatically.",
  },
  {
    id: "no-separate-tools",
    title: "No need to maintain separate tools for billing and inventory",
    description:
      "Replace multiple spreadsheets and apps with one unified GST billing & stock workspace.",
  },
  {
    id: "less-manual-work",
    title: "Less manual work and fewer chances of stock mismatch",
    description:
      "Automated deductions and barcode scans keep your physical and digital stock aligned.",
  },
  {
    id: "faster-ops",
    title: "Faster day-to-day operations for retail and trading businesses",
    description:
      "Speed up billing counters, reorders, and godown transfers without slowing your team down.",
  },
  {
    id: "easier-gst",
    title: "Easier GST billing, stock tracking, and reconciliation in one place",
    description:
      "Stay GST-ready with linked tax summaries, HSN reports, and physical stock audit trails.",
  },
  {
    id: "simplicity",
    title: "Better suited for small businesses that need simplicity over complexity",
    description:
      "Clean, easy-to-learn interface built for Indian shop owners and staff to start in minutes.",
  },
];

export const INVENTORY_INTEGRATIONS: InventoryIntegrationCard[] = [
  {
    id: "mob-billing",
    title: "MyOwnBillBook Billing Software",
    description: "Generate invoices in just a few clicks.",
    icon: "gst",
  },
  {
    id: "accounting",
    title: "Accounting Software",
    description: "Generate invoices in just a few clicks.",
    icon: "upi",
  },
  {
    id: "pos-system",
    title: "POS System",
    description: "Generate invoices in just a few clicks.",
    icon: "whatsapp",
  },
  {
    id: "barcode-gen",
    title: "Barcode Generator",
    description: "Generate invoices in just a few clicks.",
    icon: "barcode",
  },
  {
    id: "thermal-printer",
    title: "Thermal Printer",
    description: "Generate invoices in just a few clicks.",
    icon: "printer",
  },
  {
    id: "weighing-machine",
    title: "Weighing Machine",
    description: "Generate invoices in just a few clicks.",
    icon: "cloud",
  },
];

export const INVENTORY_USE_CASES: InventoryUseCaseCard[] = [
  {
    id: "kirana",
    title: "Kirana Store",
    image: "/images/inventory-management/store-kirana.webp",
    bullets: [
      "Track daily stock automatically with real-time updates",
      "Avoid stockouts on fast-moving FMCG items",
      "Enable simple billing with instant inventory deduction",
      "Monitor profit margins product-wise",
      "Generate GST-compliant sales reports",
    ],
  },
  {
    id: "pharmacy",
    title: "Medical / Pharmacy Store",
    image: "/images/inventory-management/store-pharmacy.webp",
    bullets: [
      "Track daily stock automatically with real-time updates",
      "Avoid stockouts on fast-moving medicines & batches",
      "Enable simple billing with instant inventory deduction",
      "Monitor expiry dates and profit margins product-wise",
      "Generate GST-compliant sales reports",
    ],
  },
  {
    id: "garment",
    title: "Garment / Clothing Store",
    image: "/images/inventory-management/store-garment.webp",
    bullets: [
      "Track daily stock automatically with real-time updates",
      "Manage sizes, colours, and fast-moving styles",
      "Enable simple billing with instant inventory deduction",
      "Monitor profit margins product-wise",
      "Generate GST-compliant sales reports",
    ],
  },
  {
    id: "hardware",
    title: "Hardware Store",
    image: "/images/inventory-management/store-hardware.webp",
    bullets: [
      "Track daily stock automatically with real-time updates",
      "Avoid stockouts on thousands of tools & SKUs",
      "Enable simple billing with instant inventory deduction",
      "Monitor profit margins product-wise",
      "Generate GST-compliant sales reports",
    ],
  },
  {
    id: "mobile-accessories",
    title: "Mobile Accessories Store",
    image: "/images/inventory-management/store-mobile.webp",
    bullets: [
      "Track daily stock automatically with real-time updates",
      "Avoid stockouts on high-demand accessories",
      "Enable simple billing with instant inventory deduction",
      "Monitor profit margins product-wise",
      "Generate GST-compliant sales reports",
    ],
  },
  {
    id: "restaurants",
    title: "Restaurants",
    image: "/images/inventory-management/store-restaurant.webp",
    bullets: [
      "Track daily stock automatically with real-time updates",
      "Avoid stockouts on fast-moving kitchen items",
      "Enable simple billing with instant inventory deduction",
      "Monitor profit margins item-wise",
      "Generate GST-compliant sales reports",
    ],
  },
];

export const INVENTORY_SECURITY: InventorySecurityCard[] = [
  {
    id: "otp-login",
    title: "OTP - Based Login",
    description: "Auto send reminders on due dates & follow-ups",
    icon: "otp",
  },
  {
    id: "encryption",
    title: "Encryption Protocols",
    description: "Set it once, let AI do the rest",
    icon: "encryption",
  },
  {
    id: "multilayer",
    title: "Multi-layer Security Protocols",
    description: "Get insights & improve collection rate",
    icon: "multilayer",
  },
];

export const INVENTORY_APP_STATS = [
  { value: "1.5 Cr+", label: "Downloads" },
  { value: "4.8", label: "App Rating" },
  { value: "24/7", label: "Access" },
] as const;
