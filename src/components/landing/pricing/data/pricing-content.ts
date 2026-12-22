export interface PricingFeatureText {
  prefix?: string;
  bold?: string;
  suffix?: string;
  text?: string;
}

export interface PricingPlanCard {
  id: string;
  name: string;
  price: string;
  period: string;
  badge?: string;
  highlight?: boolean;
  planTerm: string;
  annualPrice: string;
  annualLabel: string;
  cta: string;
  coreFeatures: (string | PricingFeatureText)[];
  includes: (string | PricingFeatureText)[];
}
