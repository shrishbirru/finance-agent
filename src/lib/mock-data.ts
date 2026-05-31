import type { RawTransaction } from "./types";

// Small seeded PRNG (mulberry32) so the generated dataset is stable and curated.
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface MerchantSpec {
  name: string;
  description: string;
  min: number;
  max: number;
}

const VARIABLE_MERCHANTS: MerchantSpec[] = [
  { name: "Whole Foods Market", description: "Grocery purchase", min: 35, max: 140 },
  { name: "Trader Joe's", description: "Grocery purchase", min: 22, max: 95 },
  { name: "Costco Wholesale", description: "Warehouse groceries", min: 80, max: 260 },
  { name: "Starbucks", description: "Coffee", min: 5, max: 18 },
  { name: "Chipotle", description: "Lunch", min: 11, max: 27 },
  { name: "Sweetgreen", description: "Lunch", min: 13, max: 24 },
  { name: "Uber Eats", description: "Food delivery", min: 18, max: 48 },
  { name: "The Local Bistro", description: "Dinner", min: 35, max: 120 },
  { name: "Uber", description: "Ride", min: 9, max: 38 },
  { name: "Lyft", description: "Ride", min: 8, max: 34 },
  { name: "Shell", description: "Fuel", min: 32, max: 68 },
  { name: "Amazon", description: "Online order", min: 12, max: 180 },
  { name: "Target", description: "Household goods", min: 20, max: 130 },
  { name: "Best Buy", description: "Electronics", min: 25, max: 320 },
  { name: "Nike", description: "Apparel", min: 40, max: 160 },
  { name: "AMC Theatres", description: "Movie tickets", min: 15, max: 55 },
  { name: "Steam", description: "Game purchase", min: 10, max: 60 },
  { name: "CVS Pharmacy", description: "Pharmacy", min: 8, max: 65 },
  { name: "City Parking", description: "Parking", min: 6, max: 28 },
];

// merchant -> category hint is intentionally NOT stored here.
// The agent infers categories so categorization is part of the pipeline.

const RECURRING: { spec: MerchantSpec; dayOfMonth: number }[] = [
  { spec: { name: "Greystar Apartments", description: "Monthly rent", min: 2150, max: 2150 }, dayOfMonth: 1 },
  { spec: { name: "Pacific Gas & Electric", description: "Electricity bill", min: 95, max: 165 }, dayOfMonth: 7 },
  { spec: { name: "Comcast Xfinity", description: "Internet service", min: 79, max: 79 }, dayOfMonth: 9 },
  { spec: { name: "T-Mobile", description: "Phone plan", min: 70, max: 70 }, dayOfMonth: 12 },
  { spec: { name: "Netflix", description: "Streaming subscription", min: 22.99, max: 22.99 }, dayOfMonth: 4 },
  { spec: { name: "Spotify", description: "Music subscription", min: 11.99, max: 11.99 }, dayOfMonth: 5 },
  { spec: { name: "Planet Fitness", description: "Gym membership", min: 24.99, max: 24.99 }, dayOfMonth: 15 },
  { spec: { name: "iCloud+", description: "Cloud storage", min: 2.99, max: 2.99 }, dayOfMonth: 18 },
];

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * Generates ~6 months of realistic raw transactions ending at the reference date.
 * A handful of anomalies are deliberately planted so the agent has something to find.
 */
export function generateTransactions(reference = new Date()): RawTransaction[] {
  const rand = mulberry32(20260531);
  const txns: RawTransaction[] = [];
  let counter = 0;
  const id = () => `txn_${(++counter).toString().padStart(4, "0")}`;

  const monthsBack = 6;
  const start = new Date(reference.getFullYear(), reference.getMonth() - (monthsBack - 1), 1);

  // anomalies keyed by "monthIndex" -> spec
  const plantedAnomalies: Record<number, MerchantSpec> = {
    1: { name: "Apple Store", description: "MacBook Pro purchase", min: 2499, max: 2499 },
    3: { name: "Delta Air Lines", description: "Flights to Tokyo", min: 1840, max: 1840 },
    4: { name: "Pottery Barn", description: "Sofa purchase", min: 1290, max: 1290 },
  };

  for (let m = 0; m < monthsBack; m++) {
    const monthDate = new Date(start.getFullYear(), start.getMonth() + m, 1);
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const isCurrentMonth = monthKey(monthDate) === monthKey(reference);
    const lastDay = isCurrentMonth ? Math.min(reference.getDate(), daysInMonth) : daysInMonth;

    // Salary: twice a month (income is negative amount)
    for (const payDay of [1, 15]) {
      if (payDay <= lastDay) {
        txns.push({
          id: id(),
          date: new Date(year, month, payDay).toISOString().slice(0, 10),
          merchant: "Acme Corp Payroll",
          description: "Salary deposit",
          amount: -3450,
        });
      }
    }

    // Recurring bills
    for (const r of RECURRING) {
      if (r.dayOfMonth <= lastDay) {
        const amt = r.spec.min + rand() * (r.spec.max - r.spec.min);
        txns.push({
          id: id(),
          date: new Date(year, month, r.dayOfMonth).toISOString().slice(0, 10),
          merchant: r.spec.name,
          description: r.spec.description,
          amount: round2(amt),
        });
      }
    }

    // Variable daily-ish spending: ~1-3 transactions on most days
    for (let day = 1; day <= lastDay; day++) {
      const txnsToday = rand() < 0.55 ? Math.floor(rand() * 3) : 0;
      for (let k = 0; k < txnsToday; k++) {
        const spec = VARIABLE_MERCHANTS[Math.floor(rand() * VARIABLE_MERCHANTS.length)];
        const amt = spec.min + rand() * (spec.max - spec.min);
        txns.push({
          id: id(),
          date: new Date(year, month, day).toISOString().slice(0, 10),
          merchant: spec.name,
          description: spec.description,
          amount: round2(amt),
        });
      }
    }

    // Planted anomaly for this month index
    const anomaly = plantedAnomalies[m];
    if (anomaly) {
      const day = Math.min(10 + Math.floor(rand() * 15), lastDay);
      txns.push({
        id: id(),
        date: new Date(year, month, day).toISOString().slice(0, 10),
        merchant: anomaly.name,
        description: anomaly.description,
        amount: round2(anomaly.min),
      });
    }
  }

  txns.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return txns;
}
