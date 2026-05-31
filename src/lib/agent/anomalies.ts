import { formatCurrency } from "../utils";
import type { Anomaly, CategorizedTransaction, Category } from "../types";

// Categories whose amounts are fixed/recurring — flagging them produces noise.
const FIXED_CATEGORIES = new Set<Category>([
  "Housing",
  "Utilities",
  "Subscriptions",
  "Income",
]);

function median(nums: number[]) {
  if (nums.length === 0) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

// Median Absolute Deviation — robust to multiple large outliers in one category.
function mad(nums: number[], med: number) {
  if (nums.length === 0) return 0;
  const deviations = nums.map((n) => Math.abs(n - med));
  return median(deviations);
}

function modifiedZ(value: number, med: number, madValue: number) {
  if (madValue === 0) return 0;
  return (0.6745 * (value - med)) / madValue;
}

function severityFor(amount: number): Anomaly["severity"] {
  if (amount >= 1500) return "high";
  if (amount >= 700) return "medium";
  return "low";
}

/**
 * Detects spending anomalies with a robust median/MAD model. Using the median
 * (instead of the mean) means a single huge purchase doesn't mask other
 * outliers in the same category. Sparse categories fall back to a global
 * discretionary baseline so one-off large charges (e.g. a flight) are caught.
 */
export function detectAnomalies(
  transactions: CategorizedTransaction[]
): Anomaly[] {
  const spend = transactions.filter(
    (t) => t.category !== "Income" && t.amount > 0
  );

  const byCategory = new Map<Category, CategorizedTransaction[]>();
  for (const t of spend) {
    const list = byCategory.get(t.category) ?? [];
    list.push(t);
    byCategory.set(t.category, list);
  }

  // Global discretionary baseline (excludes fixed/recurring categories).
  const discretionary = spend.filter((t) => !FIXED_CATEGORIES.has(t.category));
  const globalAmounts = discretionary.map((t) => t.amount);
  const globalMed = median(globalAmounts);
  const globalMad = mad(globalAmounts, globalMed) || globalMed * 0.5 || 1;

  const anomalies: Anomaly[] = [];
  const flagged = new Set<string>();

  for (const [category, list] of byCategory) {
    if (FIXED_CATEGORIES.has(category)) continue;
    const amounts = list.map((t) => t.amount);

    const useCategory = list.length >= 4;
    const med = useCategory ? median(amounts) : globalMed;
    const madValue = useCategory ? mad(amounts, med) || globalMad : globalMad;
    const minAbsolute = useCategory ? 150 : 300;

    for (const t of list) {
      if (flagged.has(t.id)) continue;
      const score = modifiedZ(t.amount, med, madValue);
      const isLargeAbsolute = t.amount >= minAbsolute && t.amount >= med * 1.8;
      if (score >= 3.5 && isLargeAbsolute) {
        flagged.add(t.id);
        anomalies.push({
          transactionId: t.id,
          date: t.date,
          merchant: t.merchant,
          category,
          amount: t.amount,
          severity: severityFor(t.amount),
          score: Math.round(score * 10) / 10,
          reason: `${formatCurrency(t.amount)} at ${t.merchant} is far above the typical ${category.toLowerCase()} spend of ${formatCurrency(
            med
          )} — a clear outlier in your history.`,
        });
      }
    }
  }

  anomalies.sort((a, b) => b.amount - a.amount);
  return anomalies;
}
