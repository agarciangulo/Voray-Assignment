import {
  ACTIVITIES,
  HOURS_PER_YEAR,
  HOURS_PER_WEEK,
  TRADITIONAL_OVERHEAD_RATE,
  type Activity,
  type SmartGathering,
} from "./data";

export interface CapacityCostRate {
  activity: Activity;
  totalCost: number;
  totalCapacityHours: number;
  ratePerHour: number;
}

export interface ActivityCost {
  activityId: string;
  activityName: string;
  hours: number;
  costRate: number;
  totalCost: number;
  color: string;
}

export interface GatheringProfitability {
  gathering: SmartGathering;
  price: number;
  directMaterialCost: number;
  directLaborCost: number;
  traditionalOverhead: number;
  traditionalTotalCost: number;
  traditionalProfit: number;
  traditionalMargin: number;
  tdabcActivityCosts: ActivityCost[];
  tdabcOverhead: number;
  tdabcTotalCost: number;
  tdabcProfit: number;
  tdabcMargin: number;
  totalHours: number;
}

export function calculateCapacityCostRates(): CapacityCostRate[] {
  return ACTIVITIES.map((activity) => {
    const totalCost = activity.employees * activity.avgSalary;
    const totalCapacityHours = activity.employees * HOURS_PER_YEAR;
    const ratePerHour = totalCost / totalCapacityHours;
    return { activity, totalCost, totalCapacityHours, ratePerHour };
  });
}

export function calculateGatheringProfitability(
  gathering: SmartGathering,
  rates?: CapacityCostRate[]
): GatheringProfitability {
  const capacityRates = rates || calculateCapacityCostRates();

  const traditionalOverhead =
    gathering.directLaborCost * TRADITIONAL_OVERHEAD_RATE;
  const traditionalTotalCost =
    gathering.directMaterialCost +
    gathering.directLaborCost +
    traditionalOverhead;
  const traditionalProfit = gathering.price - traditionalTotalCost;
  const traditionalMargin = traditionalProfit / gathering.price;

  const tdabcActivityCosts: ActivityCost[] = capacityRates.map((rate) => {
    const hours = gathering.hours[rate.activity.id] || 0;
    return {
      activityId: rate.activity.id,
      activityName: rate.activity.name,
      hours,
      costRate: rate.ratePerHour,
      totalCost: hours * rate.ratePerHour,
      color: rate.activity.color,
    };
  });

  const tdabcOverhead = tdabcActivityCosts.reduce(
    (sum, ac) => sum + ac.totalCost,
    0
  );
  const tdabcTotalCost =
    gathering.directMaterialCost + gathering.directLaborCost + tdabcOverhead;
  const tdabcProfit = gathering.price - tdabcTotalCost;
  const tdabcMargin = tdabcProfit / gathering.price;
  const totalHours = tdabcActivityCosts.reduce(
    (sum, ac) => sum + ac.hours,
    0
  );

  return {
    gathering,
    price: gathering.price,
    directMaterialCost: gathering.directMaterialCost,
    directLaborCost: gathering.directLaborCost,
    traditionalOverhead,
    traditionalTotalCost,
    traditionalProfit,
    traditionalMargin,
    tdabcActivityCosts,
    tdabcOverhead,
    tdabcTotalCost,
    tdabcProfit,
    tdabcMargin,
    totalHours,
  };
}

export interface WeeklyCapacity {
  activityId: string;
  activityName: string;
  availableHours: number;
  color: string;
}

export function getWeeklyCapacity(): WeeklyCapacity[] {
  return ACTIVITIES.map((a) => ({
    activityId: a.id,
    activityName: a.name,
    availableHours: a.employees * HOURS_PER_WEEK,
    color: a.color,
  }));
}
