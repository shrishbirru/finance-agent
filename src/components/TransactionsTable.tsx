"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { AlertTriangle } from "lucide-react";
import { CategoryBadge } from "./CategoryBadge";
import type { CategorizedTransaction } from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";

export function TransactionsTable({
  transactions,
  anomalyIds,
}: {
  transactions: CategorizedTransaction[];
  anomalyIds: Set<string>;
}) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? transactions.slice(0, 60) : transactions.slice(0, 8);

  return (
    <div>
      <div className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-white/40">
              <th className="pb-3 font-medium">Merchant</th>
              <th className="pb-3 font-medium">Category</th>
              <th className="hidden pb-3 font-medium sm:table-cell">Date</th>
              <th className="pb-3 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((t) => {
              const isAnomaly = anomalyIds.has(t.id);
              const isIncome = t.amount < 0;
              return (
                <tr
                  key={t.id}
                  className="border-t border-white/5 transition-colors hover:bg-white/[0.03]"
                >
                  <td className="py-2.5 pr-2">
                    <div className="flex items-center gap-2">
                      {isAnomaly && (
                        <AlertTriangle
                          size={13}
                          className="shrink-0 text-amber-400"
                        />
                      )}
                      <div>
                        <div className="font-medium text-white/85">
                          {t.merchant}
                        </div>
                        <div className="text-xs text-white/40">
                          {t.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 pr-2">
                    <CategoryBadge category={t.category} />
                  </td>
                  <td className="hidden py-2.5 pr-2 text-white/50 sm:table-cell">
                    {format(parseISO(t.date), "MMM d")}
                  </td>
                  <td
                    className={cn(
                      "py-2.5 text-right font-medium tabular-nums",
                      isIncome ? "text-emerald-400" : "text-white/85"
                    )}
                  >
                    {isIncome ? "+" : "-"}
                    {formatCurrency(Math.abs(t.amount))}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <button
        onClick={() => setShowAll((s) => !s)}
        className="mt-4 w-full rounded-lg border border-white/10 bg-white/[0.02] py-2 text-xs font-medium text-white/60 transition-colors hover:bg-white/[0.06] hover:text-white/90"
      >
        {showAll ? "Show less" : `Show more (${transactions.length} total)`}
      </button>
    </div>
  );
}
