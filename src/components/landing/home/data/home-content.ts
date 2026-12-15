import {
  Rocket,
  Crown,
  ShieldCheck,
  Headphones,
  FileText,
  LayoutGrid,
  Briefcase,
  Star,
  Gift,
  BookOpen,
  type LucideIcon,
} from "lucide-react";

export const HOME_CONTAINER =
  "max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-8 xl:px-[72px] min-[1440px]:px-[108px]";

export const SOLUTION_LINKS = [
  { label: "GST Billing Software", href: "/gst-billing-software" },
  { label: "Inventory Management", href: "/inventory-management-software" },
  { label: "Accounting Software", href: "/accounting-software" },
  { label: "POS Counter Billing", href: "/pos-billing-software" },
  { label: "All 28 Features", href: "/features" },
] as const;

export const TRUST_ITEMS = [
  {
    title: "GST Ready Billing",
    subtitle: "Compliant & Hassle free",
    icon: "/images/home/icons/trust-bolt.svg",
    iconW: 48,
    iconH: 48,
    twoLineTitle: false,
  },
  {
    title: "Secure SSL Data Protection",
    subtitle: "Compliant & Hassle free",
    icon: "/images/home/icons/trust-protect.svg",
    iconW: 38,
    iconH: 43,
    twoLineTitle: true,
  },
  {
    title: "Trusted by Business Owners",
    subtitle: "Compliant & Hassle free",
    icon: "/images/home/icons/trust-people.svg",
    iconW: 48,
    iconH: 48,
    twoLineTitle: true,
  },
  {
    title: "Used by Top Indian Business Brands",
    subtitle: "Compliant & Hassle free",
    icon: "/images/home/icons/trust-diamond.svg",
    iconW: 48,
    iconH: 48,
    twoLineTitle: true,
  },
] as const;

export const FEATURE_CARDS = [
  {
    title: "Quick Invoice Creation",
    desc: "Generate invoices in just a few clicks.",
    icon: "/images/home/icons/card-bolt.svg",
    boxBg: "bg-[#4338ca]/10",
    titleColor: "text-[#4338ca]",
  },
  {
    title: "GST Compliant Creation",
    desc: "Stay compliant with automatic GST.",
    icon: "/images/home/icons/card-stamp.svg",
    boxBg: "bg-[#0f9d8a]/10",
    titleColor: "text-[#0f9d8a]",
  },
  {
    title: "Multiple Payment Options",
    desc: "UPI, Cards, Net Banking and more.",
    icon: "/images/home/icons/card-payment.svg",
    boxBg: "bg-[#f4a340]/10",
    titleColor: "text-[#f4a340]",
  },
  {
    title: "Automated Reminders",
    desc: "Reduce Payment delays effortlessly.",
    icon: "/images/home/icons/card-bell.svg",
    boxBg: "bg-[#0f9d8a]/10",
    titleColor: "text-[#0f9d8a]",
  },
  {
    title: "Custom Templates",
    desc: "Add your Brand with beautiful designs.",
    icon: "/images/home/icons/card-palette.svg",
    boxBg: "bg-[#4338ca]/10",
    titleColor: "text-[#4338ca]",
  },
] as const;

export const PURCHASE_BULLETS = [
  {
    text: "Upload photo, image or PDF",
    icon: "/images/home/icons/scan-camera.svg",
  },
  {
    text: "Automatic capture purchase details",
    icon: "/images/home/icons/scan-flash.svg",
  },
  {
    text: "Update stock when the purchase is saved",
    icon: "/images/home/icons/scan-done.svg",
  },
  {
    text: "AI remembers your connections for future bills.",
    icon: "/images/home/icons/scan-brain.svg",
  },
] as const;

export const POS_BULLETS = [
  {
    text: "Scan barcodes for faster billing.",
    icon: "/images/home/icons/pos-barcode.svg",
  },
  {
    text: "Accept multiple payment modes.",
    icon: "/images/home/icons/pos-payment.svg",
  },
  {
    text: "Update inventory automatically.",
    icon: "/images/home/icons/pos-update.svg",
  },
  {
    text: "Sell on multiple counters with ease.",
    icon: "/images/home/icons/pos-graph.svg",
  },
] as const;

export const COLLECTION_CARDS = [
  {
    title: "Smart Reminder Follow-up",
    subtitle: "Auto send reminders on due dates & follow-ups",
    icon: "/images/home/icons/collection-whatsapp.svg",
    iconW: 35,
    iconH: 35,
    boxBg: "bg-[#4338ca]/15",
  },
  {
    title: "No Manual Effort",
    subtitle: "Set it once, let AI do the rest",
    icon: "/images/home/icons/collection-flash.svg",
    iconW: 42,
    iconH: 42,
    boxBg: "bg-[#0f9d8a]/15",
  },
  {
    title: "Know Who to Reach",
    subtitle: "Get insights & improve collection rate",
    icon: "/images/home/icons/collection-graph.svg",
    iconW: 42,
    iconH: 42,
    boxBg: "bg-[#f4a340]/15",
  },
] as const;

export const WHY_CHOOSE_CARDS = [
  {
    title: "All in one solution",
    desc: "Manage sales, purchases, inventory and accounts in one place.",
    titleColor: "text-[#4338ca]",
    bgImage: "/images/home/sections/wave-indigo.png",
    opacity: "opacity-70",
    cropClass: "h-[177.92%] left-0 top-[-75.25%] w-full",
  },
  {
    title: "Easy to use",
    desc: "Manage sales, purchases, inventory and accounts in one place.",
    titleColor: "text-[#0f9d8a]",
    bgImage: "/images/home/sections/wave-mint.png",
    opacity: "opacity-50",
    cropClass: "h-[177.92%] left-0 top-[-75.25%] w-full",
  },
  {
    title: "Real-time insights",
    desc: "Manage sales, purchases, inventory and accounts in one place.",
    titleColor: "text-[#f4a340]",
    bgImage: "/images/home/sections/wave-peach.png",
    opacity: "opacity-50",
    cropClass: "h-[192.03%] left-[-3.84%] top-[-67.74%] w-[107.93%]",
  },
  {
    title: "GST Ready",
    desc: "Manage sales, purchases, inventory and accounts in one place.",
    titleColor: "text-[#0f9d8a]",
    bgImage: "/images/home/sections/wave-mint.png",
    opacity: "opacity-50",
    cropClass: "h-[177.92%] left-0 top-[-75.25%] w-full",
  },
  {
    title: "Secure & Reliable",
    desc: "Manage sales, purchases, inventory and accounts in one place.",
    titleColor: "text-[#f4a340]",
    bgImage: "/images/home/sections/wave-peach.png",
    opacity: "opacity-50",
    cropClass: "h-[192.03%] left-[-3.84%] top-[-67.74%] w-[107.93%]",
  },
  {
    title: "Grow Your Business",
    desc: "Manage sales, purchases, inventory and accounts in one place.",
    titleColor: "text-[#4338ca]",
    bgImage: "/images/home/sections/wave-indigo.png",
    opacity: "opacity-70",
    cropClass: "h-[177.92%] left-0 top-[-75.25%] w-full",
  },
] as const;

export const BUSINESS_TYPES = [
  {
    label: "Retail",
    icon: "/images/home/icons/biz-retail.svg",
    w: 44,
    h: 44,
  },
  {
    label: "Wholesale",
    icon: "/images/home/icons/biz-wholesale.svg",
    w: 37,
    h: 30,
  },
  {
    label: "Distribution",
    icon: "/images/home/icons/biz-distribution.svg",
    w: 44,
    h: 44,
  },
  {
    label: "Services",
    icon: "/images/home/icons/biz-services.svg",
    w: 33,
    h: 40,
  },
  {
    label: "Shop & Store",
    icon: "/images/home/icons/biz-shop.svg",
    w: 37,
    h: 32,
  },
  {
    label: "More",
    icon: "/images/home/icons/biz-more.svg",
    w: 37,
    h: 8,
  },
] as const;

export const INDIA_NODES = [
  {
    label: "Retail Shops & Stores",
    avatar: "/images/home/india/india-retail.png",
    posClass: "left-[60.69%] top-[12.01%]",
    stagePosClass: "left-[14%] top-[8%]",
    widthClass: "w-[126px]",
  },
  {
    label: "Small Business & Entrepreneurs",
    avatar: "/images/home/india/india-smallbiz.png",
    posClass: "left-[78.26%] top-[9.59%]",
    stagePosClass: "left-[51%] top-[6%]",
    widthClass: "w-[138px]",
  },
  {
    label: "Traders & Distributors",
    avatar: "/images/home/india/india-traders.png",
    posClass: "left-[86.04%] top-[31.19%]",
    stagePosClass: "right-[3%] top-[31%]",
    widthClass: "w-[138px]",
  },
  {
    label: "Wholesalers & Suppliers",
    avatar: "/images/home/india/india-wholesale.png",
    posClass: "left-[57.64%] top-[48.42%]",
    stagePosClass: "left-[6%] top-[49%]",
    widthClass: "w-[126px]",
  },
  {
    label: "Service Providers & Professionals",
    avatar: "/images/home/india/india-services.png",
    posClass: "left-[73.82%] top-[56.31%]",
    stagePosClass: "left-[42%] top-[60%]",
    widthClass: "w-[170px]",
  },
] as const;

export const TESTIMONIALS = [
  {
    borderColor: "border-[#4338ca]",
    shadowColor: "shadow-[8px_16px_4px_0px_#3f3ec633]",
    badgeBg: "bg-[#4338ca]",
    photo: "/images/home/testimonials/testimonial-card-1.png",
    photoClass: "h-[238.6%] left-0 top-[-69.3%] w-full",
    logoWordmark: "left-[18.48%] top-[55.65%] w-[23.29%] h-[8.62%]",
    logoIcon: "left-[26.09%] top-[45.73%] w-[8.06%] h-[11.59%]",
  },
  {
    borderColor: "border-[#0f9d8a]",
    shadowColor: "shadow-[8px_16px_4px_0px_#0f9d8a33]",
    badgeBg: "bg-[#0f9d8a]",
    photo: "/images/home/testimonials/testimonial-card-2.png",
    photoClass: "inset-0 size-full object-cover",
    logoWordmark: "left-[16.67%] top-[61.14%] w-[8.34%] h-[3.09%]",
    logoIcon: "left-[19.39%] top-[57.59%] w-[2.89%] h-[4.15%]",
  },
  {
    borderColor: "border-[#f4a340]",
    shadowColor: "shadow-[8px_16px_4px_0px_#f4a34033]",
    badgeBg: "bg-[#f4a340]",
    photo: "/images/home/testimonials/testimonial-card-3.png",
    photoClass: "inset-0 size-full object-cover",
    logoWordmark: "left-[6.94%] top-[45.98%] w-[32.97%] h-[12.20%]",
    logoIcon: "left-[17.72%] top-[31.94%] w-[11.40%] h-[16.40%]",
  },
] as const;

export const SETUP_FEATURES = [
  {
    label: "Invoice Customisation",
    icon: "/images/home/icons/card-palette.svg",
    w: 38,
    h: 38,
  },
  {
    label: "Upload Inventories & Parties",
    icon: "/images/home/icons/setup-cloud-upload.svg",
    w: 38,
    h: 38,
  },
  {
    label: "Detailed Product Demo",
    icon: "/images/home/icons/setup-play-demo.svg",
    w: 38,
    h: 38,
  },
  {
    label: "Staff Training",
    icon: "/images/home/icons/setup-staff-people.svg",
    w: 38,
    h: 38,
  },
] as const;

export interface FaqItem {
  question: string;
  answer: string;
  iconBg: string;
  Icon: LucideIcon | null;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What is MyOwnBillBook ?",
    answer:
      "MyOwnBillBook is a modern billing and inventory management solution designed for retailers, wholesalers and distributors. It helps you create bills, manage inventory, track sales and grow your business effortlessly.",
    iconBg: "bg-[#4338ca]",
    Icon: null,
  },
  {
    question: "How can I get started?",
    answer:
      "Sign up in seconds with your mobile number, add your business GST details, upload your products or parties in bulk, and start creating professional GST invoices right away.",
    iconBg: "bg-[#0f9d8a]",
    Icon: Rocket,
  },
  {
    question: "What are the key features?",
    answer:
      "MyOwnBillBook includes GST & non-GST invoicing, AI-powered purchase bill scanning, fast barcode POS billing, multi-godown inventory tracking, automated WhatsApp payment reminders, and real-time P&L and Balance Sheet reports.",
    iconBg: "bg-[#f4a340]",
    Icon: Crown,
  },
  {
    question: "Is my data secure?",
    answer:
      "Yes. Your business data is protected with SSL encryption, automatic cloud backups, and strict role-based access controls so only authorized team members can view or edit records.",
    iconBg: "bg-[#4338ca]",
    Icon: ShieldCheck,
  },
  {
    question: "Can I contact support?",
    answer:
      "Yes. Our dedicated 7-day support team helps you with 100% free complete account setup, invoice customisation, data upload, and staff training via phone, WhatsApp, and live product demos.",
    iconBg: "bg-[#0f9d8a]",
    Icon: Headphones,
  },
  {
    question: "Do you offer a free trial?",
    answer:
      "Yes. You can start with a free trial to explore GST billing, AI purchase scanning, POS counter checkout, and smart payment collections before choosing a plan.",
    iconBg: "bg-[#f4a340]",
    Icon: FileText,
  },
];

export interface FooterColumn {
  title: string;
  iconBg: string;
  Icon: LucideIcon;
  links: Array<{ label: string; href: string }>;
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Software",
    iconBg: "bg-[#4338ca]",
    Icon: LayoutGrid,
    links: [
      { label: "Invoice Software", href: "/online-invoicing-software" },
      { label: "Accounting Software", href: "/accounting-software" },
      { label: "Inventory Management Software", href: "/inventory-management-software" },
      { label: "POS Billing Software", href: "/pos-billing-software" },
      { label: "e-Invoicing Software", href: "/gst-invoice-generator" },
      { label: "e-Way Bill Software", href: "/delivery-challan" },
      { label: "Billing Software for PC", href: "/free-billing-software" },
    ],
  },
  {
    title: "Business Solution",
    iconBg: "bg-[#0f9d8a]",
    Icon: Briefcase,
    links: [
      { label: "Retail", href: "/retail-billing-software" },
      { label: "Distribution", href: "/wholesale-billing-software" },
      { label: "Wholesale", href: "/wholesale-billing-software" },
      { label: "Restaurant", href: "/restaurant-billing-software" },
      { label: "Pharmacy", href: "/billing-software-for-small-business" },
      { label: "Dairy", href: "/billing-software-for-small-business" },
      { label: "Doctor", href: "/small-business-accounting-software" },
    ],
  },
  {
    title: "Popular Features",
    iconBg: "bg-[#f4a340]",
    Icon: Star,
    links: [
      { label: "GST Invoicing", href: "/gst-billing-software" },
      { label: "Invoice Customization", href: "/invoice-generator" },
      { label: "Barcode Scanning & Printing", href: "/pos-billing-software" },
      { label: "GST Reports", href: "/features" },
      { label: "Payment Reminders", href: "/payment-tracking-software" },
      { label: "Scan & Email Bills", href: "/expense-management-software" },
      { label: "Advanced Payment Collection", href: "/payment-tracking-software" },
    ],
  },
  {
    title: "Free Business Tools",
    iconBg: "bg-[#0f9d8a]",
    Icon: Gift,
    links: [
      { label: "Free Invoice Generator", href: "/invoice-generator" },
      { label: "Free GST Calculator", href: "/gst-calculator" },
      { label: "P&L Profit Calculator", href: "/profit-calculator" },
      { label: "Final Payable Calculator", href: "/profit-calculator" },
      { label: "Free Business Loan EMI Calculator", href: "/inventory-calculator" },
      { label: "Free GST Rate Finder", href: "/gst-calculator" },
    ],
  },
  {
    title: "Resources",
    iconBg: "bg-[#4338ca]",
    Icon: BookOpen,
    links: [
      { label: "GST Guide", href: "/blog/how-to-calculate-cgst-sgst-and-igst" },
      {
        label: "GST Invoice Format",
        href: "/blog/gst-invoice-format-and-mandatory-fields-india",
      },
      { label: "Quotation Format", href: "/quotation-software" },
      { label: "Cash flow format", href: "/blog/double-entry-accounting-and-rojmel-for-smes" },
      { label: "Bank Reconciliation", href: "/blog" },
      { label: "Accounting Tips", href: "/blog/category/accounting" },
      { label: "Product Updates", href: "/features" },
    ],
  },
];
