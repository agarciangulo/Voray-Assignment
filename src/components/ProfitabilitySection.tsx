"use client";

import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts";
import { SMART_GATHERINGS, ACTIVITIES } from "@/lib/data";
import {
  calculateCapacityCostRates,
  calculateGatheringProfitability,
  type GatheringProfitability,
  type CapacityCostRate,
} from "@/lib/tdabc-engine";

function formatDollars(v: number): string {
  if (v < 0) return `-$${Math.abs(v).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
  return `$${v.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

function formatRate(v: number): string {
  return `$${v.toFixed(2)}`;
}

function RateTable({ rates }: { rates: CapacityCostRate[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-surface-700">
            <th className="text-left py-3 px-4 text-surface-400 font-medium">
              Activity
            </th>
            <th className="text-right py-3 px-4 text-surface-400 font-medium">
              Employees
            </th>
            <th className="text-right py-3 px-4 text-surface-400 font-medium">
              Total Cost
            </th>
            <th className="text-right py-3 px-4 text-surface-400 font-medium">
              Capacity (hrs/yr)
            </th>
            <th className="text-right py-3 px-4 text-surface-400 font-medium">
              Rate ($/hr)
            </th>
          </tr>
        </thead>
        <tbody>
          {rates.map((r) => (
            <tr
              key={r.activity.id}
              className="border-b border-surface-800 hover:bg-surface-800/30"
            >
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: r.activity.color }}
                  />
                  {r.activity.name}
                </div>
              </td>
              <td className="text-right py-3 px-4 font-mono">
                {r.activity.employees}
              </td>
              <td className="text-right py-3 px-4 font-mono">
                {formatDollars(r.totalCost)}
              </td>
              <td className="text-right py-3 px-4 font-mono">
                {r.totalCapacityHours.toLocaleString()}
              </td>
              <td className="text-right py-3 px-4 font-mono font-semibold text-white">
                {formatRate(r.ratePerHour)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CostBreakdownCard({ result }: { result: GatheringProfitability }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="card-hover">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: result.gathering.color }}
          />
          <h4 className="font-semibold text-white">
            {result.gathering.shortName}
          </h4>
        </div>
        <div
          className={`badge ${
            result.tdabcProfit >= 0
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
              : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
          }`}
        >
          {result.tdabcProfit >= 0 ? "Profitable" : "Unprofitable"}
        </div>
      </div>

      <div className="space-y-2 text-sm mb-4">
        <div className="flex justify-between">
          <span className="text-surface-400">Revenue</span>
          <span className="font-mono text-white">
            {formatDollars(result.price)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-surface-400">Direct Materials</span>
          <span className="font-mono text-rose-300">
            -{formatDollars(result.directMaterialCost)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-surface-400">Direct Labor</span>
          <span className="font-mono text-rose-300">
            -{formatDollars(result.directLaborCost)}
          </span>
        </div>
        <div className="flex justify-between border-t border-surface-700 pt-2">
          <span className="text-surface-400">
            Traditional OH (185%)
          </span>
          <span className="font-mono text-surface-500 line-through">
            -{formatDollars(result.traditionalOverhead)}
          </span>
        </div>
        <div className="flex justify-between font-semibold">
          <span className="text-surface-300">
            TDABC Overhead
          </span>
          <span className="font-mono text-rose-300">
            -{formatDollars(result.tdabcOverhead)}
          </span>
        </div>
      </div>

      <div className="flex justify-between items-end border-t border-surface-700 pt-3">
        <div>
          <div className="text-xs text-surface-500">TDABC Profit</div>
          <div
            className={`text-2xl font-mono font-bold ${
              result.tdabcProfit >= 0 ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            {formatDollars(result.tdabcProfit)}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-surface-500">Margin</div>
          <div
            className={`text-lg font-mono font-semibold ${
              result.tdabcMargin >= 0 ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            {(result.tdabcMargin * 100).toFixed(1)}%
          </div>
        </div>
      </div>

      <button
        onClick={() => setExpanded(!expanded)}
        className="mt-4 text-xs text-surface-500 hover:text-surface-300 transition-colors flex items-center gap-1"
      >
        {expanded ? "Hide" : "Show"} activity breakdown
        <svg
          className={`w-3 h-3 transition-transform ${expanded ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="mt-3 space-y-1.5">
          {result.tdabcActivityCosts.map((ac) => (
            <div key={ac.activityId} className="flex items-center gap-2 text-xs">
              <div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: ac.color }}
              />
              <span className="text-surface-400 flex-1">{ac.activityName}</span>
              <span className="font-mono text-surface-500">{ac.hours}h</span>
              <span className="font-mono text-surface-300 w-16 text-right">
                {formatDollars(ac.totalCost)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProfitabilitySection() {
  const rates = calculateCapacityCostRates();
  const results = SMART_GATHERINGS.map((sg) =>
    calculateGatheringProfitability(sg, rates)
  );

  const comparisonData = results.map((r) => ({
    name: r.gathering.shortName,
    traditional: Math.round(r.traditionalProfit),
    tdabc: Math.round(r.tdabcProfit),
    color: r.gathering.color,
  }));

  const overheadBreakdownData = results.map((r) => {
    const obj: Record<string, unknown> = { name: r.gathering.shortName };
    r.tdabcActivityCosts.forEach((ac) => {
      obj[ac.activityName] = Math.round(ac.totalCost);
    });
    return obj;
  });

  return (
    <section id="profitability" className="border-t border-surface-800">
      <div className="section-container">
        <div className="mb-12">
          <div className="badge bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-4">
            Question 1
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            The Hidden Truth in the Numbers
          </h2>
          <p className="text-surface-400 max-w-3xl text-lg">
            Applying TDABC replaces the blunt 185% overhead rate with precise,
            time-driven cost allocation. Each activity&apos;s cost is driven by
            the actual hours consumed, priced at the activity&apos;s capacity
            cost rate.
          </p>
        </div>

        {/* Capacity cost rates */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-white mb-1">
            Step 1: Capacity Cost Rates
          </h3>
          <p className="text-sm text-surface-400 mb-4">
            Each activity&apos;s cost rate = (Employees &times; Avg Salary) &divide;
            (Employees &times; 7 hrs/day &times; 235 days/yr)
          </p>
          <RateTable rates={rates} />
        </div>

        {/* Profit comparison chart */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-white mb-1">
            Step 2: Traditional vs. TDABC Profit
          </h3>
          <p className="text-sm text-surface-400 mb-6">
            The 185% blanket rate masks dramatic differences in actual resource
            consumption. SG1 consumes {results[0].totalHours} overhead hours
            while SG2 uses only {results[1].totalHours}.
          </p>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={13} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={12}
                  tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                    fontSize: "13px",
                  }}
                  formatter={(value: number) => [formatDollars(value), ""]}
                />
                <Legend />
                <ReferenceLine y={0} stroke="#475569" strokeWidth={2} />
                <Bar
                  dataKey="traditional"
                  name="Traditional (185%)"
                  fill="#94a3b8"
                  radius={[6, 6, 0, 0]}
                />
                <Bar dataKey="tdabc" name="TDABC" radius={[6, 6, 0, 0]}>
                  {comparisonData.map((entry, i) => (
                    <Cell
                      key={i}
                      fill={entry.tdabc >= 0 ? "#10b981" : "#f43f5e"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Overhead stacked chart */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-white mb-1">
            Step 3: Overhead Breakdown by Activity
          </h3>
          <p className="text-sm text-surface-400 mb-6">
            Where the overhead hours actually go — List Building and Account
            Management dominate SG1&apos;s cost structure.
          </p>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overheadBreakdownData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={13} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={12}
                  tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                    fontSize: "13px",
                  }}
                  formatter={(value: number) => [formatDollars(value), ""]}
                />
                <Legend />
                {ACTIVITIES.map((a) => (
                  <Bar
                    key={a.id}
                    dataKey={a.name}
                    stackId="overhead"
                    fill={a.color}
                    radius={
                      a.id === "accountMgmt" ? [6, 6, 0, 0] : [0, 0, 0, 0]
                    }
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Individual cards */}
        <h3 className="text-lg font-semibold text-white mb-4">
          Full Profitability Breakdown
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {results.map((r) => (
            <CostBreakdownCard key={r.gathering.id} result={r} />
          ))}
        </div>

        {/* Written answer */}
        <div className="card mt-8 border-l-4 border-l-amber-500">
          <h3 className="text-lg font-semibold text-white mb-3">
            Answer to Question 1
          </h3>
          <div className="text-surface-300 space-y-3 text-sm leading-relaxed">
            <p>
              Applying TDABC reveals a dramatically different profitability
              picture than the traditional 185% overhead rate. The capacity cost
              rates range from {formatRate(rates[1].ratePerHour)}/hr (Venue
              Interaction) to {formatRate(rates[3].ratePerHour)}/hr (Guest
              Interaction), reflecting the different salary levels and team
              sizes.
            </p>
            <p>
              <strong className="text-white">SG1</strong> appears profitable
              under traditional costing ({formatDollars(results[0].traditionalProfit)},
              {" "}{(results[0].traditionalMargin * 100).toFixed(1)}% margin), but TDABC reveals
              it is <strong className="text-rose-400">unprofitable</strong> at{" "}
              {formatDollars(results[0].tdabcProfit)} because it consumes{" "}
              {results[0].totalHours} overhead hours — driven by two rounds of
              list building (75 hrs), maximum guest interaction (50 hrs), and
              maximum account management (50 hrs).
            </p>
            <p>
              <strong className="text-white">SG2</strong> flips from barely
              profitable ({formatDollars(results[1].traditionalProfit)}) to{" "}
              <strong className="text-emerald-400">solidly profitable</strong>{" "}
              at {formatDollars(results[1].tdabcProfit)} (
              {(results[1].tdabcMargin * 100).toFixed(1)}% margin) because the
              superhost eliminates list building entirely and handles guest
              interaction, requiring only {results[1].totalHours} overhead hours.
            </p>
            <p>
              <strong className="text-white">SG3</strong> remains the most
              profitable at {formatDollars(results[2].tdabcProfit)} (
              {(results[2].tdabcMargin * 100).toFixed(1)}% margin), though its
              TDABC overhead ({formatDollars(results[2].tdabcOverhead)}) is higher than
              the traditional estimate — the intern connection and name
              recognition keep hours moderate at {results[2].totalHours} total.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
