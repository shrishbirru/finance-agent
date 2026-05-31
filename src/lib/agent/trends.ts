import { format, parseISO } from "date-fns";
import { SPEND_CATEGORIES } from "../categories";
import type {
  CategorizedTransaction,
  Category,
  CategoryBreakdownItem,
  CategoryTrend,
  MonthlyPoint,
  Summary,
  TrendReport,
} from "../types";

function monthKeyOf(date: string) {
  return date.slice(0, 7); // YYYY-MM
}

export function buildTrends(
  transactions: CategorizedTransaction[]
): TrendReport {
  const monthsMap = new Map<string, MonthlyPoint>();

  for (const t of transactions) {
    const key = monthKeyOf(t.date);
    const existing =
      monthsMap.get(key) ??
      ({
        month: format(parseISO(`${key}-01`), "MMM yyyy"),
        monthKey: key,
        spend: 0,
        income: 0,
        net: 0,
      } satisfies MonthlyPoint);

    if (t.amount < 0) {
      existing.income += Math.abs(t.amount);
    } else {
      existing.spend += t.amount;
    }
    existing.net = existing.income - existing.spend;
    monthsMap.set(key, existing);
  }

  const monthly = Array.from(monthsMap.values()).sort((a, b) =>
    a.monthKey < b.monthKey ? -1 : 1
  );
  monthly.forEach((m) => {
    m.spend = Math.round(m.spend);
    m.income = Math.round(m.income);
    m.net = Math.round(m.net);
  });

  // Category breakdown across the whole period (spend only).
  const totalsByCat = new Map<Category, { total: number; count: number }>();
  let totalSpend = 0;
  for (const t of transactions) {
    if (t.category === "Income" || t.amount <= 0) continue;
    totalSpend += t.amount;
    const cur = totalsByCat.get(t.category) ?? { total: 0, count: 0 };
    cur.total += t.amount;
    cur.count += 1;
    totalsByCat.set(t.category, cur);
  }

  const categoryBreakdown: CategoryBreakdownItem[] = Array.from(
    totalsByCat.entries()
  )
    .map(([category, { total, count }]) => ({
      category,
      total: Math.round(total),
      count,
      percentage: totalSpend > 0 ? (total / totalSpend) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);

  // Category trends: compare last full month vs previous month.
  const categoryTrends: CategoryTrend[] = [];
  if (monthly.length >= 2) {
    const lastKey = monthly[monthly.length - 1].monthKey;
    const prevKey = monthly[monthly.length - 2].monthKey;

    for (const category of SPEND_CATEGORIES) {
      const current = sumCategoryForMonth(transactions, category, lastKey);
      const previous = sumCategoryForMonth(transactions, category, prevKey);
      if (current === 0 && previous === 0) continue;
      const changePercent =
        previous === 0 ? 100 : ((current - previous) / previous) * 100;
      categoryTrends.push({
        category,
        current: Math.round(current),
        previous: Math.round(previous),
        changePercent: Math.round(changePercent),
        direction:
          Math.abs(changePercent) < 5 ? "flat" : changePercent > 0 ? "up" : "down",
      });
    }
    categoryTrends.sort(
      (a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent)
    );
  }

  let momChangePercent = 0;
  if (monthly.length >= 2) {
    const last = monthly[monthly.length - 1].spend;
    const prev = monthly[monthly.length - 2].spend;
    momChangePercent = prev === 0 ? 0 : ((last - prev) / prev) * 100;
  }

  return {
    monthly,
    categoryBreakdown,
    categoryTrends,
    momChangePercent: Math.round(momChangePercent * 10) / 10,
  };
}

function sumCategoryForMonth(
  transactions: CategorizedTransaction[],
  category: Category,
  monthKey: string
) {
  return transactions
    .filter(
      (t) =>
        t.category === category &&
        t.amount > 0 &&
        monthKeyOf(t.date) === monthKey
    )
    .reduce((acc, t) => acc + t.amount, 0);
}

export function buildSummary(
  transactions: CategorizedTransaction[],
  trends: TrendReport,
  anomalyCount: number
): Summary {
  let totalSpend = 0;
  let totalIncome = 0;
  for (const t of transactions) {
    if (t.amount < 0) totalIncome += Math.abs(t.amount);
    else totalSpend += t.amount;
  }

  const monthsCount = Math.max(1, trends.monthly.length);
  const top = trends.categoryBreakdown[0] ?? null;
  const savingsRate =
    totalIncome > 0 ? ((totalIncome - totalSpend) / totalIncome) * 100 : 0;

  return {
    totalSpend: Math.round(totalSpend),
    totalIncome: Math.round(totalIncome),
    net: Math.round(totalIncome - totalSpend),
    avgMonthlySpend: Math.round(totalSpend / monthsCount),
    transactionCount: transactions.length,
    topCategory: top ? top.category : null,
    topCategoryAmount: top ? top.total : 0,
    anomalyCount,
    savingsRate: Math.round(savingsRate * 10) / 10,
  };
}
