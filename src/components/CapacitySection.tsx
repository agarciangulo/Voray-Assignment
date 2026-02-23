"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts";
import { SMART_GATHERINGS, ACTIVITIES, HOURS_PER_WEEK } from "@/lib/data";
import { evaluateCombination } from "@/lib/optimizer";

export default function CapacitySection() {
  const allThree = evaluateCombination(["sg1", "sg2", "sg3"]);

  const gaugeData = allThree.capacityUsage.map((cu) => ({
    name: cu.activityName.replace(" ", "\n"),
    shortName: cu.activityName.split(" ")[0],
    used: cu.used,
    available: cu.available,
    utilization: Math.round(cu.utilization * 100),
    isOver: cu.isOverCapacity,
    color: cu.color,
    remaining: Math.max(0, cu.available - cu.used),
    overflow: Math.max(0, cu.used - cu.available),
  }));

  const perGatheringData = ACTIVITIES.map((a) => ({
    name: a.name,
    capacity: a.employees * HOURS_PER_WEEK,
    ...Object.fromEntries(
      SMART_GATHERINGS.map((sg) => [sg.shortName, sg.hours[a.id] || 0])
    ),
    color: a.color,
  }));

  return (
    <section
      id="capacity"
      className="border-t border-surface-800 bg-surface-900/30"
    >
      <div className="section-container">
        <div className="mb-12">
          <div className="badge bg-rose-500/10 text-rose-400 border border-rose-500/20 mb-4">
            Question 2
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            The Capacity Bottleneck
          </h2>
          <p className="text-surface-400 max-w-3xl text-lg">
            Beyond profitability, can Voray even deliver all three gatherings in
            the same week? Capacity analysis reveals a binding constraint the
            team missed.
          </p>
        </div>

        {/* Utilization gauges */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {gaugeData.map((g) => (
            <div
              key={g.name}
              className={`card text-center ${
                g.isOver ? "border-rose-500/50 bg-rose-500/5" : ""
              }`}
            >
              <div
                className="text-3xl font-mono font-bold mb-1"
                style={{ color: g.isOver ? "#f43f5e" : g.color }}
              >
                {g.utilization}%
              </div>
              <div className="text-xs text-surface-400 mb-3">{g.name}</div>
              <div className="w-full bg-surface-700 rounded-full h-2.5">
                <div
                  className="h-2.5 rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, g.utilization)}%`,
                    backgroundColor: g.isOver ? "#f43f5e" : g.color,
                  }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs font-mono">
                <span
                  className={g.isOver ? "text-rose-400" : "text-surface-400"}
                >
                  {g.used}h
                </span>
                <span className="text-surface-500">/ {g.available}h</span>
              </div>
              {g.isOver && (
                <div className="mt-2 badge bg-rose-500/20 text-rose-400 text-[10px]">
                  {g.overflow}h OVER
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Stacked bar by activity */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-white mb-1">
            Hours by Activity &amp; Gathering
          </h3>
          <p className="text-sm text-surface-400 mb-6">
            Each bar shows total demand stacked by gathering, against the weekly
            capacity line. Host Identification exceeds its 70-hour weekly
            capacity by 3 hours.
          </p>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={perGatheringData} barSize={50}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  fontSize={11}
                  interval={0}
                  tick={{ fill: "#94a3b8" }}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={12}
                  label={{
                    value: "Hours",
                    angle: -90,
                    position: "insideLeft",
                    fill: "#94a3b8",
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                    fontSize: "13px",
                  }}
                  formatter={(value: number, name: string) => [
                    `${value} hrs`,
                    name,
                  ]}
                />
                <Bar
                  dataKey="SG1"
                  stackId="demand"
                  fill="#f43f5e"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  dataKey="SG2"
                  stackId="demand"
                  fill="#10b981"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  dataKey="SG3"
                  stackId="demand"
                  fill="#3b82f6"
                  radius={[6, 6, 0, 0]}
                />
                {perGatheringData.map((d, i) => (
                  <ReferenceLine
                    key={i}
                    y={d.capacity}
                    stroke="#ef4444"
                    strokeDasharray="4 4"
                    strokeWidth={0}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-6 mt-4 text-xs text-surface-400 justify-center flex-wrap">
            {SMART_GATHERINGS.map((sg) => (
              <div key={sg.id} className="flex items-center gap-1.5">
                <div
                  className="w-3 h-3 rounded"
                  style={{ backgroundColor: sg.color }}
                />
                {sg.shortName}
              </div>
            ))}
          </div>
        </div>

        {/* Constraint detail */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-white mb-4">
            Constraint Summary
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-700">
                  <th className="text-left py-3 px-4 text-surface-400 font-medium">
                    Activity
                  </th>
                  <th className="text-right py-3 px-4 text-surface-400 font-medium">
                    SG1
                  </th>
                  <th className="text-right py-3 px-4 text-surface-400 font-medium">
                    SG2
                  </th>
                  <th className="text-right py-3 px-4 text-surface-400 font-medium">
                    SG3
                  </th>
                  <th className="text-right py-3 px-4 text-surface-400 font-medium">
                    Total
                  </th>
                  <th className="text-right py-3 px-4 text-surface-400 font-medium">
                    Capacity
                  </th>
                  <th className="text-right py-3 px-4 text-surface-400 font-medium">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {allThree.capacityUsage.map((cu) => (
                  <tr
                    key={cu.activityId}
                    className={`border-b border-surface-800 ${
                      cu.isOverCapacity ? "bg-rose-500/5" : ""
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: cu.color }}
                        />
                        {cu.activityName}
                      </div>
                    </td>
                    {SMART_GATHERINGS.map((sg) => (
                      <td key={sg.id} className="text-right py-3 px-4 font-mono">
                        {sg.hours[cu.activityId] || 0}h
                      </td>
                    ))}
                    <td
                      className={`text-right py-3 px-4 font-mono font-semibold ${
                        cu.isOverCapacity ? "text-rose-400" : "text-white"
                      }`}
                    >
                      {cu.used}h
                    </td>
                    <td className="text-right py-3 px-4 font-mono text-surface-400">
                      {cu.available}h
                    </td>
                    <td className="text-right py-3 px-4">
                      {cu.isOverCapacity ? (
                        <span className="badge bg-rose-500/20 text-rose-400 text-[10px]">
                          OVER BY {cu.used - cu.available}h
                        </span>
                      ) : cu.utilization > 0.9 ? (
                        <span className="badge bg-amber-500/20 text-amber-400 text-[10px]">
                          {Math.round(cu.utilization * 100)}% USED
                        </span>
                      ) : (
                        <span className="badge bg-emerald-500/20 text-emerald-400 text-[10px]">
                          OK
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
        <div className="card border-l-4 border-l-rose-500">
          <h3 className="text-lg font-semibold text-white mb-3">
            Answer to Question 2
          </h3>
          <div className="text-surface-300 space-y-3 text-sm leading-relaxed">
            <p>
              <strong className="text-white">
                Yes — Voray cannot offer all three SmartGatherings in the same
                week.
              </strong>{" "}
              The binding constraint is{" "}
              <strong className="text-rose-400">Host Identification</strong>,
              which has only 70 hours of weekly capacity (2 employees &times; 35
              hrs/week) but the three gatherings require 73 hours combined (SG1:
              45h + SG2: 3h + SG3: 25h), exceeding capacity by 3 hours.
            </p>
            <p>
              Even if Host Identification were resolved, two other activities
              are near critical utilization: <strong>List Building</strong> at
              95% (100h of 105h) and <strong>Account Management</strong> at 95%
              (100h of 105h). Any delay or scope creep in these activities would
              push them over capacity.
            </p>
            <p>
              This capacity analysis underscores a key advantage of TDABC: it
              doesn&apos;t just measure cost, it reveals{" "}
              <strong className="text-white">
                physical constraints on what the organization can deliver
              </strong>
              . The traditional costing system gives no visibility into capacity
              utilization, leaving the team to rely on intuition — which, as the
              case shows, led them to believe they could handle all three.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
