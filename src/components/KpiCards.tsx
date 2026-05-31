"use client";

import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  PiggyBank,
  Receipt,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { CATEGORY_META } from "@/lib/categories";
import type { Summary, TrendReport } from "@/lib/types";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";

interface KpiCardsProps {
  summary: Summary;
  trends: TrendReport;
}

export function KpiCards({ summary, trends }: KpiCardsProps) {
  const topMeta = summary.topCategory
    ? CATEGORY_META[summary.topCategory]
    : null;

  const cards = [
    {
      label: "Total Spend",
      value: formatCurrency(summary.totalSpend),
      sub: `${formatCurrency(summary.avgMonthlySpend)}/mo avg`,
      icon: Wallet,
      accent: "#818cf8",
      delta: {
        value: trends.momChangePercent,
        positiveIsGood: false,
      },
    },
    {
      label: "Total Income",
      value: formatCurrency(summary.totalIncome),
      sub: `Net ${formatCurrency(summary.net)}`,
      icon: TrendingUp,
      accent: "#34d399",
      delta: null,
    },
    {
      label: "Savings Rate",
      value: `${summary.savingsRate}%`,
      sub: summary.savingsRate >= 20 ? "Healthy" : "Room to improve",
      icon: PiggyBank,
      accent: "#22d3ee",
      delta: null,
    },
    {
      label: "Top Category",
      value: summary.topCategory ?? "—",
      sub: `${formatCurrency(summary.topCategoryAmount)} spent`,
      icon: () => (
        <span className="text-lg" aria-hidden>
          {topMeta?.emoji ?? "📊"}
        </span>
      ),
      accent: topMeta?.color ?? "#94a3b8",
      delta: null,
    },
    {
      label: "Transactions",
      value: String(summary.transactionCount),
      sub: `${summary.anomalyCount} flagged anomal${
        summary.anomalyCount === 1 ? "y" : "ies"
      }`,
      icon: Receipt,
      accent: "#fb923c",
      delta: null,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
      {cards.map((card, i) => {
        const Icon = card.icon;
        const delta = card.delta;
        const isUp = delta ? delta.value > 0 : false;
        const good = delta
          ? delta.positiveIsGood
            ? isUp
            : !isUp
          : false;
        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.4, ease: "easeOut" }}
            className="glass glass-hover rounded-2xl p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wide text-white/45">
                {card.label}
              </span>
              <span
                className="flex h-8 w-8 items-center justify-center rounded-lg"
                style={{
                  backgroundColor: `${card.accent}1f`,
                  color: card.accent,
                }}
              >
                <Icon size={16} />
              </span>
            </div>
            <div className="mt-3 text-2xl font-semibold tracking-tight">
              {card.value}
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs text-white/45">
              {delta && (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 font-medium",
                    good ? "text-emerald-400" : "text-rose-400"
                  )}
                >
                  {isUp ? (
                    <ArrowUpRight size={12} />
                  ) : (
                    <ArrowDownRight size={12} />
                  )}
                  {formatPercent(delta.value)}
                </span>
              )}
              <span className="truncate">{card.sub}</span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
