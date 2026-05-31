"use client";

import { motion } from "framer-motion";
import {
  Brain,
  Check,
  Loader2,
  ScanSearch,
  Sparkles,
  Tags,
  LineChart,
} from "lucide-react";
import type { AgentStep } from "@/lib/types";

const STAGES = [
  { id: "categorize", label: "Categorize", icon: Tags },
  { id: "anomalies", label: "Detect anomalies", icon: ScanSearch },
  { id: "trends", label: "Analyze trends", icon: LineChart },
  { id: "insights", label: "Generate insights", icon: Sparkles },
] as const;

export function AgentTimeline({
  steps,
  running,
  engine,
}: {
  steps: AgentStep[];
  running: boolean;
  engine?: "llm" | "heuristic";
}) {
  const byId = new Map(steps.map((s) => [s.id, s]));

  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain size={16} className="text-brand-400" />
          <h3 className="text-sm font-semibold text-white/90">
            Agent pipeline
          </h3>
        </div>
        {engine && (
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/60">
            {engine === "llm" ? "LLM reasoner" : "Heuristic engine"}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((stage, i) => {
          const step = byId.get(stage.id);
          const done = !!step && !running;
          const Icon = stage.icon;
          return (
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="relative rounded-xl border border-white/5 bg-white/[0.02] p-3"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                    done
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-brand-500/15 text-brand-400"
                  }`}
                >
                  {running ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : done ? (
                    <Check size={14} />
                  ) : (
                    <Icon size={14} />
                  )}
                </span>
                <span className="text-xs font-medium text-white/80">
                  {stage.label}
                </span>
                {step && !running && (
                  <span className="ml-auto font-mono text-[10px] text-white/35">
                    {step.durationMs}ms
                  </span>
                )}
              </div>
              {step && !running && (
                <p className="mt-2 text-[11px] leading-relaxed text-white/45">
                  {step.description}
                </p>
              )}
              {i < STAGES.length - 1 && (
                <span className="absolute -right-2 top-1/2 hidden h-px w-3 -translate-y-1/2 bg-white/10 lg:block" />
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
