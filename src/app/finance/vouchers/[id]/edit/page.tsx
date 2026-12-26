"use client";

import React, { Suspense } from "react";
import { useParams } from "next/navigation";
import { VoucherForm } from "@/components/accounting/voucher-form";

export default function FinanceEditVoucherPage() {
  const params = useParams();
  const voucherId = typeof params?.id === "string" ? params.id : undefined;

  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-400 text-sm">
          Loading voucher...
        </div>
      }
    >
      <VoucherForm basePath="/finance/vouchers" editVoucherId={voucherId} />
    </Suspense>
  );
}
