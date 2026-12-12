"use client";

import React from "react";

export function ReportLoadingState({
  title = "Loading report data...",
  subtitle = "Fetching records and computing totals...",
  lang = "en",
}: {
  title?: string;
  subtitle?: string;
  lang?: string;
}) {
  return (
    <div className="bg-white border border-[#DCE3EC] rounded-[10px] py-20 px-4 text-center shadow-[0_1px_3px_rgba(30,50,80,0.035)]">
      <div className="inline-block w-8 h-8 border-[3px] border-[#397DBB] border-t-transparent rounded-full animate-spin mb-3" />
      <p className="text-[14px] font-medium text-[#243247]">
        {lang === "gu" ? "અહેવાલ લોડ થઈ રહ્યો છે..." : title}
      </p>
      <p className="text-[13px] font-normal text-[#66758A] mt-1">
        {lang === "gu" ? "કૃપા કરીને થોડીવાર રાહ જુઓ" : subtitle}
      </p>
    </div>
  );
}
