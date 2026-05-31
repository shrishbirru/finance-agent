"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import type { Insight } from "@/lib/types";

const TONE_STYLES: Record<
  Insight["tone"],
  { icon: typeof Sparkles; color: string; bg: string }
> = {
  positive: { icon: CheckCircle2, color: "#34d399", bg: "rgba(52,211,153,0.12)" },
  warning: { icon: TrendingUp, color: "#fbbf24", bg: "rgba(251,191,36,0.12)" },
  neutral: { icon: TrendingDown, color: "#818cf8", bg: "rgba(129,140,248,0.12)" },
};

export function InsightsPanel({ insights }: { insights: Insight[] }) {
  return (
    <div className="space-y-3">
      {insights.map((insight, i) => {
        const tone = TONE_STYLES[insight.tone];
        const Icon = tone.icon;
        return (
          <motion.div
            key={insight.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.07, duration: 0.4 }}
            className="flex gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3.5"
          >
            <span
              className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
              style={{ backgroundColor: tone.bg, color: tone.color }}
            >
              <Icon size={15} />
            </span>
            <div>
              <p className="text-sm font-medium text-white/90">
                {insight.title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-white/55">
                {insight.detail}
              </p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
