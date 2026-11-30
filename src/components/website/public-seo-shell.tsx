"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { useAuth } from "@/context/auth-context";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

const BookDemoModal = dynamic(
  () => import("@/components/landing/book-demo-modal").then((m) => m.BookDemoModal),
  { ssr: false }
);

export function PublicSeoShell({ children }: { children: React.ReactNode }) {
  const { lang } = useAuth();
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);

  return (
    <div
      className="min-h-screen bg-[#F7F9FC] text-[#172033] flex flex-col"
      style={{
        fontFamily:
          "var(--font-inter), -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <Navbar lang={lang} onOpenDemo={() => setIsDemoModalOpen(true)} />
      <main className="flex-1 pt-20 sm:pt-24">{children}</main>
      <Footer lang={lang} />
      {isDemoModalOpen && (
        <BookDemoModal
          isOpen={isDemoModalOpen}
          onClose={() => setIsDemoModalOpen(false)}
          lang={lang}
        />
      )}
    </div>
  );
}
