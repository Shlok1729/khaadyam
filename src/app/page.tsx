"use client";

import React from "react";
import { HeroSection } from "@/components/HeroSection";
import { ShopSection } from "@/components/ShopSection";
import { SubscriptionSection } from "@/components/SubscriptionSection";
import { MemoryWallSection } from "@/components/MemoryWallSection";
import { GiftTableSection } from "@/components/GiftTableSection";
import { NameRibbon } from "@/components/NameRibbon";
import { ScrollEffects } from "@/components/ScrollEffects";
import { ThaliSection } from "@/components/ThaliSection";
import { QuickCommerceStrip } from "@/components/QuickCommerceStrip";

export default function HomePage() {
  return (
    <>
      <ScrollEffects />

      {/* 1. Hero & The Threshold */}
      <HeroSection />

      {/* The eight families fill a plate as you scroll */}
      <ThaliSection />

      {/* 2. Shop with Two Doors (By Meal vs By Category) */}
      <ShopSection />

      <NameRibbon />

      {/* 3. Subscriptions ("ಪ್ರತಿ ತಿಂಗಳೂ ಬಡಿಸ್ತೀನಿ") & Build Your Own List */}
      <SubscriptionSection />

      {/* 4. The Memory Wall (ನೆನಪಿನ ಗೋಡೆ) */}
      <MemoryWallSection />

      {/* 5. Gift a Basket (ಬಡಿಸಿ ಕಳಿಸಿ) */}
      <GiftTableSection />

      {/* 6. Quick Commerce Refill Door */}
      <QuickCommerceStrip />
    </>
  );
}
