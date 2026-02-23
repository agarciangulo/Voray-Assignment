import { SMART_GATHERINGS, ACTIVITIES, HOURS_PER_WEEK } from "./data";
import {
  calculateCapacityCostRates,
  calculateGatheringProfitability,
  type GatheringProfitability,
} from "./tdabc-engine";

export interface CapacityUsage {
  activityId: string;
  activityName: string;
  used: number;
  available: number;
  utilization: number;
  isOverCapacity: boolean;
  color: string;
}

export interface Combination {
  id: string;
  gatheringIds: string[];
  gatheringNames: string[];
  profitabilities: GatheringProfitability[];
  totalRevenue: number;
  totalTdabcProfit: number;
  totalTraditionalProfit: number;
  capacityUsage: CapacityUsage[];
  isFeasible: boolean;
  bindingConstraints: string[];
  totalHours: number;
}

export function evaluateCombination(
  gatheringIds: string[]
): Combination {
  const rates = calculateCapacityCostRates();
  const selected = SMART_GATHERINGS.filter((sg) =>
    gatheringIds.includes(sg.id)
  );
  const profitabilities = selected.map((sg) =>
    calculateGatheringProfitability(sg, rates)
  );

  const totalRevenue = profitabilities.reduce((s, p) => s + p.price, 0);
  const totalTdabcProfit = profitabilities.reduce(
    (s, p) => s + p.tdabcProfit,
    0
  );
  const totalTraditionalProfit = profitabilities.reduce(
    (s, p) => s + p.traditionalProfit,
    0
  );
  const totalHours = profitabilities.reduce((s, p) => s + p.totalHours, 0);

  const capacityUsage: CapacityUsage[] = ACTIVITIES.map((activity) => {
    const used = selected.reduce(
      (s, sg) => s + (sg.hours[activity.id] || 0),
      0
    );
    const available = activity.employees * HOURS_PER_WEEK;
    const utilization = used / available;
    return {
      activityId: activity.id,
      activityName: activity.name,
      used,
      available,
      utilization,
      isOverCapacity: used > available,
      color: activity.color,
    };
  });

  const bindingConstraints = capacityUsage
    .filter((cu) => cu.isOverCapacity)
    .map((cu) => cu.activityName);

  return {
    id: gatheringIds.sort().join("+"),
    gatheringIds,
    gatheringNames: selected.map((sg) => sg.shortName),
    profitabilities,
    totalRevenue,
    totalTdabcProfit,
    totalTraditionalProfit,
    capacityUsage,
    isFeasible: bindingConstraints.length === 0,
    bindingConstraints,
    totalHours,
  };
}

export function enumerateAllCombinations(): Combination[] {
  const ids = SMART_GATHERINGS.map((sg) => sg.id);
  const combos: Combination[] = [];

  for (let mask = 1; mask < 1 << ids.length; mask++) {
    const selected: string[] = [];
    for (let i = 0; i < ids.length; i++) {
      if (mask & (1 << i)) selected.push(ids[i]);
    }
    combos.push(evaluateCombination(selected));
  }

  return combos.sort((a, b) => {
    if (a.isFeasible !== b.isFeasible) return a.isFeasible ? -1 : 1;
    return b.totalTdabcProfit - a.totalTdabcProfit;
  });
}

export function findOptimalCombination(): Combination {
  const all = enumerateAllCombinations();
  const feasible = all.filter((c) => c.isFeasible);
  return feasible.reduce((best, c) =>
    c.totalTdabcProfit > best.totalTdabcProfit ? c : best
  );
}
