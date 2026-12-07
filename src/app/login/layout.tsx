import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login & Sign Up",
  description: "Sign in or create your MyOwn BillBook business account.",
  alternates: {
    canonical: "https://www.myownbillbook.com/login",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
