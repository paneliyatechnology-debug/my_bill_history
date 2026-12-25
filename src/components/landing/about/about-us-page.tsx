"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import { useAuth } from "../../../context/auth-context";
import { HomeHeader, HomeFooter } from "../home";
import { HOME_CONTAINER } from "../home/data/home-content";
import { useHomeGsap } from "../home/motion/use-home-gsap";
import { ImpactSection } from "./sections/impact-section";
import { TeamSection } from "./sections/team-section";

const BookDemoModal = dynamic(
  () => import("../book-demo-modal").then((m) => m.BookDemoModal),
  { ssr: false }
);

const LoginPopupModal = dynamic(
  () => import("../../auth/login-popup-modal").then((m) => m.LoginPopupModal),
  { ssr: false }
);

interface StoryMilestone {
  year: string;
  title: string;
  description: string;
  callout?: string;
  image: string;
  imageAlt: string;
  imageLeft: boolean;
}

const STORY_MILESTONES: StoryMilestone[] = [
  {
    year: "2022",
    title: "Running a business is hard enough.",
    description:
      "For millions of Indian MSME's, keeping track of sales, purchases, inventory, payments, GST and accounts made it even harder.",
    image: "/images/about/story-2022.webp",
    imageAlt:
      "Business owner managing invoices, reports, inventory, payments, customers, and GST",
    imageLeft: true,
  },
  {
    year: "2023",
    title: "The idea behind MyOwnBillBook came from seeing this problem up close.",
    description:
      "Businesses were growing, but their way of managing hadn't changed much. Bills were still being written by hands. Accounts lived in notebooks. And important business decisions were often made without clear numbers.",
    callout: "We believed technology could change that.",
    image: "/images/about/story-2023.webp",
    imageAlt: "Entrepreneur envisioning a simpler digital billing solution",
    imageLeft: false,
  },
  {
    year: "2024",
    title: "In 2016, we started MyOwnBillBook with one simple idea.",
    description:
      "We built a tool that felt familiar, less complex and should also work without the constant internet access, which enabled the business owners to manage the things that mattered most for running a business – billing, inventory, payments and accounts and more.",
    callout:
      "Business software shouldn't make business more complicated. It should make it simpler.",
    image: "/images/about/story-2024.webp",
    imageAlt: "Small business owner using MyOwnBillBook on a laptop",
    imageLeft: true,
  },
  {
    year: "2025",
    title: "From a simple billing solution to a broader business ecosystem.",
    description:
      "What started as a simple billing and accounting solution has grown into a broader business technology ecosystem empowering India's 30% GDP contributors.",
    image: "/images/about/story-2025.webp",
    imageAlt: "Growing MSME business ecosystem powered by MyOwnBillBook",
    imageLeft: false,
  },
];

/** About Us page (/about-us) showcasing MyOwnBillBook's mission and story timeline. */
export function AboutUsPage() {
  const { lang, setLang } = useAuth();
  const scopeRef = useRef<HTMLDivElement>(null);
  const storySectionRef = useRef<HTMLElement>(null);
  const timelineWrapRef = useRef<HTMLDivElement>(null);
  const timelineLineRef = useRef<HTMLDivElement>(null);
  const timelineOrbRef = useRef<HTMLDivElement>(null);
  const timelinePulseRef = useRef<HTMLDivElement>(null);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginMode, setLoginMode] = useState<"login" | "signup">("login");

  useHomeGsap(scopeRef);

  useEffect(() => {
    const storyEl = storySectionRef.current;
    const timelineWrap = timelineWrapRef.current;
    if (!storyEl || !timelineWrap || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let revertFn: (() => void) | undefined;

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);

      if (cancelled || !storySectionRef.current) return;
      gsap.registerPlugin(ScrollTrigger);

      const ctx = gsap.context(() => {
        // 1. Section Header reveal
        const headerEls = gsap.utils.toArray<HTMLElement>(
          "[data-story-header]",
          storyEl
        );
        if (headerEls.length > 0) {
          gsap.from(headerEls, {
            y: 22,
            opacity: 0,
            duration: 0.55,
            stagger: 0.1,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: storyEl,
              start: "top 85%",
              once: true,
            },
          });
        }

        // 2. Scroll-linked center timeline line draw + traveling glowing orb
        if (timelineLineRef.current) {
          gsap.fromTo(
            timelineLineRef.current,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              transformOrigin: "top center",
              scrollTrigger: {
                trigger: timelineWrap,
                start: "top 72%",
                end: "bottom 68%",
                scrub: 0.5,
              },
            }
          );
        }

        if (timelineOrbRef.current) {
          gsap.fromTo(
            timelineOrbRef.current,
            { top: "12px", opacity: 0.4, scale: 0.8 },
            {
              top: "calc(100% - 12px)",
              opacity: 1,
              scale: 1.15,
              ease: "none",
              scrollTrigger: {
                trigger: timelineWrap,
                start: "top 72%",
                end: "bottom 68%",
                scrub: 0.5,
              },
            }
          );
        }

        // Continuous glowing light streak gliding down the line
        if (timelinePulseRef.current) {
          gsap.fromTo(
            timelinePulseRef.current,
            { yPercent: -100, opacity: 0 },
            {
              yPercent: 900,
              opacity: 1,
              duration: 2.6,
              repeat: -1,
              ease: "power1.inOut",
            }
          );
        }

        // 3. Per-milestone directional choreography + dot radar pulse + branch line + parallax float
        const rows = gsap.utils.toArray<HTMLElement>(
          "[data-story-row]",
          timelineWrap
        );
        rows.forEach((row) => {
          const dot = row.querySelector<HTMLElement>("[data-story-dot]");
          const dotRing = row.querySelector<HTMLElement>("[data-story-dot-ring]");
          const branch = row.querySelector<HTMLElement>("[data-story-branch]");
          const textItems = row.querySelectorAll<HTMLElement>(
            "[data-story-text-item]"
          );
          const callout = row.querySelector<HTMLElement>("[data-story-callout]");
          const imageWrap = row.querySelector<HTMLElement>("[data-story-image]");
          const imageFloat = row.querySelector<HTMLElement>(
            "[data-story-image-float]"
          );
          const imageLeft = row.dataset.imageLeft === "true";

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: row,
              start: "top 84%",
              toggleActions: "play none none reverse",
            },
          });

          if (dot) {
            tl.from(
              dot,
              {
                scale: 0,
                opacity: 0,
                duration: 0.5,
                ease: "back.out(2.8)",
                clearProps: "transform,opacity",
              },
              0
            );
          }

          if (dotRing) {
            tl.fromTo(
              dotRing,
              { scale: 0.8, opacity: 0.75 },
              {
                scale: 2.5,
                opacity: 0,
                duration: 1.6,
                repeat: -1,
                ease: "power2.out",
              },
              0.15
            );
          }

          if (branch) {
            tl.fromTo(
              branch,
              { scaleX: 0, opacity: 0 },
              {
                scaleX: 1,
                opacity: 1,
                duration: 0.45,
                ease: "power2.out",
                clearProps: "transform,opacity",
              },
              0.12
            );
          }

          if (textItems.length > 0) {
            tl.from(
              textItems,
              {
                x: imageLeft ? 34 : -34,
                y: 18,
                opacity: 0,
                filter: "blur(4px)",
                duration: 0.6,
                stagger: 0.09,
                ease: "power3.out",
                clearProps: "transform,opacity,filter",
              },
              0.1
            );
          }

          if (callout) {
            tl.from(
              callout,
              {
                x: imageLeft ? 24 : -24,
                scale: 0.96,
                opacity: 0,
                duration: 0.55,
                ease: "back.out(1.6)",
                clearProps: "transform,opacity",
              },
              0.32
            );
          }

          if (imageWrap) {
            tl.from(
              imageWrap,
              {
                x: imageLeft ? -48 : 48,
                y: 24,
                scale: 0.88,
                rotation: imageLeft ? -2.5 : 2.5,
                opacity: 0,
                duration: 0.75,
                ease: "back.out(1.4)",
                clearProps: "transform,opacity",
              },
              0.14
            );

            // Subtle scroll parallax on each illustration
            gsap.fromTo(
              imageWrap,
              { y: 18 },
              {
                y: -18,
                ease: "none",
                scrollTrigger: {
                  trigger: row,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.8,
                },
              }
            );
          }

          if (imageFloat) {
            gsap.to(imageFloat, {
              y: -9,
              rotation: imageLeft ? 0.8 : -0.8,
              duration: 2.8,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
              delay: 0.35,
            });
          }
        });
      }, storyEl);

      // Ensure ScrollTrigger recalculates positions after layout & images settle
      const refreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 150);

      revertFn = () => {
        window.clearTimeout(refreshTimer);
        ctx.revert();
      };
    })();

    return () => {
      cancelled = true;
      revertFn?.();
    };
  }, []);

  const handleToggleLang = useCallback(() => {
    setLang(lang === "en" ? "gu" : "en");
  }, [lang, setLang]);

  const handleOpenLogin = useCallback(() => {
    setLoginMode("login");
    setIsLoginModalOpen(true);
  }, []);

  const handleOpenSignup = useCallback(() => {
    setLoginMode("signup");
    setIsLoginModalOpen(true);
  }, []);

  const handleScrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div
      ref={scopeRef}
      className="min-h-screen bg-white text-[#171b35] font-sans overflow-x-clip"
    >
      <HomeHeader
        lang={lang}
        activeNav="about"
        onToggleLang={handleToggleLang}
        onOpenLogin={handleOpenLogin}
        onOpenDemo={() => setIsDemoModalOpen(true)}
      />

      <main className="pt-[64px] sm:pt-[72px]">
        {/* 1. HERO SECTION */}
        <section className="relative overflow-hidden bg-[#f8faff]">
          <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
            <img
              src="/images/about/hero-wave-bg.webp"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-center"
            />
          </div>

          <div
            className={`${HOME_CONTAINER} relative z-10 py-10 sm:py-12 lg:py-14 xl:py-0 xl:h-[600px] flex items-center`}
          >
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-8 xl:gap-10">
              {/* Left Copy */}
              <div className="lg:col-span-6 text-left">
                <div
                  data-gsap="hero-stagger"
                  className="inline-flex items-center px-[16px] py-[6px] rounded-[24px] bg-[#0f9d8a]/10 text-[#2563eb] text-[13px] sm:text-[14px] leading-[20px] font-semibold"
                >
                  Trusted by 1.5Cr+ Indian Businesses
                </div>

                <h1
                  data-gsap="hero-stagger"
                  className="mt-4 sm:mt-[20px] text-[32px] leading-[40px] sm:text-[42px] sm:leading-[50px] xl:text-[48px] xl:leading-[56px] font-bold tracking-[-0.02em] text-[#171b35]"
                >
                  Built for <span className="text-[#2563eb]">Business.</span>
                  <br />
                  Built for <span className="text-[#2563eb]">Bharat.</span>
                </h1>

                <p
                  data-gsap="hero-stagger"
                  className="mt-4 sm:mt-[18px] text-[15px] leading-[24px] sm:text-[16px] sm:leading-[26px] xl:text-[17px] xl:leading-[27px] font-normal text-[#475467] max-w-[560px]"
                >
                  MyOwnBillBook simplifies business for millions of Indian MSMEs
                  through easy-to-use digital solutions for GST billing,
                  accounting, inventory, and payments, which save time, and let
                  them focus on growing their businesses efficiently.
                </p>
              </div>

              {/* Right Showcase Bento Graphic */}
              <div
                data-gsap="float-slow"
                className="lg:col-span-6 flex justify-center lg:justify-end"
              >
                <img
                  src="/images/about/hero-showcase.webp"
                  alt="Grow your business smarter with MyOwnBillBook analytics, inventory, support, and security"
                  className="w-full max-w-[640px] h-auto object-contain drop-shadow-[0_12px_32px_rgba(37,99,235,0.10)]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. OUR STORY TIMELINE SECTION */}
        <section
          ref={storySectionRef}
          className="py-12 sm:py-16 lg:py-20 xl:py-[96px] bg-white"
        >
          <div className={HOME_CONTAINER}>
            <div className="text-center max-w-[680px] mx-auto">
              <div
                data-story-header
                className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#e6f6f4] text-[#2563eb] text-[13px] sm:text-[14px] leading-[20px] font-semibold"
              >
                Our Story
              </div>

              <h2
                data-story-header
                className="mt-3 sm:mt-4 text-[26px] leading-[34px] sm:text-[34px] sm:leading-[42px] xl:text-[40px] xl:leading-[48px] font-bold text-[#171b35]"
              >
                It Started With an Observation
              </h2>
            </div>

            {/* Timeline */}
            <div
              ref={timelineWrapRef}
              className="relative mt-10 sm:mt-14 xl:mt-[72px]"
            >
              {/* Static subtle dashed track line on desktop */}
              <div
                aria-hidden="true"
                className="hidden lg:block absolute left-1/2 top-3 bottom-3 -translate-x-1/2 border-l-2 border-dashed border-[#2563eb]/20"
              />
              {/* Scroll-drawn glowing active progress line on desktop */}
              <div
                ref={timelineLineRef}
                aria-hidden="true"
                className="hidden lg:block absolute left-1/2 top-3 bottom-3 w-[3px] -translate-x-1/2 bg-gradient-to-b from-[#2563eb] via-[#38bdf8] to-[#2563eb] rounded-full origin-top shadow-[0_0_12px_rgba(37,99,235,0.45)] overflow-hidden"
              >
                <div
                  ref={timelinePulseRef}
                  className="w-full h-24 bg-gradient-to-b from-transparent via-white/90 to-transparent"
                />
              </div>
              {/* Traveling glowing orb at the tip of the progress line */}
              <div
                ref={timelineOrbRef}
                aria-hidden="true"
                className="hidden lg:flex items-center justify-center absolute left-1/2 top-3 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
              >
                <span className="w-5 h-5 rounded-full bg-[#38bdf8]/35 animate-ping absolute" />
                <span className="w-3 h-3 rounded-full bg-[#38bdf8] ring-2 ring-white shadow-[0_0_14px_rgba(56,189,248,0.95)]" />
              </div>

              <div className="space-y-12 sm:space-y-16 lg:space-y-20 xl:space-y-[88px]">
                {STORY_MILESTONES.map((item) => {
                  const textBlock = (
                    <div className="w-full max-w-[500px]">
                      <div
                        data-story-text-item
                        className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#2563eb]/10 text-[16px] sm:text-[17px] leading-[22px] font-bold text-[#2563eb]"
                      >
                        <span className="w-2 h-2 rounded-full bg-[#2563eb] animate-pulse" />
                        <span>{item.year}</span>
                      </div>

                      <h3
                        data-story-text-item
                        className="mt-3 text-[21px] leading-[29px] sm:text-[24px] sm:leading-[33px] xl:text-[26px] xl:leading-[35px] font-bold text-[#171b35]"
                      >
                        {item.title}
                      </h3>

                      <p
                        data-story-text-item
                        className="mt-3 text-[14.5px] leading-[23px] sm:text-[15.5px] sm:leading-[25px] text-[#667085]"
                      >
                        {item.description}
                      </p>

                      {item.callout && (
                        <div
                          data-story-callout
                          className="mt-5 rounded-[10px] bg-gradient-to-r from-[#eaf1ff] to-[#f4f8ff] border border-[#2563eb]/15 border-l-4 border-l-[#2563eb] px-4 py-3 sm:px-5 sm:py-3.5 text-[14px] sm:text-[15px] leading-[22px] font-semibold text-[#2563eb] shadow-[0_4px_14px_rgba(37,99,235,0.06)]"
                        >
                          {item.callout}
                        </div>
                      )}
                    </div>
                  );

                  const imageBlock = (
                    <div
                      data-story-image
                      className="w-full flex justify-center"
                    >
                      <div
                        data-story-image-float
                        className="w-full max-w-[440px] lg:max-w-[480px] transition-transform duration-300 hover:scale-[1.04]"
                      >
                        <img
                          src={item.image}
                          alt={item.imageAlt}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-auto object-contain drop-shadow-[0_12px_30px_rgba(37,99,235,0.08)]"
                        />
                      </div>
                    </div>
                  );

                  return (
                    <div
                      key={item.year}
                      data-story-row
                      data-image-left={item.imageLeft ? "true" : "false"}
                      className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-14 xl:gap-16"
                    >
                      {/* Center timeline dot + radar pulse + horizontal connector branch on desktop */}
                      <div
                        aria-hidden="true"
                        className="hidden lg:flex items-center justify-center absolute left-1/2 top-4 -translate-x-1/2 z-10"
                      >
                        <span
                          data-story-dot-ring
                          className="absolute w-[18px] h-[18px] rounded-full bg-[#2563eb]/45 pointer-events-none"
                        />
                        <span
                          data-story-dot
                          className="w-[15px] h-[15px] rounded-full bg-[#2563eb] ring-4 ring-white shadow-[0_0_0_2px_rgba(37,99,235,0.25)]"
                        />
                        <span
                          data-story-branch
                          className={`absolute top-1/2 -translate-y-1/2 h-[2px] w-7 bg-gradient-to-r from-[#2563eb]/60 to-transparent ${
                            item.imageLeft
                              ? "left-full origin-left"
                              : "right-full origin-right rotate-180"
                          }`}
                        />
                      </div>

                      {item.imageLeft ? (
                        <>
                          <div className="lg:col-span-6 order-2 lg:order-1 flex justify-center lg:justify-end lg:pr-6">
                            {imageBlock}
                          </div>
                          <div className="lg:col-span-6 order-1 lg:order-2 flex justify-start lg:pl-6">
                            {textBlock}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="lg:col-span-6 order-1 flex justify-start lg:justify-end lg:pr-6">
                            {textBlock}
                          </div>
                          <div className="lg:col-span-6 order-2 flex justify-center lg:justify-start lg:pl-6">
                            {imageBlock}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 3. OUR IMPACT ON BUSINESSES (SLIDING SHOWCASE) */}
        <ImpactSection />

        {/* 4. MEET OUR TEAM CAROUSEL */}
        <TeamSection />

        {/* 5. BOTTOM CTA BANNER */}
        <section className="bg-[#2563eb] overflow-hidden">
          <div className={HOME_CONTAINER}>
            <div
              data-gsap="reveal"
              className="py-12 sm:py-16 xl:py-[70px] max-w-[808px] mx-auto text-center flex flex-col items-center"
            >
              <h2 className="text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] xl:text-[36px] xl:leading-[44px] font-semibold text-white">
                Start Growing Your Business Smarter Today
              </h2>
              <p className="mt-3 sm:mt-4 text-[14.5px] leading-[22px] sm:text-[16px] sm:leading-[26px] text-white/90 max-w-[640px]">
                Join 1.5 Crore+ businesses who trust MyOwnBillBook for their
                GST billing, inventory, and accounting. Get started in
                minutes, not days.
              </p>
              <button
                type="button"
                onClick={handleOpenSignup}
                className="mt-6 sm:mt-8 h-[46px] sm:h-[48px] px-7 sm:px-9 rounded-[8px] bg-white hover:bg-[#f8fafc] text-[#2563eb] text-[15px] sm:text-[16px] font-semibold transition-colors cursor-pointer shadow-sm"
              >
                Download MyOwnBillBook
              </button>
            </div>
          </div>
        </section>
      </main>

      <HomeFooter
        onOpenSignup={handleOpenSignup}
        onScrollToDownload={handleScrollToTop}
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
          initialMode={loginMode}
          onClose={() => setIsLoginModalOpen(false)}
        />
      )}
    </div>
  );
}
