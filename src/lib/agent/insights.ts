import { formatCurrency, formatPercent } from "../utils";
import type {
  Anomaly,
  Insight,
  Summary,
  TrendReport,
} from "../types";

export function buildHeuristicInsights(
  summary: Summary,
  trends: TrendReport,
  anomalies: Anomaly[]
): Insight[] {
  const insights: Insight[] = [];

  // Savings rate insight
  if (summary.totalIncome > 0) {
    const tone =
      summary.savingsRate >= 20
        ? "positive"
        : summary.savingsRate >= 0
          ? "neutral"
          : "warning";
    insights.push({
      id: "savings",
      title:
        summary.savingsRate >= 20
          ? `Strong savings rate of ${summary.savingsRate}%`
          : summary.savingsRate >= 0
            ? `Saving ${summary.savingsRate}% of income`
            : `Spending exceeds income by ${Math.abs(summary.savingsRate)}%`,
      detail: `You earned ${formatCurrency(
        summary.totalIncome
      )} and spent ${formatCurrency(summary.totalSpend)} over the period, leaving a net of ${formatCurrency(
        summary.net
      )}.`,
      tone,
    });
  }

  // Top category
  if (summary.topCategory) {
    const share = trends.categoryBreakdown[0]?.percentage ?? 0;
    insights.push({
      id: "top-category",
      title: `${summary.topCategory} is your largest expense`,
      detail: `${formatCurrency(
        summary.topCategoryAmount
      )} (${share.toFixed(0)}% of total spend) went to ${summary.topCategory.toLowerCase()}.`,
      tone: "neutral",
    });
  }

  // Month-over-month
  if (trends.monthly.length >= 2) {
    const tone =
      trends.momChangePercent > 10
        ? "warning"
        : trends.momChangePercent < -5
          ? "positive"
          : "neutral";
    insights.push({
      id: "mom",
      title: `Spending is ${
        trends.momChangePercent > 0 ? "up" : "down"
      } ${formatPercent(trends.momChangePercent)} month-over-month`,
      detail: `Last month you spent ${formatCurrency(
        trends.monthly[trends.monthly.length - 1].spend
      )} versus ${formatCurrency(
        trends.monthly[trends.monthly.length - 2].spend
      )} the month before.`,
      tone,
    });
  }

  // Biggest category mover
  const mover = trends.categoryTrends.find((t) => t.direction !== "flat");
  if (mover) {
    insights.push({
      id: "mover",
      title: `${mover.category} spend ${
        mover.direction === "up" ? "jumped" : "dropped"
      } ${formatPercent(mover.changePercent)}`,
      detail: `${mover.category} went from ${formatCurrency(
        mover.previous
      )} to ${formatCurrency(mover.current)} compared with the prior month.`,
      tone: mover.direction === "up" ? "warning" : "positive",
    });
  }

  // Anomalies
  if (anomalies.length > 0) {
    const top = anomalies[0];
    insights.push({
      id: "anomaly",
      title: `${anomalies.length} unusual transaction${
        anomalies.length > 1 ? "s" : ""
      } detected`,
      detail: `The most notable is ${formatCurrency(top.amount)} at ${
        top.merchant
      } — well outside your normal ${top.category.toLowerCase()} pattern.`,
      tone: "warning",
    });
  }

  return insights;
}

/**
 * Optional LLM-powered insights. Used only when OPENAI_API_KEY is set.
 * Falls back to heuristics on any error so the app always works.
 */
export async function buildLLMInsights(
  summary: Summary,
  trends: TrendReport,
  anomalies: Anomaly[]
): Promise<Insight[] | null> {
  if (!process.env.OPENAI_API_KEY) return null;

  try {
    const { ChatOpenAI } = await import("@langchain/openai");
    const model = new ChatOpenAI({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      temperature: 0.4,
    });

    const payload = {
      summary,
      monthly: trends.monthly,
      categoryBreakdown: trends.categoryBreakdown.slice(0, 6),
      categoryTrends: trends.categoryTrends.slice(0, 5),
      anomalies: anomalies.slice(0, 4),
    };

    const system =
      "You are a sharp, encouraging personal-finance analyst. Given JSON spending data, " +
      "return 4-5 concise, specific insights. Respond ONLY with a JSON array of objects " +
      'with keys: "title" (max 8 words), "detail" (one sentence, cite real numbers), and ' +
      '"tone" (one of "positive", "warning", "neutral"). No markdown, no prose outside JSON.';

    const res = await model.invoke([
      { role: "system", content: system },
      { role: "user", content: JSON.stringify(payload) },
    ]);

    const text = typeof res.content === "string" ? res.content : "";
    const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(cleaned) as Array<{
      title: string;
      detail: string;
      tone: Insight["tone"];
    }>;

    return parsed.slice(0, 5).map((p, i) => ({
      id: `llm-${i}`,
      title: p.title,
      detail: p.detail,
      tone: ["positive", "warning", "neutral"].includes(p.tone)
        ? p.tone
        : "neutral",
    }));
  } catch (err) {
    console.error("LLM insight generation failed, using heuristics:", err);
    return null;
  }
}
