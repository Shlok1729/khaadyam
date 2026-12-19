"use client";

import React from "react";
import { Product } from "@/data/catalog";
import { KhaadyamProvider } from "@/context/KhaadyamContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PlateDrawer } from "@/components/PlateDrawer";
import { ProductModal } from "@/components/ProductModal";
import { PhoneBar } from "@/components/PhoneBar";

export function Providers({ products, children }: { products: Product[]; children: React.ReactNode }) {
  return (
    <KhaadyamProvider initialProducts={products}>
      <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#1D1A17] font-sans selection:bg-[#5F252D] selection:text-[#F4EFE6]">
        {/* Navigation Header */}
        <Header />

        {/* Page Content */}
        <div className="flex-1 flex flex-col">{children}</div>

        {/* Global Overlays & Drawers */}
        <PlateDrawer />
        <ProductModal />

        {/* Global Footer */}
        <Footer />
        <PhoneBar />
      </div>
    </KhaadyamProvider>
  );
}
