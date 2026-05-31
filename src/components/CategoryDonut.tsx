"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { CATEGORY_META } from "@/lib/categories";
import type { CategoryBreakdownItem } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

export function CategoryDonut({
  data,
  totalSpend,
}: {
  data: CategoryBreakdownItem[];
  totalSpend: number;
}) {
  const top = data.slice(0, 6);
  const rest = data.slice(6);
  const chartData =
    rest.length > 0
      ? [
          ...top,
          {
            category: "Other" as const,
            total: rest.reduce((a, b) => a + b.total, 0),
            count: rest.reduce((a, b) => a + b.count, 0),
            percentage: rest.reduce((a, b) => a + b.percentage, 0),
          },
        ]
      : top;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative h-[200px] w-[200px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="total"
              nameKey="category"
              innerRadius={62}
              outerRadius={92}
              paddingAngle={2}
              stroke="none"
            >
              {chartData.map((entry) => (
                <Cell
                  key={entry.category}
                  fill={CATEGORY_META[entry.category].color}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs uppercase tracking-wide text-white/40">
            Total
          </span>
          <span className="text-xl font-semibold">
            {formatCurrency(totalSpend, { compact: true })}
          </span>
        </div>
      </div>

      <div className="w-full space-y-2.5">
        {chartData.map((item) => {
          const meta = CATEGORY_META[item.category];
          return (
            <div key={item.category} className="flex items-center gap-3 text-sm">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: meta.color }}
              />
              <span className="text-white/70">{meta.label}</span>
              <span className="ml-auto font-medium text-white/90">
                {formatCurrency(item.total)}
              </span>
              <span className="w-10 text-right text-xs text-white/40">
                {item.percentage.toFixed(0)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
