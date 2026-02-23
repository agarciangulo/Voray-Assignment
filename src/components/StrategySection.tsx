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
  LineChart,
  Line,
} from "recharts";
import { SMART_GATHERINGS } from "@/lib/data";
import {
  generateTornadoData,
  runSensitivityForActivity,
  analyzeDecisionSensitivity,
  type TornadoBar,
} from "@/lib/sensitivity";

function formatDollars(v: number): string {
  if (v < 0)
    return `-$${Math.abs(v).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
  return `$${v.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

function TornadoChart({
  data,
  baseProfit,
}: {
  data: TornadoBar[];
  baseProfit: number;
}) {
  const chartData = data.map((bar) => ({
    name: bar.activityName,
    low: Math.round(bar.profitAtLow - baseProfit),
    high: Math.round(bar.profitAtHigh - baseProfit),
    lowAbs: Math.round(bar.profitAtLow),
    highAbs: Math.round(bar.profitAtHigh),
    range: Math.round(bar.range),
    color: bar.color,
    lowLabel: `${bar.lowHours.toFixed(0)}h`,
    highLabel: `${bar.highHours.toFixed(0)}h`,
  }));

  return (
    <div className="space-y-2">
      {chartData.map((item) => {
        const maxRange = Math.max(...chartData.map((d) => d.range));
        const barWidth = maxRange > 0 ? (item.range / maxRange) * 100 : 0;

        return (
          <div key={item.name} className="flex items-center gap-3">
            <div className="w-40 text-xs text-surface-400 text-right flex-shrink-0">
              {item.name}
            </div>
            <div className="flex-1 relative h-7">
              <div className="absolute inset-0 flex items-center">
                <div
                  className="h-5 rounded-md opacity-80"
                  style={{
                    width: `${barWidth}%`,
                    backgroundColor: item.color,
                    minWidth: barWidth > 0 ? "4px" : "0",
                  }}
                />
              </div>
            </div>
            <div className="w-20 text-xs font-mono text-surface-400 flex-shrink-0">
              {formatDollars(item.range)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function StrategySection() {
  const [selectedSg, setSelectedSg] = useState("sg1");
  const [selectedActivity, setSelectedActivity] = useState("listBuilding");

  const tornadoData = useMemo(
    () => generateTornadoData(selectedSg, 0.5),
    [selectedSg]
  );
  const baseProfit = tornadoData[0]?.profitAtBase ?? 0;

  const sensitivityDetail = useMemo(
    () => runSensitivityForActivity(selectedSg, selectedActivity, 30),
    [selectedSg, selectedActivity]
  );

  const decisionSensitivity = useMemo(() => analyzeDecisionSensitivity(), []);

  const sg1Flips = decisionSensitivity.filter(
    (d) => d.gatheringId === "sg1" && d.hoursToFlipDecision !== null
  );

  return (
    <section
      id="strategy"
      className="border-t border-surface-800 bg-surface-900/30"
    >
      <div className="section-container">
        <div className="mb-12">
          <div className="badge bg-violet-500/10 text-violet-400 border border-violet-500/20 mb-4">
            Question 4
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Strategic Recommendations
          </h2>
          <p className="text-surface-400 max-w-3xl text-lg">
            Beyond answering &quot;which gatherings to accept,&quot; TDABC
            becomes a management tool when combined with sensitivity analysis —
            revealing where to focus measurement, automation, and hiring.
          </p>
        </div>

        {/* Tornado chart */}
        <div className="card mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
            <div>
              <h3 className="text-lg font-semibold text-white mb-1">
                Sensitivity Tornado: Which Activities Drive Profit?
              </h3>
              <p className="text-sm text-surface-400">
                Varying each activity&apos;s hours &plusmn;50% from baseline.
                Wider bars = more impact on profitability.
              </p>
            </div>
            <div className="flex gap-2">
              {SMART_GATHERINGS.map((sg) => (
                <button
                  key={sg.id}
                  onClick={() => {
                    setSelectedSg(sg.id);
                    const td = generateTornadoData(sg.id, 0.5);
                    if (td.length > 0) setSelectedActivity(td[0].activityId);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    selectedSg === sg.id
                      ? "text-white"
                      : "text-surface-400 bg-surface-800 hover:bg-surface-700"
                  }`}
                  style={
                    selectedSg === sg.id
                      ? { backgroundColor: sg.color }
                      : undefined
                  }
                >
                  {sg.shortName}
                </button>
              ))}
            </div>
          </div>
          <TornadoChart data={tornadoData} baseProfit={baseProfit} />
          <div className="mt-4 text-xs text-surface-500 text-center">
            Base profit: {formatDollars(baseProfit)} | Impact range shows
            absolute change from &plusmn;50% hour variation
          </div>
        </div>

        {/* Detailed sensitivity line chart */}
        <div className="card mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
            <div>
              <h3 className="text-lg font-semibold text-white mb-1">
                Profit vs. Hours: Where Does the Decision Flip?
              </h3>
              <p className="text-sm text-surface-400">
                Explore how changing any single activity&apos;s hours affects
                profitability. The break-even line shows where profit hits zero.
              </p>
            </div>
            <select
              value={selectedActivity}
              onChange={(e) => setSelectedActivity(e.target.value)}
              className="bg-surface-800 border border-surface-700 rounded-lg px-3 py-1.5 text-xs text-white"
            >
              {tornadoData.map((t) => (
                <option key={t.activityId} value={t.activityId}>
                  {t.activityName}
                </option>
              ))}
            </select>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sensitivityDetail.points}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis
                  dataKey="parameterValue"
                  stroke="#94a3b8"
                  fontSize={11}
                  label={{
                    value: `${sensitivityDetail.activityName} Hours`,
                    position: "insideBottom",
                    offset: -5,
                    fill: "#94a3b8",
                    fontSize: 11,
                  }}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickFormatter={(v: number) =>
                    `$${(v / 1000).toFixed(1)}k`
                  }
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                    fontSize: "13px",
                  }}
                  formatter={(value: number) => [formatDollars(value), "Profit"]}
                  labelFormatter={(v: number) => `${v.toFixed(0)} hours`}
                />
                <ReferenceLine y={0} stroke="#ef4444" strokeDasharray="4 4" />
                {sensitivityDetail.breakEvenHours !== null &&
                  sensitivityDetail.breakEvenHours > 0 && (
                    <ReferenceLine
                      x={sensitivityDetail.breakEvenHours}
                      stroke="#ef4444"
                      strokeDasharray="4 4"
                      label={{
                        value: `Break-even: ${sensitivityDetail.breakEvenHours.toFixed(0)}h`,
                        fill: "#ef4444",
                        fontSize: 10,
                        position: "top",
                      }}
                    />
                  )}
                <ReferenceLine
                  x={sensitivityDetail.baseHours}
                  stroke="#94a3b8"
                  strokeDasharray="2 2"
                  label={{
                    value: `Current: ${sensitivityDetail.baseHours}h`,
                    fill: "#94a3b8",
                    fontSize: 10,
                    position: "top",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="profit"
                  stroke={
                    SMART_GATHERINGS.find((s) => s.id === selectedSg)?.color ??
                    "#3b82f6"
                  }
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Decision sensitivity table */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-white mb-1">
            Decision-Critical Thresholds
          </h3>
          <p className="text-sm text-surface-400 mb-4">
            For SG1 (currently unprofitable): how much would each activity&apos;s hours
            need to <em>decrease</em> to make it break even?
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-700">
                  <th className="text-left py-3 px-4 text-surface-400 font-medium">
                    Activity
                  </th>
                  <th className="text-right py-3 px-4 text-surface-400 font-medium">
                    Current Hours
                  </th>
                  <th className="text-right py-3 px-4 text-surface-400 font-medium">
                    Break-Even Hours
                  </th>
                  <th className="text-right py-3 px-4 text-surface-400 font-medium">
                    Reduction Needed
                  </th>
                  <th className="text-right py-3 px-4 text-surface-400 font-medium">
                    % Change
                  </th>
                </tr>
              </thead>
              <tbody>
                {sg1Flips.map((d) => {
                  const reduction = d.baseHours - (d.hoursToFlipDecision ?? 0);
                  const pctChange =
                    d.baseHours > 0 ? (reduction / d.baseHours) * 100 : 0;
                  return (
                    <tr
                      key={d.activityId}
                      className="border-b border-surface-800"
                    >
                      <td className="py-3 px-4">{d.activityName}</td>
                      <td className="text-right py-3 px-4 font-mono">
                        {d.baseHours}h
                      </td>
                      <td className="text-right py-3 px-4 font-mono text-amber-400">
                        {d.hoursToFlipDecision?.toFixed(1)}h
                      </td>
                      <td className="text-right py-3 px-4 font-mono text-emerald-400">
                        -{reduction.toFixed(1)}h
                      </td>
                      <td className="text-right py-3 px-4 font-mono text-surface-400">
                        -{pctChange.toFixed(0)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Written answer */}
        <div className="card border-l-4 border-l-violet-500">
          <h3 className="text-lg font-semibold text-white mb-3">
            Answer to Question 4
          </h3>
          <div className="text-surface-300 space-y-4 text-sm leading-relaxed">
            <p>
              If David Olk wants to embed TDABC as a regular part of Voray&apos;s
              decision-making, I would offer the following recommendations:
            </p>

            <div>
              <p className="font-semibold text-white mb-1">
                1. Institutionalize TDABC at the Deal Table
              </p>
              <p>
                Every biweekly Deal Table should include a TDABC profitability
                estimate alongside the traditional gross margin. The pricing
                menu already captures the time drivers — the next step is to
                compute capacity cost rates and apply them before accepting
                any gathering. This prevents the team from accepting
                high-revenue but unprofitable events like SG1.
              </p>
            </div>

            <div>
              <p className="font-semibold text-white mb-1">
                2. Focus Automation Investment on List Building
              </p>
              <p>
                The tornado analysis reveals that List Building hours have the
                largest impact on profitability across all gatherings. At
                $45.27/hr with swings of up to 75 hours, this is where
                software automation yields the highest ROI. Olk should
                prioritize building tools that reduce the manual effort of
                compiling guest lists — database search, LinkedIn integration,
                automated email sequencing — as each hour saved here directly
                converts to $45.27 in reduced overhead.
              </p>
            </div>

            <div>
              <p className="font-semibold text-white mb-1">
                3. Invest in the Superhost Network
              </p>
              <p>
                The SG2 case demonstrates the transformative economics of a
                superhost: zero list building hours, minimum guest interaction,
                and only 3 hours of host identification. When hosts bring their
                own networks and manage guest interaction, overhead drops from
                $10,900+ (SG1) to $1,200 (SG2). Every superhost recruited is
                essentially a capacity multiplier — Olk should treat superhost
                cultivation as a strategic investment, not just a nice-to-have.
              </p>
            </div>

            <div>
              <p className="font-semibold text-white mb-1">
                4. Add a Capacity Planning Layer
              </p>
              <p>
                The capacity constraint in Host Identification (only 70
                hrs/week) is the binding constraint for growth. Olk should
                consider hiring a third Host Identification employee when the
                pipeline consistently exceeds capacity. At $66,716/year, this
                adds 1,645 hours of annual capacity — enough to support
                roughly 30-40 additional gatherings per year depending on
                mix, likely paying for itself many times over.
              </p>
            </div>

            <div>
              <p className="font-semibold text-white mb-1">
                5. Use Sensitivity Analysis to Improve Estimation
              </p>
              <p>
                Not all time estimates deserve equal measurement effort. The
                sensitivity analysis shows that Venue Interaction hours have
                minimal impact on profitability decisions, while List Building
                and Account Management hours are decision-critical. Olk should
                invest in precise time tracking for high-sensitivity activities
                and accept rougher estimates for low-sensitivity ones — an
                application of the TDABC principle that measurement effort
                should be proportional to decision impact.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
