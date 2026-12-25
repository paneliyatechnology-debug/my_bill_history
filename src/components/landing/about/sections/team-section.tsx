"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { HOME_CONTAINER } from "../../home/data/home-content";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  image: string;
  linkedinUrl: string;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "member-1",
    name: "John Thomas",
    role: "CTO / Co - Founder",
    image: "/images/about/team-1.webp",
    linkedinUrl: "https://www.linkedin.com",
  },
  {
    id: "member-2",
    name: "John Thomas",
    role: "CTO / Co - Founder",
    image: "/images/about/team-2.webp",
    linkedinUrl: "https://www.linkedin.com",
  },
  {
    id: "member-3",
    name: "John Thomas",
    role: "CTO / Co - Founder",
    image: "/images/about/team-3.webp",
    linkedinUrl: "https://www.linkedin.com",
  },
  {
    id: "member-4",
    name: "John Thomas",
    role: "CTO / Co - Founder",
    image: "/images/about/team-4.webp",
    linkedinUrl: "https://www.linkedin.com",
  },
  {
    id: "member-5",
    name: "John Thomas",
    role: "CTO / Co - Founder",
    image: "/images/about/team-5.webp",
    linkedinUrl: "https://www.linkedin.com",
  },
];

function LinkedInIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="24" height="24" rx="4" fill="#0A66C2" />
      <path
        d="M7.75 9.75H5.25V18.25H7.75V9.75ZM6.5 8.62C7.3 8.62 7.95 7.97 7.95 7.17C7.95 6.37 7.3 5.72 6.5 5.72C5.7 5.72 5.05 6.37 5.05 7.17C5.05 7.97 5.7 8.62 6.5 8.62ZM18.75 18.25H16.25V14.12C16.25 13.13 16.23 11.86 14.88 11.86C13.5 11.86 13.29 12.94 13.29 14.05V18.25H10.79V9.75H13.19V10.91H13.22C13.55 10.28 14.37 9.62 15.58 9.62C18.1 9.62 18.75 11.28 18.75 13.44V18.25Z"
        fill="white"
      />
    </svg>
  );
}

/** Leadership team carousel matching the About Us design. */
export function TeamSection() {
  const [itemsPerView, setItemsPerView] = useState(4);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const updateItemsPerView = () => {
      if (window.innerWidth >= 1024) {
        setItemsPerView(4);
      } else if (window.innerWidth >= 640) {
        setItemsPerView(2);
      } else {
        setItemsPerView(1);
      }
    };

    updateItemsPerView();
    window.addEventListener("resize", updateItemsPerView);
    return () => window.removeEventListener("resize", updateItemsPerView);
  }, []);

  const maxIndex = Math.max(0, TEAM_MEMBERS.length - itemsPerView);

  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
  }, [maxIndex]);

  const canPrev = currentIndex > 0;
  const canNext = currentIndex < maxIndex;

  return (
    <section className="pt-4 pb-16 sm:pt-6 sm:pb-20 xl:pt-8 xl:pb-[96px] bg-white">
      <div className={HOME_CONTAINER}>
        {/* Header */}
        <div data-gsap="reveal" className="text-center max-w-[680px] mx-auto">
          <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#e6f6f4] text-[#2563eb] text-[13px] sm:text-[14px] leading-[20px] font-semibold">
            Leadership
          </div>

          <h2 className="mt-3 sm:mt-4 text-[26px] leading-[34px] sm:text-[34px] sm:leading-[42px] xl:text-[40px] xl:leading-[48px] font-bold text-[#171b35]">
            Meet Our Team
          </h2>

          <p className="mt-3 sm:mt-4 text-[14.5px] leading-[22px] sm:text-[16px] sm:leading-[25px] text-[#667085] max-w-[590px] mx-auto">
            Passionate professionals dedicated to transforming business
            management for millions of Indian entrepreneurs
          </p>
        </div>

        {/* Carousel Track */}
        <div className="mt-10 sm:mt-12 xl:mt-14 overflow-hidden">
          <div
            className="flex -mx-3 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`,
            }}
          >
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.id}
                className="w-full sm:w-1/2 lg:w-1/4 shrink-0 px-3"
              >
                <div className="h-full rounded-[16px] border border-[#e4e7ec] bg-white overflow-hidden shadow-[0_2px_10px_rgba(16,24,40,0.04)] transition-shadow duration-300 hover:shadow-[0_10px_28px_rgba(37,99,235,0.10)]">
                  <div className="aspect-[288/260] overflow-hidden bg-[#f2f4f7]">
                    <img
                      src={member.image}
                      alt={member.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>

                  <div className="px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3">
                    <div className="min-w-0 text-left">
                      <h3 className="text-[15.5px] sm:text-[16px] leading-[22px] font-semibold text-[#171b35] truncate">
                        {member.name}
                      </h3>
                      <p className="mt-0.5 text-[12.5px] sm:text-[13px] leading-[18px] text-[#667085] truncate">
                        {member.role}
                      </p>
                    </div>

                    <a
                      href={member.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} on LinkedIn`}
                      className="shrink-0 rounded-[4px] transition-opacity hover:opacity-85 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]"
                    >
                      <LinkedInIcon />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="mt-8 sm:mt-10 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handlePrev}
            disabled={!canPrev}
            aria-label="Previous team members"
            className={`w-9 h-9 rounded-[6px] text-white flex items-center justify-center transition-colors ${
              canPrev
                ? "bg-[#2563eb] hover:bg-[#1d4ed8] cursor-pointer"
                : "bg-[#98a2b3] cursor-not-allowed"
            }`}
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={!canNext}
            aria-label="Next team members"
            className={`w-9 h-9 rounded-[6px] text-white flex items-center justify-center transition-colors ${
              canNext
                ? "bg-[#2563eb] hover:bg-[#1d4ed8] cursor-pointer"
                : "bg-[#98a2b3] cursor-not-allowed"
            }`}
          >
            <ArrowRight className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
