"use client";

import { memo } from "react";
import { ThinkingMetrics as TM } from "@/types";
import { formatTime } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface ThinkingMetricsProps {
  metrics: TM;
}

export const ThinkingMetrics = memo(function ThinkingMetrics({ metrics }: ThinkingMetricsProps) {
  const items = [
    { label: "Time",  value: formatTime(metrics.thinkingTime), color: "text-neutral-600 dark:text-neutral-400" },
    { label: "Obs",   value: String(metrics.observationsWritten), color: metrics.observationsWritten > 0 ? "text-accent" : "text-neutral-400" },
    { label: "Hyp",   value: String(metrics.hypothesesGenerated), color: metrics.hypothesesGenerated > 0 ? "text-accent" : "text-neutral-400" },
    { label: "Exp",   value: String(metrics.experimentsTried), color: metrics.experimentsTried > 0 ? "text-accent" : "text-neutral-400" },
    { label: "Steps", value: String(metrics.reasoningSteps), color: metrics.reasoningSteps > 0 ? "text-neutral-600 dark:text-neutral-400" : "text-neutral-400" },
    { label: "Hints", value: String(metrics.hintsRequested), color: metrics.hintsRequested > 0 ? "text-amber-600" : "text-neutral-400" },
    { label: "Reflect", value: metrics.reflectionScore > 0 ? `${metrics.reflectionScore}/5` : "—", color: metrics.reflectionScore > 0 ? "text-violet-500" : "text-neutral-400" },
  ];

  return (
    <div className="flex items-center gap-4 px-6 py-1.5 border-b border-neutral-100 dark:border-neutral-800">
      {items.map((item, i) => (
        <div key={item.label} className="flex items-center gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">{item.label}</span>
          <span className={cn("font-mono text-[12px] tabular-nums", item.color)}>{item.value}</span>
          {i < items.length - 1 && <span className="text-neutral-200 dark:text-neutral-700 text-[9px] ml-0.5">/</span>}
        </div>
      ))}
    </div>
  );
});
