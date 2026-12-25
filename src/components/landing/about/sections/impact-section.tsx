"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Check } from "lucide-react";
import { HOME_CONTAINER } from "../../home/data/home-content";

interface ImpactSlide {
  id: "customer" | "business";
  tabLabel: string;
  title: string;
  description: string;
  bullets: string[];
  image: string;
  imageAlt: string;
}

const IMPACT_SLIDES: ImpactSlide[] = [
  {
    id: "customer",
    tabLabel: "Customer Impact",
    title: "Customer Impact",
    description:
      "MyOwnBillBook helps businesses simplify billing, accounting, and day-to-day business management through its easy to use UI/UX. With a growing presence across India, MyOwnBillBook serves Indian businesses across major Indian states such as Maharashtra, Karnataka, Gujarat, Tamil Nadu, Rajasthan and more.",
    bullets: [
      "Trusted by 1.5Cr+ businesses across India",
      "Helping customers move from manual processes to simpler digital management",
      "Supporting businesses across retail, manufacturing, wholesaler, kirana, services, pharmacy and construction etc.",
      "Reducing the complexity of traditional billing & accounting processes",
      "Enabling business owners to manage their businesses anytime, anywhere",
    ],
    image: "/images/about/customer-impact.webp",
    imageAlt:
      "Pharmacy business owner managing billing on laptop and phone with MyOwnBillBook",
  },
  {
    id: "business",
    tabLabel: "Business Impact",
    title: "Business Impact",
    description:
      "MyOwnBillBook empowers the business owners to spend less time doing the manual work. From GST billing to payment reminders to major business reports, MyOwnBillBook brings essential business operations together on one convenient platform.",
    bullets: [
      "Easy & convenient billing for everyday business needs",
      "Simplifies GST compliant sale and invoicing",
      "Helps businesses to view all the entire business growth on one dashboard",
      "Simplifies inventory management and stock tracking",
      "Easy access to Sync and Share feature to fastrack operations.",
    ],
    image: "/images/about/business-impact.webp",
    imageAlt:
      "Retail shop owner streamlining GST billing and inventory on laptop with MyOwnBillBook",
  },
];

const AUTO_SLIDE_MS = 6000;
const SWIPE_THRESHOLD_PX = 50;

/** Interactive sliding showcase switching between Customer Impact and Business Impact. */
export function ImpactSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartXRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);

  const goToSlide = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(IMPACT_SLIDES.length - 1, index));
    setActiveIndex(clamped);
  }, []);

  // Gentle auto-slide between Customer Impact & Business Impact (pauses on hover/focus/drag/reduced-motion)
  useEffect(() => {
    if (isPaused || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % IMPACT_SLIDES.length);
    }, AUTO_SLIDE_MS);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goToSlide((activeIndex + 1) % IMPACT_SLIDES.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToSlide((activeIndex - 1 + IMPACT_SLIDES.length) % IMPACT_SLIDES.length);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only track primary mouse button or touch/pen
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragStartXRef.current = e.clientX;
    isDraggingRef.current = true;
    setIsPaused(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || dragStartXRef.current === null) return;
    const delta = e.clientX - dragStartXRef.current;
    // Apply slight resistance past edges
    const atStart = activeIndex === 0 && delta > 0;
    const atEnd = activeIndex === IMPACT_SLIDES.length - 1 && delta < 0;
    setDragOffset(atStart || atEnd ? delta * 0.25 : delta);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (dragOffset < -SWIPE_THRESHOLD_PX && activeIndex < IMPACT_SLIDES.length - 1) {
      setActiveIndex(activeIndex + 1);
    } else if (dragOffset > SWIPE_THRESHOLD_PX && activeIndex > 0) {
      setActiveIndex(activeIndex - 1);
    }
    dragStartXRef.current = null;
    isDraggingRef.current = false;
    setDragOffset(0);
    setIsPaused(false);
  };

  return (
    <section className="py-12 sm:py-16 lg:py-20 xl:py-[88px] bg-white">
      <div className={HOME_CONTAINER}>
        {/* Header */}
        <div data-gsap="reveal" className="text-center max-w-[680px] mx-auto">
          <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#e6f6f4] text-[#2563eb] text-[13px] sm:text-[14px] leading-[20px] font-semibold">
            Company Impact
          </div>

          <h2 className="mt-3 sm:mt-4 text-[26px] leading-[34px] sm:text-[34px] sm:leading-[42px] xl:text-[40px] xl:leading-[48px] font-bold text-[#171b35]">
            Our Impact on Businesses
          </h2>

          <p className="mt-3 sm:mt-4 text-[14.5px] leading-[22px] sm:text-[16px] sm:leading-[25px] text-[#667085] max-w-[560px] mx-auto">
            Quick Answers to common questions about MyOwnBillBook, So you can
            get started with confidence.
          </p>
        </div>

        {/* Interactive Sliding Region */}
        <div
          className="mt-8 sm:mt-10 xl:mt-12"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
        >
          {/* Segmented Tab Switcher with sliding blue pill */}
          <div className="flex justify-center">
            <div
              role="tablist"
              aria-label="Business and customer impact"
              onKeyDown={handleTabKeyDown}
              className="relative grid grid-cols-2 w-full max-w-[576px] rounded-[10px] border border-[#e4e7ec] bg-white overflow-hidden shadow-[0_1px_3px_rgba(16,24,40,0.05)]"
            >
              {/* Animated active pill background */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1/2 rounded-[8px] bg-[#2563eb] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `translateX(${activeIndex * 100}%)` }}
              />

              {IMPACT_SLIDES.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    id={`impact-tab-${slide.id}`}
                    aria-selected={isActive}
                    aria-controls={`impact-panel-${slide.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => goToSlide(idx)}
                    className={`relative z-10 h-[48px] sm:h-[52px] px-4 text-[14.5px] sm:text-[16px] font-semibold transition-colors duration-300 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1d4ed8] ${
                      isActive ? "text-white" : "text-[#2563eb] hover:text-[#1d4ed8]"
                    }`}
                  >
                    {slide.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Horizontal Sliding Card Viewport */}
          <div
            data-gsap="scale-pop"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            className="mt-7 sm:mt-8 xl:mt-10 overflow-hidden rounded-[22px] touch-pan-y select-none cursor-grab active:cursor-grabbing"
          >
            <div
              className={`flex gap-6 ${
                dragOffset === 0
                  ? "transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                  : ""
              }`}
              style={{
                transform: `translateX(calc(-${activeIndex} * (100% + 1.5rem) + ${dragOffset}px))`,
              }}
            >
              {IMPACT_SLIDES.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <article
                    key={slide.id}
                    role="tabpanel"
                    id={`impact-panel-${slide.id}`}
                    aria-labelledby={`impact-tab-${slide.id}`}
                    aria-hidden={!isActive}
                    className="w-full shrink-0 rounded-[22px] bg-[#2563eb] border border-[#2563eb] overflow-hidden shadow-[0_14px_36px_rgba(37,99,235,0.16)]"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[380px] lg:h-[456px] xl:h-[424px]">
                      {/* Left Framed Image */}
                      <div className="lg:col-span-5 p-2 sm:p-2.5 flex">
                        <div className="relative w-full h-full overflow-hidden rounded-[16px] sm:rounded-[18px] ring-2 ring-white/85 aspect-[16/11] lg:aspect-auto">
                          <img
                            src={slide.image}
                            alt={slide.imageAlt}
                            draggable={false}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full lg:absolute lg:inset-0 object-cover object-center pointer-events-none"
                          />
                        </div>
                      </div>

                      {/* Right Content */}
                      <div className="lg:col-span-7 flex flex-col justify-center px-5 py-6 sm:px-8 sm:py-8 lg:px-10 xl:px-12 lg:py-9 text-white text-left">
                        <h3 className="text-[24px] leading-[32px] sm:text-[26px] sm:leading-[34px] xl:text-[28px] xl:leading-[36px] font-bold tracking-[-0.01em]">
                          {slide.title}
                        </h3>

                        <p className="mt-3 sm:mt-4 text-[14.5px] leading-[23px] sm:text-[15.5px] sm:leading-[25px] text-white/95 max-w-[640px]">
                          {slide.description}
                        </p>

                        <ul className="mt-5 sm:mt-6 space-y-2.5 sm:space-y-3">
                          {slide.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-start gap-2.5 text-[13.5px] leading-[20px] sm:text-[14px] sm:leading-[21px] text-white/95"
                            >
                              <Check
                                className="w-4 h-4 mt-[2px] shrink-0 text-white"
                                strokeWidth={3}
                                aria-hidden="true"
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Minimal indicator dots for quick visual feedback on slide position */}
          <div className="mt-5 flex items-center justify-center gap-2">
            {IMPACT_SLIDES.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Show ${slide.tabLabel}`}
                  onClick={() => goToSlide(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "w-7 bg-[#2563eb]"
                      : "w-2 bg-[#d0d5dd] hover:bg-[#98a2b3]"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
