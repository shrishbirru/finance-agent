"use client";

import { motion } from "framer-motion";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { format, parseISO } from "date-fns";
import type { Anomaly } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

const SEVERITY_STYLES: Record<
  Anomaly["severity"],
  { ring: string; text: string; label: string }
> = {
  high: { ring: "border-rose-500/40 bg-rose-500/10", text: "text-rose-300", label: "High" },
  medium: {
    ring: "border-amber-500/40 bg-amber-500/10",
    text: "text-amber-300",
    label: "Medium",
  },
  low: {
    ring: "border-sky-500/40 bg-sky-500/10",
    text: "text-sky-300",
    label: "Low",
  },
};

export function AnomaliesPanel({ anomalies }: { anomalies: Anomaly[] }) {
  if (anomalies.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 py-10 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
          <ShieldCheck size={22} />
        </span>
        <p className="text-sm text-white/60">
          No anomalies detected. Your spending looks consistent.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {anomalies.map((a, i) => {
        const sev = SEVERITY_STYLES[a.severity];
        return (
          <motion.div
            key={a.transactionId}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05, duration: 0.35 }}
            className={`rounded-xl border p-3.5 ${sev.ring}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle size={15} className={sev.text} />
                <span className="text-sm font-medium text-white/90">
                  {a.merchant}
                </span>
              </div>
              <span className={`text-sm font-semibold ${sev.text}`}>
                {formatCurrency(a.amount)}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-white/55">
              {a.reason}
            </p>
            <div className="mt-2 flex items-center gap-2 text-[11px] text-white/40">
              <span
                className={`rounded-full px-1.5 py-0.5 font-medium ${sev.text} ${sev.ring}`}
              >
                {sev.label} severity
              </span>
              <span>{format(parseISO(a.date), "MMM d, yyyy")}</span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
