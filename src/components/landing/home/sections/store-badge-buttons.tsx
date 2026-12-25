"use client";

import React from "react";

export interface StoreBadgeButtonsProps {
  onClick: () => void;
  variant?: "large" | "compact";
  className?: string;
}

/** Shared Google Play and App Store badge buttons cropped from store-badges.png. */
export function StoreBadgeButtons({
  onClick,
  variant = "large",
  className = "",
}: StoreBadgeButtonsProps) {
  const playDims =
    variant === "compact"
      ? "w-[122px] min-[375px]:w-[136px] sm:w-[144px] xl:w-[148px] h-[38px] min-[375px]:h-[42px] xl:h-[46px]"
      : "w-[144px] min-[375px]:w-[150px] md:w-[152px] lg:w-[172px] xl:w-[188px] h-[42px] min-[375px]:h-[44px] md:h-[46px] lg:h-[52px] xl:h-[56px]";
  const appStoreDims =
    variant === "compact"
      ? "w-[116px] min-[375px]:w-[130px] sm:w-[138px] xl:w-[142px] h-[38px] min-[375px]:h-[42px] xl:h-[46px]"
      : "w-[136px] min-[375px]:w-[142px] md:w-[144px] lg:w-[164px] xl:w-[178px] h-[42px] min-[375px]:h-[44px] md:h-[46px] lg:h-[52px] xl:h-[56px]";

  return (
    <div className={`flex items-center ${className}`}>
      <button
        type="button"
        onClick={onClick}
        aria-label="Get it on Google Play"
        className={`relative ${playDims} rounded-[8px] overflow-hidden cursor-pointer hover:opacity-90 transition-opacity shrink-0`}
      >
        <img
          src="/images/home/download/store-badges.webp"
          alt="Get it on Google Play"
          className="absolute h-[302.72%] left-[-14.55%] max-w-none top-[-168.48%] w-[129.3%]"
        />
      </button>

      <button
        type="button"
        onClick={onClick}
        aria-label="Download on the App Store"
        className={`relative ${appStoreDims} rounded-[8px] overflow-hidden cursor-pointer hover:opacity-90 transition-opacity shrink-0`}
      >
        <img
          src="/images/home/download/store-badges.webp"
          alt="Download on the App Store"
          className="absolute h-[273.04%] left-[-11.54%] max-w-none top-[-29.9%] w-[123.08%]"
        />
      </button>
    </div>
  );
}
