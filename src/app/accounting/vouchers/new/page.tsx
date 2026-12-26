"use client";

import React, { Suspense } from "react";
import { VoucherForm } from "@/components/accounting/voucher-form";

export default function NewVoucherPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-400 text-sm">
          Loading voucher form...
        </div>
      }
    >
      <VoucherForm basePath="/accounting/vouchers" />
    </Suspense>
  );
}
