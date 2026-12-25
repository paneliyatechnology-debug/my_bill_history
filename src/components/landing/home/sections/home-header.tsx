"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { HOME_CONTAINER, SOLUTION_LINKS } from "../data/home-content";

export interface HomeHeaderProps {
  lang?: "en" | "gu";
  activeNav?: "home" | "solution" | "pricing" | "about" | "desktop";
  onToggleLang?: () => void;
  onOpenLogin?: () => void;
  onOpenDemo?: () => void;
}

/** Fixed responsive top navigation bar for the public home and solution landing pages. */
export function HomeHeader({
  lang = "en",
  activeNav = "home",
  onToggleLang,
  onOpenLogin,
  onOpenDemo,
}: HomeHeaderProps) {
  const [solutionOpen, setSolutionOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const solutionRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (solutionRef.current && !solutionRef.current.contains(e.target as Node)) {
        setSolutionOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const sectionHref = (id: string) => (activeNav === "home" ? `#${id}` : `/#${id}`);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id);
    if (el) {
      e.preventDefault();
      const top = el.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      setMobileMenuOpen(false);
    } else {
      setMobileMenuOpen(false);
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 h-[64px] sm:h-[72px] bg-white border-b border-[#e2e8e4] shadow-[0px_1px_1px_0px_#00000014]">
        <div
          className={`${HOME_CONTAINER} h-full flex items-center justify-between gap-3 xl:gap-4`}
        >
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center h-[36px] w-[154px] sm:h-[42px] sm:w-[180px] xl:h-[48px] xl:w-[206px] shrink-0"
            aria-label="MyOwnBillBook Home"
          >
            <img
              src="/images/home/brand/logo-purple-teal.webp"
              alt="MyOwnBillBook"
              className="w-full h-auto max-h-full object-contain object-left pointer-events-none"
            />
          </Link>

          {/* Desktop & Tablet-Landscape Navigation (1024px+) */}
          <div className="hidden lg:flex items-center gap-5 xl:gap-[32px] min-[1440px]:gap-[44px] min-w-0">
            <nav className="flex items-center gap-4 xl:gap-[28px] min-[1440px]:gap-[36px] text-[14px] xl:text-[16px] leading-[24px]">
              {activeNav === "home" ? (
                <a
                  href="#top"
                  onClick={(e) => scrollToSection(e, "top")}
                  className="font-semibold text-[#2563eb] whitespace-nowrap hover:opacity-90 transition-opacity"
                >
                  Home
                </a>
              ) : (
                <Link
                  href="/"
                  className="font-medium text-[#171b35] hover:text-[#2563eb] whitespace-nowrap transition-colors"
                >
                  Home
                </Link>
              )}

              {/* Solution Dropdown */}
              <div ref={solutionRef} className="relative">
                <button
                  type="button"
                  onClick={() => setSolutionOpen((prev) => !prev)}
                  className={`flex items-center gap-[5px] whitespace-nowrap transition-colors cursor-pointer ${
                    activeNav === "solution"
                      ? "font-semibold text-[#2563eb]"
                      : "font-medium text-[#171b35] hover:text-[#2563eb]"
                  }`}
                >
                  <span>Solution</span>
                  <span className="-rotate-90 flex items-center justify-center w-[14px] h-[14px]">
                    <img
                      src="/images/home/icons/chevron-solution.svg"
                      alt=""
                      width={14}
                      height={14}
                    />
                  </span>
                </button>

                {solutionOpen && (
                  <div className="absolute left-0 top-full mt-3 w-56 bg-white border border-[#e5e7ef] rounded-xl shadow-lg py-2 z-50">
                    {SOLUTION_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setSolutionOpen(false)}
                        className="block px-4 py-2 text-[14px] font-medium text-[#171b35] hover:bg-[#eff2fd] hover:text-[#2563eb] transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href="/pricing"
                className={`whitespace-nowrap transition-colors ${
                  activeNav === "pricing"
                    ? "font-semibold text-[#2563eb]"
                    : "font-medium text-[#171b35] hover:text-[#2563eb]"
                }`}
              >
                Pricing
              </Link>

              <Link
                href="/about-us"
                className={`whitespace-nowrap transition-colors ${
                  activeNav === "about"
                    ? "font-semibold text-[#2563eb]"
                    : "font-medium text-[#171b35] hover:text-[#2563eb]"
                }`}
              >
                About Us
              </Link>

              <Link
                href="/desktop"
                className={`whitespace-nowrap transition-colors ${
                  activeNav === "desktop"
                    ? "font-semibold text-[#2563eb]"
                    : "font-medium text-[#171b35] hover:text-[#2563eb]"
                }`}
              >
                Desktop
              </Link>

              <a
                href={sectionHref("download-app")}
                onClick={(e) => scrollToSection(e, "download-app")}
                className="font-medium text-[#171b35] hover:text-[#2563eb] whitespace-nowrap transition-colors"
              >
                Mobile App
              </a>
            </nav>

            <div className="flex items-center gap-4 xl:gap-[24px] min-[1440px]:gap-[32px] shrink-0">
              {/* Language Dropdown */}
              <div ref={langRef} className="relative">
                <button
                  type="button"
                  onClick={() => setLangOpen((prev) => !prev)}
                  className="flex items-center gap-[5px] font-medium text-[14px] xl:text-[16px] leading-[24px] text-[#171b35] hover:text-[#2563eb] transition-colors cursor-pointer"
                >
                  <span>{lang === "gu" ? "GU" : "EN"}</span>
                  <span className="-rotate-90 flex items-center justify-center w-[14px] h-[14px]">
                    <img
                      src="/images/home/icons/chevron-lang.svg"
                      alt=""
                      width={14}
                      height={14}
                    />
                  </span>
                </button>

                {langOpen && (
                  <div className="absolute right-0 top-full mt-3 w-36 bg-white border border-[#e5e7ef] rounded-xl shadow-lg py-1.5 z-50">
                    <button
                      type="button"
                      onClick={() => {
                        if (lang !== "en" && onToggleLang) onToggleLang();
                        setLangOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-[14px] font-medium hover:bg-[#eff2fd] cursor-pointer ${
                        lang === "en" ? "text-[#2563eb] font-semibold" : "text-[#171b35]"
                      }`}
                    >
                      English (EN)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (lang !== "gu" && onToggleLang) onToggleLang();
                        setLangOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-[14px] font-medium hover:bg-[#eff2fd] cursor-pointer ${
                        lang === "gu" ? "text-[#2563eb] font-semibold" : "text-[#171b35]"
                      }`}
                    >
                      ગુજરાતી (GU)
                    </button>
                  </div>
                )}
              </div>

              {/* Login Button */}
              {onOpenLogin ? (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="w-[96px] xl:w-[116px] h-[38px] xl:h-[40px] rounded-[8px] bg-[#2563eb] hover:bg-[#1d4ed8] text-[14px] xl:text-[16px] font-semibold leading-[24px] text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  Login
                </button>
              ) : (
                <Link
                  href="/login"
                  className="w-[96px] xl:w-[116px] h-[38px] xl:h-[40px] rounded-[8px] bg-[#2563eb] hover:bg-[#1d4ed8] text-[14px] xl:text-[16px] font-semibold leading-[24px] text-white flex items-center justify-center transition-colors"
                >
                  Login
                </Link>
              )}
            </div>
          </div>

          {/* Mobile & Tablet Portrait Hamburger (< 1024px) */}
          <div className="flex items-center gap-2.5 lg:hidden">
            {onOpenLogin ? (
              <button
                type="button"
                onClick={onOpenLogin}
                className="h-[36px] px-4 rounded-[8px] bg-[#2563eb] hover:bg-[#1d4ed8] text-[14px] font-semibold text-white transition-colors cursor-pointer"
              >
                Login
              </button>
            ) : (
              <Link
                href="/login"
                className="h-[36px] px-4 rounded-[8px] bg-[#2563eb] hover:bg-[#1d4ed8] text-[14px] font-semibold text-white flex items-center transition-colors"
              >
                Login
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2 rounded-[8px] border border-[#e5e7ef] text-[#171b35] bg-white cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet / Landscape Scrollable Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-[#e2e8e4] px-4 sm:px-6 md:px-10 py-4 shadow-lg space-y-3 max-h-[calc(100dvh-64px)] sm:max-h-[calc(100dvh-72px)] overflow-y-auto">
            <nav className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[15px]">
              {activeNav === "home" ? (
                <a
                  href="#top"
                  onClick={(e) => scrollToSection(e, "top")}
                  className="px-3 py-2 rounded-lg font-semibold text-[#2563eb] bg-[#eff6ff]"
                >
                  Home
                </a>
              ) : (
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg font-medium text-[#171b35] hover:bg-[#f8f9fd]"
                >
                  Home
                </Link>
              )}
              <Link
                href="/gst-billing-software"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-lg ${
                  activeNav === "solution"
                    ? "font-semibold text-[#2563eb] bg-[#eff6ff]"
                    : "font-medium text-[#171b35] hover:bg-[#f8f9fd]"
                }`}
              >
                Solution — GST Billing
              </Link>
              <Link
                href="/pricing"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-lg hover:bg-[#f8f9fd] ${
                  activeNav === "pricing"
                    ? "font-semibold text-[#2563eb]"
                    : "font-medium text-[#171b35]"
                }`}
              >
                Pricing
              </Link>
              <Link
                href="/about-us"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-lg hover:bg-[#f8f9fd] ${
                  activeNav === "about"
                    ? "font-semibold text-[#2563eb]"
                    : "font-medium text-[#171b35]"
                }`}
              >
                About Us
              </Link>
              <Link
                href="/desktop"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-lg hover:bg-[#f8f9fd] ${
                  activeNav === "desktop"
                    ? "font-semibold text-[#2563eb]"
                    : "font-medium text-[#171b35]"
                }`}
              >
                Desktop
              </Link>
              <a
                href={sectionHref("download-app")}
                onClick={(e) => scrollToSection(e, "download-app")}
                className="px-3 py-2 rounded-lg font-medium text-[#171b35] hover:bg-[#f8f9fd]"
              >
                Mobile App
              </a>
            </nav>

            <div className="pt-2 border-t border-[#e5e7ef] flex flex-wrap items-center justify-between gap-3">
              {onToggleLang && (
                <button
                  type="button"
                  onClick={onToggleLang}
                  className="px-3 py-2 rounded-lg border border-[#e5e7ef] text-[13px] font-semibold text-[#171b35]"
                >
                  Language: {lang === "gu" ? "GU" : "EN"}
                </button>
              )}
              {onOpenDemo && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenDemo();
                  }}
                  className="px-4 py-2 rounded-lg bg-[#0f9d8a]/10 text-[#2563eb] text-[13px] font-semibold"
                >
                  Book Free Demo
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Fixed Header Spacer */}
      <div className="h-[64px] sm:h-[72px] w-full" aria-hidden="true" />
    </>
  );
}
