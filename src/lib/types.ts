export type Category =
  | "Income"
  | "Housing"
  | "Groceries"
  | "Dining"
  | "Transportation"
  | "Utilities"
  | "Subscriptions"
  | "Shopping"
  | "Entertainment"
  | "Health"
  | "Travel"
  | "Other";

export interface RawTransaction {
  id: string;
  date: string; // ISO date string
  merchant: string;
  description: string;
  amount: number; // positive = money out (spend), negative = money in (income)
}

export interface CategorizedTransaction extends RawTransaction {
  category: Category;
  confidence: number; // 0..1
}

export interface Anomaly {
  transactionId: string;
  date: string;
  merchant: string;
  category: Category;
  amount: number;
  severity: "high" | "medium" | "low";
  score: number; // z-score
  reason: string;
}

export interface MonthlyPoint {
  month: string; // e.g. "Jan 2026"
  monthKey: string; // e.g. "2026-01"
  spend: number;
  income: number;
  net: number;
}

export interface CategoryBreakdownItem {
  category: Category;
  total: number;
  count: number;
  percentage: number;
}

export interface CategoryTrend {
  category: Category;
  changePercent: number;
  direction: "up" | "down" | "flat";
  current: number;
  previous: number;
}

export interface TrendReport {
  monthly: MonthlyPoint[];
  categoryBreakdown: CategoryBreakdownItem[];
  categoryTrends: CategoryTrend[];
  momChangePercent: number; // month-over-month spend change
}

export interface Insight {
  id: string;
  title: string;
  detail: string;
  tone: "positive" | "warning" | "neutral";
}

export interface Summary {
  totalSpend: number;
  totalIncome: number;
  net: number;
  avgMonthlySpend: number;
  transactionCount: number;
  topCategory: Category | null;
  topCategoryAmount: number;
  anomalyCount: number;
  savingsRate: number; // percentage of income saved
}

export interface AgentStep {
  id: string;
  label: string;
  description: string;
  durationMs: number;
}

export interface AnalysisResult {
  summary: Summary;
  categorized: CategorizedTransaction[];
  anomalies: Anomaly[];
  trends: TrendReport;
  insights: Insight[];
  steps: AgentStep[];
  engine: "llm" | "heuristic";
  generatedAt: string;
}
