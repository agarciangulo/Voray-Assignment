"use client";

import { SMART_GATHERINGS } from "@/lib/data";
import {
  calculateCapacityCostRates,
  calculateGatheringProfitability,
} from "@/lib/tdabc-engine";

export default function Hero() {
  const rates = calculateCapacityCostRates();
  const results = SMART_GATHERINGS.map((sg) =>
    calculateGatheringProfitability(sg, rates)
  );
  const unprofitable = results.filter((r) => r.tdabcProfit < 0).length;

  return (
    <section id="hero" className="relative min-h-screen flex items-center">
      <div className="absolute inset-0 bg-gradient-to-br from-surface-950 via-surface-900 to-surface-950" />
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
      </div>

      <div className="section-container relative z-10">
        <div className="max-w-4xl">
          <div className="badge bg-blue-500/10 text-blue-400 border border-blue-500/20 mb-6">
            Harvard Business School Case 119-033
          </div>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.1] mb-6">
            Time-Driven
            <br />
            Activity-Based Costing
            <br />
            <span className="gradient-text from-blue-400 to-emerald-400">
              at Voray
            </span>
          </h1>
          <p className="text-lg md:text-xl text-surface-400 max-w-2xl mb-10 leading-relaxed">
            Traditional costing says all three SmartGatherings are profitable.
            TDABC reveals that{" "}
            <span className="text-sg1 font-semibold">
              {unprofitable} of them {unprofitable === 1 ? "is" : "are"} not
            </span>
            . This tool computes the true costs, identifies capacity
            constraints, optimizes the portfolio, and quantifies which
            parameters actually drive the decision.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            {results.map((r) => (
              <div key={r.gathering.id} className="card-hover">
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: r.gathering.color }}
                  />
                  <span className="font-semibold text-white text-sm">
                    {r.gathering.shortName}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-xs text-surface-500 mb-1">
                      Traditional
                    </div>
                    <div
                      className={`text-lg font-mono font-bold ${
                        r.traditionalProfit >= 0
                          ? "text-emerald-400"
                          : "text-rose-400"
                      }`}
                    >
                      ${r.traditionalProfit.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-surface-500 mb-1">TDABC</div>
                    <div
                      className={`text-lg font-mono font-bold ${
                        r.tdabcProfit >= 0
                          ? "text-emerald-400"
                          : "text-rose-400"
                      }`}
                    >
                      ${r.tdabcProfit.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-4">
            <a
              href="#profitability"
              className="inline-flex items-center gap-2 bg-white text-surface-900 px-6 py-3 rounded-xl font-semibold text-sm hover:bg-surface-100 transition-colors"
            >
              Explore the Analysis
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 14l-7 7m0 0l-7-7m7 7V3"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
