import { SMART_GATHERINGS, ACTIVITIES } from "./data";
import {
  calculateCapacityCostRates,
  calculateGatheringProfitability,
} from "./tdabc-engine";
import { evaluateCombination } from "./optimizer";

export interface SensitivityPoint {
  parameterValue: number;
  profit: number;
  margin: number;
  label: string;
}

export interface SensitivityResult {
  gatheringId: string;
  gatheringName: string;
  activityId: string;
  activityName: string;
  baseHours: number;
  baseProfit: number;
  points: SensitivityPoint[];
  impactRange: number;
  breakEvenHours: number | null;
}

export function runSensitivityForActivity(
  gatheringId: string,
  activityId: string,
  steps: number = 20
): SensitivityResult {
  const gathering = SMART_GATHERINGS.find((sg) => sg.id === gatheringId)!;
  const activity = ACTIVITIES.find((a) => a.id === activityId)!;
  const rates = calculateCapacityCostRates();
  const baseHours = gathering.hours[activityId] || 0;
  const baseResult = calculateGatheringProfitability(gathering, rates);

  const maxHours = Math.max(baseHours * 2, 10);
  const points: SensitivityPoint[] = [];

  for (let i = 0; i <= steps; i++) {
    const testHours = (maxHours / steps) * i;
    const modifiedGathering = {
      ...gathering,
      hours: { ...gathering.hours, [activityId]: testHours },
    };
    const result = calculateGatheringProfitability(modifiedGathering, rates);
    points.push({
      parameterValue: testHours,
      profit: result.tdabcProfit,
      margin: result.tdabcMargin,
      label: `${testHours.toFixed(0)} hrs`,
    });
  }

  const rate = rates.find((r) => r.activity.id === activityId)!;
  const profitAtZeroExtraHours =
    gathering.price -
    gathering.directMaterialCost -
    gathering.directLaborCost -
    rates.reduce((sum, r) => {
      if (r.activity.id === activityId) return sum;
      return sum + (gathering.hours[r.activity.id] || 0) * r.ratePerHour;
    }, 0);
  const breakEvenHours =
    rate.ratePerHour > 0 ? profitAtZeroExtraHours / rate.ratePerHour : null;

  const profits = points.map((p) => p.profit);
  const impactRange = Math.max(...profits) - Math.min(...profits);

  return {
    gatheringId,
    gatheringName: gathering.shortName,
    activityId,
    activityName: activity.name,
    baseHours,
    baseProfit: baseResult.tdabcProfit,
    points,
    impactRange,
    breakEvenHours,
  };
}

export interface TornadoBar {
  activityId: string;
  activityName: string;
  color: string;
  baseHours: number;
  lowHours: number;
  highHours: number;
  profitAtLow: number;
  profitAtHigh: number;
  profitAtBase: number;
  range: number;
}

export function generateTornadoData(
  gatheringId: string,
  variationPct: number = 0.5
): TornadoBar[] {
  const gathering = SMART_GATHERINGS.find((sg) => sg.id === gatheringId)!;
  const rates = calculateCapacityCostRates();
  const baseResult = calculateGatheringProfitability(gathering, rates);

  const bars: TornadoBar[] = ACTIVITIES.filter(
    (a) => (gathering.hours[a.id] || 0) > 0
  ).map((activity) => {
    const baseHours = gathering.hours[activity.id] || 0;
    const lowHours = Math.max(0, baseHours * (1 - variationPct));
    const highHours = baseHours * (1 + variationPct);

    const lowGathering = {
      ...gathering,
      hours: { ...gathering.hours, [activity.id]: lowHours },
    };
    const highGathering = {
      ...gathering,
      hours: { ...gathering.hours, [activity.id]: highHours },
    };

    const profitAtLow = calculateGatheringProfitability(
      lowGathering,
      rates
    ).tdabcProfit;
    const profitAtHigh = calculateGatheringProfitability(
      highGathering,
      rates
    ).tdabcProfit;

    return {
      activityId: activity.id,
      activityName: activity.name,
      color: activity.color,
      baseHours,
      lowHours,
      highHours,
      profitAtLow,
      profitAtHigh,
      profitAtBase: baseResult.tdabcProfit,
      range: Math.abs(profitAtLow - profitAtHigh),
    };
  });

  return bars.sort((a, b) => b.range - a.range);
}

export interface DecisionSensitivity {
  activityId: string;
  activityName: string;
  gatheringId: string;
  gatheringName: string;
  hoursToFlipDecision: number | null;
  direction: "increase" | "decrease";
  baseHours: number;
  currentlyAccepted: boolean;
}

export function analyzeDecisionSensitivity(): DecisionSensitivity[] {
  const rates = calculateCapacityCostRates();
  const results: DecisionSensitivity[] = [];

  for (const sg of SMART_GATHERINGS) {
    const baseResult = calculateGatheringProfitability(sg, rates);
    const isProfitable = baseResult.tdabcProfit > 0;

    for (const activity of ACTIVITIES) {
      const baseHours = sg.hours[activity.id] || 0;
      if (baseHours === 0 && isProfitable) continue;

      const rate = rates.find((r) => r.activity.id === activity.id)!;

      if (isProfitable) {
        const surplusHours = baseResult.tdabcProfit / rate.ratePerHour;
        results.push({
          activityId: activity.id,
          activityName: activity.name,
          gatheringId: sg.id,
          gatheringName: sg.shortName,
          hoursToFlipDecision: baseHours + surplusHours,
          direction: "increase",
          baseHours,
          currentlyAccepted: true,
        });
      } else {
        const deficitHours = Math.abs(baseResult.tdabcProfit) / rate.ratePerHour;
        const neededHours = baseHours - deficitHours;
        results.push({
          activityId: activity.id,
          activityName: activity.name,
          gatheringId: sg.id,
          gatheringName: sg.shortName,
          hoursToFlipDecision: neededHours > 0 ? neededHours : null,
          direction: "decrease",
          baseHours,
          currentlyAccepted: false,
        });
      }
    }
  }

  return results;
}
