"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  X,
  Mail,
  Phone,
  Eye,
  EyeOff,
  Check,
  Star,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { apiClient } from "@/lib/api-client";

export interface LoginPopupModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: "login" | "signup";
  lang?: "en" | "gu";
}

const FEATURES = [
  "Experience full-fledged GST invoicing with estimates, POs & receipts",
  "Get offline & cloud sync support to work seamlessly anywhere",
  "Multiple payment gateways, UPI QR & custom payment methods",
  "Live customer support in English & Gujarati",
  "Manage inventory, parties & stock efficiently",
  "Automate billing workflows, get analytics & GSTR reports",
];

const FOOTER_HIGHLIGHTS = [
  "We Make Invoicing a Childsplay!",
  "No Complex Features, No Longer Processes",
  "Save Time, Boost Productivity",
];

export function LoginPopupModal({
  isOpen,
  onClose,
  initialMode = "login",
  lang = "en",
}: LoginPopupModalProps) {
  const router = useRouter();
  const { login } = useAuth();

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [identifier, setIdentifier] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const submittingRef = React.useRef(false);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
    setInfoMsg(null);
  }, [initialMode, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    if (mode === "signup") {
      const params = new URLSearchParams({ mode: "signup" });
      if (identifier.trim()) params.set("email", identifier.trim());
      if (phone.trim()) params.set("phone", phone.trim());
      onClose();
      router.push(`/login?${params.toString()}`);
      return;
    }

    if (!identifier.trim() || !password) {
      setError("Please enter your email/phone and password.");
      return;
    }

    if (submittingRef.current || isLoading) return;
    submittingRef.current = true;
    setIsLoading(true);
    try {
      const res: any = await apiClient.post("/auth/login?responseMode=compact", {
        identifier: identifier.trim(),
        password,
      });

      if (res?.accessToken) {
        setPassword("");
        await login({
          accessToken: res.accessToken,
          refreshToken: res.refreshToken,
          user: res.user,
          defaultContext: res.defaultContext,
          sseTicket: res.sseTicket,
        });
        onClose();
        router.push("/dashboard");
      } else {
        setError("Invalid response from authentication server.");
      }
    } catch (err: any) {
      setError(
        lang === "gu" && err?.messageGujarati
          ? err.messageGujarati
          : err?.message || "Login failed. Please check your credentials."
      );
    } finally {
      submittingRef.current = false;
      setIsLoading(false);
    }
  };

  const handleSocialClick = (provider: string) => {
    setError(null);
    setInfoMsg(`${provider} sign-in is coming soon. Please use email & password.`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-popup-title"
    >
      <div
        className="relative w-full max-w-[940px] rounded-2xl shadow-[0_24px_70px_-12px_rgba(15,23,42,0.38)] overflow-hidden border border-white/60 my-auto"
        style={{
          background:
            "linear-gradient(135deg, #EEF2FF 0%, #F8FAFC 42%, #EAF2FF 78%, #DCE8FF 100%)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white/80 transition-colors cursor-pointer"
          aria-label="Close login popup"
        >
          <X className="w-4 h-4 stroke-[2.2]" />
        </button>

        {/* Main Two-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 p-5 sm:p-8 lg:px-10 lg:pt-9 lg:pb-6 items-center">
          {/* Left Column: Value Props + Testimonial */}
          <div className="hidden lg:flex lg:col-span-6 flex-col justify-between space-y-6 pr-2">
            <div>
              <h2
                id="login-popup-title"
                className="text-[26px] xl:text-[28px] font-bold text-[#172033] tracking-tight leading-snug"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                Design Invoices in{" "}
                <span className="relative inline-block">
                  60 Seconds
                  <svg
                    viewBox="0 0 180 12"
                    fill="none"
                    className="absolute -bottom-1.5 left-0 w-full h-3 text-[#1A73E8]"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M2 8.5C46 2.5 130 1.5 178 7.5"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>

              <ul className="mt-6 space-y-3.5">
                {FEATURES.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 w-4 h-4 rounded-full bg-[#1A73E8] text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                    <span className="text-[13px] font-medium text-[#334155] leading-snug">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Testimonial Card */}
            <div className="rounded-xl bg-white/80 backdrop-blur-xs border border-slate-200/80 p-4 shadow-xs">
              <p className="text-[12px] text-[#334155] leading-relaxed">
                For my business, one of the headaches was managing both stocks and
                expenses. Luckily, I switched to MyOwnBillBook and found the hassles of
                GST billing &amp; stock management fading away. Thanks to this amazing
                invoicing app.
              </p>
              <div className="mt-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    IN
                  </div>
                  <span className="text-xs font-semibold text-[#172033]">
                    Ilamporai Nath
                  </span>
                </div>
                <div className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Elevated Auth Card */}
          <div className="lg:col-span-6 w-full max-w-[400px] mx-auto">
            <div className="bg-white rounded-2xl shadow-[0_12px_40px_-8px_rgba(15,23,42,0.12)] border border-slate-100 p-6 sm:p-7">
              {/* Brand Logo */}
              <div className="flex flex-col items-center text-center">
                <Image
                  src="/logo-full.png"
                  alt="MyOwnBillBook"
                  width={164}
                  height={38}
                  className="h-9 w-auto object-contain"
                />
                <h3
                  className="mt-3 text-base font-bold text-[#172033]"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {mode === "login"
                    ? "Welcome Back !"
                    : "Try MyOwnBillBook Today!"}
                </h3>
              </div>

              {/* Error / Info Alerts */}
              {error && (
                <div className="mt-4 p-2.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
              {infoMsg && (
                <div className="mt-4 p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-700 text-center">
                  {infoMsg}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {/* Email / Identifier Input with Notched Label */}
                <div className="relative">
                  <label
                    htmlFor="popup-identifier"
                    className="absolute -top-2 left-3 bg-white px-1 text-[11px] font-medium text-slate-500 z-10"
                  >
                    {mode === "login" ? "Email or Phone*" : "Email*"}
                  </label>
                  <input
                    id="popup-identifier"
                    type={mode === "signup" ? "email" : "text"}
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={
                      mode === "login"
                        ? "you@business.com or 9876543210"
                        : "you@business.com"
                    }
                    className="w-full h-11 pl-3.5 pr-10 rounded-lg border border-slate-300 text-sm text-[#172033] placeholder:text-slate-400 focus:outline-none focus:border-[#1A73E8] focus:ring-2 focus:ring-[#1A73E8]/15 transition-all"
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {/* Phone Number Input (Signup Mode) */}
                {mode === "signup" && (
                  <div className="relative">
                    <label
                      htmlFor="popup-phone"
                      className="absolute -top-2 left-3 bg-white px-1 text-[11px] font-medium text-slate-500 z-10"
                    >
                      Phone number
                    </label>
                    <div className="flex items-center w-full h-11 rounded-lg border border-slate-300 focus-within:border-[#1A73E8] focus-within:ring-2 focus-within:ring-[#1A73E8]/15 transition-all overflow-hidden">
                      <div className="flex items-center gap-1.5 pl-3 pr-2.5 border-r border-slate-200 text-xs font-medium text-slate-700 shrink-0 select-none">
                        <span aria-hidden="true">🇮🇳</span>
                        <span>+91</span>
                      </div>
                      <input
                        id="popup-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9876543210"
                        className="w-full h-full px-3 text-sm text-[#172033] placeholder:text-slate-400 focus:outline-none"
                      />
                      <Phone className="w-4 h-4 text-slate-400 mr-3.5 shrink-0 pointer-events-none" />
                    </div>
                  </div>
                )}

                {/* Password Input with Notched Label */}
                <div className="relative">
                  <label
                    htmlFor="popup-password"
                    className="absolute -top-2 left-3 bg-white px-1 text-[11px] font-medium text-slate-500 z-10"
                  >
                    Password*
                  </label>
                  <input
                    id="popup-password"
                    type={showPassword ? "text" : "password"}
                    required={mode === "login"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 pl-3.5 pr-10 rounded-lg border border-slate-300 text-sm text-[#172033] placeholder:text-slate-400 focus:outline-none focus:border-[#1A73E8] focus:ring-2 focus:ring-[#1A73E8]/15 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Forgot password link in login mode */}
                {mode === "login" && (
                  <div className="flex justify-end -mt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        router.push("/login?mode=forgot");
                      }}
                      className="text-[11px] font-medium text-[#1A73E8] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                {/* Primary Submit CTA */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 rounded-lg bg-[#0B74FF] hover:bg-[#0560DB] disabled:opacity-60 text-white text-xs sm:text-[13px] font-bold tracking-wider uppercase shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Please wait...</span>
                    </>
                  ) : mode === "login" ? (
                    "LOG IN"
                  ) : (
                    "START 7 DAYS FREE TRIAL"
                  )}
                </button>

                {mode === "signup" && (
                  <p className="text-center text-[11px] font-medium text-slate-600 -mt-1.5">
                    No Credit Card Required
                  </p>
                )}
              </form>

              {/* Divider */}
              <div className="mt-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-[11px] font-medium text-slate-400">
                  Or continue with
                </span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              {/* Social Login Circular Icons */}
              <div className="mt-4 flex items-center justify-center gap-3">
                {/* Microsoft */}
                <button
                  type="button"
                  onClick={() => handleSocialClick("Microsoft")}
                  aria-label="Continue with Microsoft"
                  className="w-9 h-9 rounded-full bg-[#2F2F2F] hover:opacity-90 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 21 21">
                    <rect x="1" y="1" width="9" height="9" fill="#F25022" />
                    <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
                    <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
                    <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
                  </svg>
                </button>

                {/* Apple */}
                <button
                  type="button"
                  onClick={() => handleSocialClick("Apple")}
                  aria-label="Continue with Apple"
                  className="w-9 h-9 rounded-full bg-black hover:opacity-90 text-white flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                  </svg>
                </button>

                {/* Google */}
                <button
                  type="button"
                  onClick={() => handleSocialClick("Google")}
                  aria-label="Continue with Google"
                  className="w-9 h-9 rounded-full bg-black hover:opacity-90 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#EA4335"
                      d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.77 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.91 6.16-4.91z"
                    />
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.52-1.14 2.81-2.4 3.68l3.87 3c2.26-2.09 3.55-5.17 3.55-8.92z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.87-3c-.98.66-2.23 1.06-3.41 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                  </svg>
                </button>

                {/* Facebook */}
                <button
                  type="button"
                  onClick={() => handleSocialClick("Facebook")}
                  aria-label="Continue with Facebook"
                  className="w-9 h-9 rounded-full bg-[#1877F2] hover:opacity-90 text-white flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5H16.8V5c-.3 0-1.4-.1-2.6-.1-2.6 0-4.3 1.6-4.3 4.5V11H7.2v3H9.9v8h3.6z" />
                  </svg>
                </button>

                {/* LinkedIn */}
                <button
                  type="button"
                  onClick={() => handleSocialClick("LinkedIn")}
                  aria-label="Continue with LinkedIn"
                  className="w-9 h-9 rounded-full bg-[#0A66C2] hover:opacity-90 text-white flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                >
                  <span className="text-xs font-extrabold leading-none">in</span>
                </button>
              </div>

              {/* Switch Mode Footer */}
              <p className="mt-5 text-center text-xs text-slate-600">
                {mode === "login" ? (
                  <>
                    Don&apos;t have an account?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode("signup");
                        setError(null);
                        setInfoMsg(null);
                      }}
                      className="font-semibold text-[#1A73E8] hover:underline cursor-pointer"
                    >
                      Sign Up
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode("login");
                        setError(null);
                        setInfoMsg(null);
                      }}
                      className="font-semibold text-[#1A73E8] hover:underline cursor-pointer"
                    >
                      Log In
                    </button>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Value Proposition Strip */}
        <div className="px-6 py-3.5 border-t border-slate-200/70 bg-white/45 flex flex-wrap items-center justify-center gap-y-1.5 gap-x-5 text-[11px] sm:text-xs font-medium text-[#334155]">
          {FOOTER_HIGHLIGHTS.map((text, index) => (
            <React.Fragment key={text}>
              {index > 0 && (
                <span className="hidden sm:inline-block h-3.5 w-px bg-slate-300" />
              )}
              <span>{text}</span>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
