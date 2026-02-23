"use client";

import { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";
import { SMART_GATHERINGS } from "@/lib/data";
import {
  enumerateAllCombinations,
  evaluateCombination,
  findOptimalCombination,
  type Combination,
} from "@/lib/optimizer";

function formatDollars(v: number): string {
  if (v < 0)
    return `-$${Math.abs(v).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
  return `$${v.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

function CapacityMiniBar({
  used,
  available,
  color,
}: {
  used: number;
  available: number;
  color: string;
}) {
  const pct = Math.min((used / available) * 100, 100);
  const isOver = used > available;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-surface-700 rounded-full h-1.5 min-w-[60px]">
        <div
          className="h-1.5 rounded-full"
          style={{
            width: `${pct}%`,
            backgroundColor: isOver ? "#f43f5e" : color,
          }}
        />
      </div>
      <span
        className={`text-[10px] font-mono w-8 text-right ${
          isOver ? "text-rose-400" : "text-surface-500"
        }`}
      >
        {Math.round((used / available) * 100)}%
      </span>
    </div>
  );
}

export default function OptimizerSection() {
  const allCombinations = useMemo(() => enumerateAllCombinations(), []);
  const optimal = useMemo(() => findOptimalCombination(), []);
  const [selected, setSelected] = useState<Set<string>>(
    new Set(optimal.gatheringIds)
  );

  const currentCombo = useMemo(
    () => evaluateCombination(Array.from(selected)),
    [selected]
  );

  const toggleGathering = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const comboChartData = allCombinations.map((c) => ({
    name: c.gatheringNames.join(" + "),
    profit: Math.round(c.totalTdabcProfit),
    isFeasible: c.isFeasible,
    isOptimal: c.id === optimal.id,
  }));

  return (
    <section id="optimizer" className="border-t border-surface-800">
      <div className="section-container">
        <div className="mb-12">
          <div className="badge bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-4">
            Question 3
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            The Optimal Decision
          </h2>
          <p className="text-surface-400 max-w-3xl text-lg">
            With 3 potential gatherings, there are 7 possible accept/reject
            combinations. The optimizer evaluates each for both profitability and
            capacity feasibility.
          </p>
        </div>

        {/* All combos chart */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-white mb-1">
            All 7 Combinations Ranked
          </h3>
          <p className="text-sm text-surface-400 mb-6">
            Infeasible combinations (capacity exceeded) shown with striped
            pattern. The optimizer selects the highest-profit feasible
            combination.
          </p>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={comboChartData}
                layout="vertical"
                margin={{ left: 100 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis
                  type="number"
                  stroke="#94a3b8"
                  fontSize={12}
                  tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#94a3b8"
                  fontSize={11}
                  width={95}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                    fontSize: "13px",
                  }}
                  formatter={(value: number) => [formatDollars(value), "Profit"]}
                />
                <ReferenceLine x={0} stroke="#475569" strokeWidth={2} />
                <Bar dataKey="profit" radius={[0, 6, 6, 0]}>
                  {comboChartData.map((entry, i) => (
                    <Cell
                      key={i}
                      fill={
                        entry.isOptimal
                          ? "#10b981"
                          : entry.isFeasible
                          ? "#3b82f6"
                          : "#475569"
                      }
                      opacity={entry.isFeasible ? 1 : 0.4}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-6 mt-4 text-xs text-surface-400 justify-center flex-wrap">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-emerald-500" />
              Optimal
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-blue-500" />
              Feasible
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-surface-600 opacity-40" />
              Infeasible
            </div>
          </div>
        </div>

        {/* Interactive selector */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-white mb-4">
            Interactive: Build Your Own Portfolio
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {SMART_GATHERINGS.map((sg) => (
              <button
                key={sg.id}
                onClick={() => toggleGathering(sg.id)}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  selected.has(sg.id)
                    ? "border-white/30 bg-surface-700/50"
                    : "border-surface-700 bg-surface-800/30 opacity-50"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: sg.color }}
                    />
                    <span className="font-semibold text-white text-sm">
                      {sg.shortName}
                    </span>
                  </div>
                  <div
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                      selected.has(sg.id)
                        ? "border-emerald-500 bg-emerald-500"
                        : "border-surface-500"
                    }`}
                  >
                    {selected.has(sg.id) && (
                      <svg
                        className="w-3 h-3 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={3}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </div>
                </div>
                <div className="text-xs text-surface-400">{sg.description}</div>
              </button>
            ))}
          </div>

          {selected.size > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-semibold text-surface-300 mb-3">
                  Portfolio Summary
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-surface-400">Total Revenue</span>
                    <span className="font-mono text-white">
                      {formatDollars(currentCombo.totalRevenue)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-surface-400">
                      Total TDABC Profit
                    </span>
                    <span
                      className={`font-mono font-semibold ${
                        currentCombo.totalTdabcProfit >= 0
                          ? "text-emerald-400"
                          : "text-rose-400"
                      }`}
                    >
                      {formatDollars(currentCombo.totalTdabcProfit)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-surface-400">Total Hours</span>
                    <span className="font-mono text-white">
                      {currentCombo.totalHours}h
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-surface-700 pt-2">
                    <span className="text-surface-400">Feasible?</span>
                    {currentCombo.isFeasible ? (
                      <span className="badge bg-emerald-500/20 text-emerald-400 text-[10px]">
                        YES
                      </span>
                    ) : (
                      <span className="badge bg-rose-500/20 text-rose-400 text-[10px]">
                        NO — {currentCombo.bindingConstraints.join(", ")}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-surface-300 mb-3">
                  Capacity Utilization
                </h4>
                <div className="space-y-2">
                  {currentCombo.capacityUsage.map((cu) => (
                    <div key={cu.activityId}>
                      <div className="flex justify-between text-xs mb-0.5">
                        <span className="text-surface-400">
                          {cu.activityName}
                        </span>
                        <span className="font-mono text-surface-500">
                          {cu.used}h / {cu.available}h
                        </span>
                      </div>
                      <CapacityMiniBar
                        used={cu.used}
                        available={cu.available}
                        color={cu.color}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-surface-500">
              Select at least one SmartGathering to see the portfolio analysis.
            </div>
          )}
        </div>

        {/* Combo ranking table */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-white mb-4">
            Complete Combination Analysis
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-700">
                  <th className="text-left py-3 px-4 text-surface-400 font-medium">
                    Rank
                  </th>
                  <th className="text-left py-3 px-4 text-surface-400 font-medium">
                    Combination
                  </th>
                  <th className="text-right py-3 px-4 text-surface-400 font-medium">
                    Revenue
                  </th>
                  <th className="text-right py-3 px-4 text-surface-400 font-medium">
                    TDABC Profit
                  </th>
                  <th className="text-right py-3 px-4 text-surface-400 font-medium">
                    Hours
                  </th>
                  <th className="text-right py-3 px-4 text-surface-400 font-medium">
                    Feasible
                  </th>
                </tr>
              </thead>
              <tbody>
                {allCombinations.map((c, i) => (
                  <tr
                    key={c.id}
                    className={`border-b border-surface-800 ${
                      c.id === optimal.id
                        ? "bg-emerald-500/5"
                        : !c.isFeasible
                        ? "opacity-50"
                        : ""
                    }`}
                  >
                    <td className="py-3 px-4 font-mono text-surface-500">
                      #{i + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        {c.gatheringNames.map((name) => {
                          const sg = SMART_GATHERINGS.find(
                            (s) => s.shortName === name
                          );
                          return (
                            <span
                              key={name}
                              className="badge text-[10px]"
                              style={{
                                backgroundColor: `${sg?.color}20`,
                                color: sg?.color,
                                border: `1px solid ${sg?.color}40`,
                              }}
                            >
                              {name}
                            </span>
                          );
                        })}
                        {c.id === optimal.id && (
                          <span className="badge bg-emerald-500/20 text-emerald-400 text-[10px] ml-1">
                            OPTIMAL
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="text-right py-3 px-4 font-mono">
                      {formatDollars(c.totalRevenue)}
                    </td>
                    <td
                      className={`text-right py-3 px-4 font-mono font-semibold ${
                        c.totalTdabcProfit >= 0
                          ? "text-emerald-400"
                          : "text-rose-400"
                      }`}
                    >
                      {formatDollars(c.totalTdabcProfit)}
                    </td>
                    <td className="text-right py-3 px-4 font-mono text-surface-400">
                      {c.totalHours}h
                    </td>
                    <td className="text-right py-3 px-4">
                      {c.isFeasible ? (
                        <span className="text-emerald-400">&#10003;</span>
                      ) : (
                        <span className="text-rose-400 text-xs">
                          {c.bindingConstraints[0]}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Written answer */}
        <div className="card border-l-4 border-l-emerald-500">
          <h3 className="text-lg font-semibold text-white mb-3">
            Answer to Question 3
          </h3>
          <div className="text-surface-300 space-y-3 text-sm leading-relaxed">
            <p>
              <strong className="text-white">
                Voray should accept SG2 and SG3, and decline SG1.
              </strong>{" "}
              This portfolio generates{" "}
              {formatDollars(optimal.totalTdabcProfit)} in combined TDABC profit
              on {formatDollars(optimal.totalRevenue)} in revenue — the
              highest-profit feasible combination.
            </p>
            <p>
              SG1 should be declined for two independent reasons. First, it is{" "}
              <strong className="text-rose-400">
                unprofitable under TDABC
              </strong>{" "}
              — its 230 overhead hours translate to over $10,900 in overhead
              costs, wiping out the $15,000 price. Second, even if it were
              profitable, adding SG1 to any combination that includes SG3
              pushes Host Identification{" "}
              <strong className="text-rose-400">over capacity</strong> (45 + 25 =
              70h from just SG1+SG3, consuming 100% of capacity before SG2).
            </p>
            <p>
              Accepting all three (the team&apos;s initial instinct) would yield{" "}
              {formatDollars(
                allCombinations.find((c) => c.gatheringIds.length === 3)
                  ?.totalTdabcProfit ?? 0
              )}{" "}
              in combined profit — less than SG2+SG3 alone — while violating
              the Host Identification capacity constraint. The traditional costing
              system masked both of these problems.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
