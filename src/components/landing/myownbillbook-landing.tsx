"use client";

import React, { useState, useCallback, useRef } from "react";
import dynamic from "next/dynamic";
import { useAuth } from "../../context/auth-context";
import { useHomeGsap } from "./home/motion/use-home-gsap";
import {
  HomeHeader,
  HeroTrustSection,
  CoreFeaturesSection,
  BusinessReachSection,
  SocialProofSection,
  SetupFaqSection,
  HomeFooter,
} from "./home";

const BookDemoModal = dynamic(
  () => import("./book-demo-modal").then((m) => m.BookDemoModal),
  { ssr: false }
);
const LoginPopupModal = dynamic(
  () => import("../auth/login-popup-modal").then((m) => m.LoginPopupModal),
  { ssr: false }
);

export function MyownbillbookLanding() {
  const { lang, setLang } = useAuth();
  const scopeRef = useRef<HTMLDivElement>(null);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginMode, setLoginMode] = useState<"login" | "signup">("login");

  useHomeGsap(scopeRef);

  const handleToggleLang = useCallback(() => {
    setLang(lang === "gu" ? "en" : "gu");
  }, [lang, setLang]);

  const handleOpenLogin = useCallback(() => {
    setLoginMode("login");
    setIsLoginModalOpen(true);
  }, []);

  const handleOpenSignup = useCallback(() => {
    setLoginMode("signup");
    setIsLoginModalOpen(true);
  }, []);

  const handleScrollToDownload = useCallback(() => {
    const el = document.getElementById("download-app");
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    } else {
      handleOpenSignup();
    }
  }, [handleOpenSignup]);

  return (
    <div
      ref={scopeRef}
      className="home-landing-scope min-h-screen bg-white text-[#171b35] selection:bg-[#4338ca]/15 selection:text-[#171b35] overflow-x-clip"
      style={{
        fontFamily:
          "var(--font-inter), -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <HomeHeader
        lang={lang}
        onToggleLang={handleToggleLang}
        onOpenLogin={handleOpenLogin}
        onOpenDemo={() => setIsDemoModalOpen(true)}
      />

      <main className="pb-10 sm:pb-14 xl:pb-20">
        <HeroTrustSection onScrollToDownload={handleScrollToDownload} />
        <CoreFeaturesSection onOpenSignup={handleOpenSignup} />
        <BusinessReachSection onScrollToDownload={handleScrollToDownload} />
        <SocialProofSection onOpenSignup={handleOpenSignup} />
        <SetupFaqSection onScrollToDownload={handleScrollToDownload} />
      </main>

      <HomeFooter
        onOpenSignup={handleOpenSignup}
        onScrollToDownload={handleScrollToDownload}
      />

      {isDemoModalOpen && (
        <BookDemoModal
          isOpen={isDemoModalOpen}
          onClose={() => setIsDemoModalOpen(false)}
          lang={lang}
        />
      )}

      {isLoginModalOpen && (
        <LoginPopupModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          initialMode={loginMode}
          lang={lang}
        />
      )}
    </div>
  );
}
