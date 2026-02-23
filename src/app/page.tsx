"use client";

import dynamic from "next/dynamic";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";

const ProfitabilitySection = dynamic(
  () => import("@/components/ProfitabilitySection"),
  { ssr: false }
);
const CapacitySection = dynamic(
  () => import("@/components/CapacitySection"),
  { ssr: false }
);
const OptimizerSection = dynamic(
  () => import("@/components/OptimizerSection"),
  { ssr: false }
);
const StrategySection = dynamic(
  () => import("@/components/StrategySection"),
  { ssr: false }
);

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <ProfitabilitySection />
        <CapacitySection />
        <OptimizerSection />
        <StrategySection />
      </main>
      <footer className="border-t border-surface-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-surface-500 text-sm">
            Voray TDABC Analyzer &mdash; Built for MIT Sloan 15.521
          </p>
          <p className="text-surface-600 text-xs mt-2">
            Based on HBS Case 119-033 by Professor Ethan Rouen
          </p>
        </div>
      </footer>
    </>
  );
}
