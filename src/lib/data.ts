export const HOURS_PER_DAY = 7;
export const DAYS_PER_YEAR = 235;
export const HOURS_PER_YEAR = HOURS_PER_DAY * DAYS_PER_YEAR; // 1,645
export const WEEKS_PER_YEAR = DAYS_PER_YEAR / 5; // 47
export const HOURS_PER_WEEK = HOURS_PER_DAY * 5; // 35

export const TRADITIONAL_OVERHEAD_RATE = 1.85; // 185% of direct labor

export interface Activity {
  id: string;
  name: string;
  employees: number;
  avgSalary: number;
  color: string;
  colorLight: string;
}

export interface SmartGathering {
  id: string;
  name: string;
  shortName: string;
  description: string;
  price: number;
  directMaterialCost: number;
  directLaborCost: number;
  hours: Record<string, number>;
  color: string;
  colorLight: string;
  highlights: string[];
}

export const ACTIVITIES: Activity[] = [
  {
    id: "hostId",
    name: "Host Identification",
    employees: 2,
    avgSalary: 66716,
    color: "#f59e0b",
    colorLight: "#fcd34d",
  },
  {
    id: "venue",
    name: "Venue Interaction",
    employees: 1,
    avgSalary: 48568,
    color: "#06b6d4",
    colorLight: "#67e8f9",
  },
  {
    id: "listBuilding",
    name: "List Building",
    employees: 3,
    avgSalary: 74464,
    color: "#8b5cf6",
    colorLight: "#c4b5fd",
  },
  {
    id: "guestInteraction",
    name: "Guest Interaction",
    employees: 3,
    avgSalary: 93886,
    color: "#f97316",
    colorLight: "#fdba74",
  },
  {
    id: "accountMgmt",
    name: "Account Management",
    employees: 3,
    avgSalary: 83911,
    color: "#ec4899",
    colorLight: "#f9a8d4",
  },
];

export const SMART_GATHERINGS: SmartGathering[] = [
  {
    id: "sg1",
    name: "SG1: HR in San Francisco",
    shortName: "SG1",
    description:
      "A fast-growing recruitment firm wants to meet chief HR officers of companies with 1,000+ employees. New market, new venue, community-referral host, two list-building rounds required.",
    price: 15000,
    directMaterialCost: 1642,
    directLaborCost: 3946,
    hours: {
      hostId: 45,
      venue: 10,
      listBuilding: 75,
      guestInteraction: 50,
      accountMgmt: 50,
    },
    color: "#f43f5e",
    colorLight: "#fda4af",
    highlights: [
      "New SF market — no established venue",
      "Host via community referrals (45 hrs)",
      "Two list-building rounds needed (75 hrs)",
      "Maximum guest interaction (50 hrs)",
      "Maximum account management (50 hrs)",
    ],
  },
  {
    id: "sg2",
    name: "SG2: Repeat Customer in NYC",
    shortName: "SG2",
    description:
      "A long-time enterprise software customer on their 5th gathering. Superhost who builds the entire guest list. Existing venue. Minimal overhead across all activities.",
    price: 8833,
    directMaterialCost: 1520,
    directLaborCost: 2401,
    hours: {
      hostId: 3,
      venue: 1,
      listBuilding: 0,
      guestInteraction: 10,
      accountMgmt: 10,
    },
    color: "#10b981",
    colorLight: "#6ee7b7",
    highlights: [
      "5th gathering for this customer",
      "Superhost builds entire guest list (0 hrs)",
      "Existing venue — just confirm date (1 hr)",
      "Minimum guest interaction (10 hrs)",
      "Minimum account management (10 hrs)",
    ],
  },
  {
    id: "sg3",
    name: "SG3: Sports CMO in NYC",
    shortName: "SG3",
    description:
      "A payment processor wants to meet CMOs of 1,000+ employee companies, hosted by a MLB team's head of marketing. Intern has a personal connection. Vegan venue constraint.",
    price: 16500,
    directMaterialCost: 4224,
    directLaborCost: 2274,
    hours: {
      hostId: 25,
      venue: 9,
      listBuilding: 25,
      guestInteraction: 10,
      accountMgmt: 40,
    },
    color: "#3b82f6",
    colorLight: "#93c5fd",
    highlights: [
      "MLB CMO host — intern connection (25 hrs)",
      "Vegan venue required — new search (9 hrs)",
      "Single list round — name recognition (25 hrs)",
      "Minimum guest interaction (10 hrs)",
      "Heavy account management (40 hrs)",
    ],
  },
];
