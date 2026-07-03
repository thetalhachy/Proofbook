"use client";

import { memo, useMemo } from "react";
import { ThinkingEvent } from "@/types";
import { cn } from "@/lib/utils";

interface ReasoningPathProps {
  events: ThinkingEvent[];
}

export const ReasoningPath = memo(function ReasoningPath({ events }: ReasoningPathProps) {
  const steps = useMemo(() => {
    return events.map((ev) => ({
      ...ev,
      time: new Date(ev.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      gotMilestone: ev.status === "milestone" || ev.type === "solution" || ev.type === "insight" || ev.type === "verification",
    }));
  }, [events]);

  if (steps.length === 0) {
    return (
      <div className="px-6 py-6">
        <div className="font-mono text-[11px] font-medium uppercase tracking-widest text-neutral-400 mb-4">
          Reasoning Path
        </div>
        <p className="font-mono text-[13px] text-neutral-300 dark:text-neutral-600 italic">Waiting for your first input...</p>
      </div>
    );
  }

  return (
    <div className="px-6 py-6">
      <div className="font-mono text-[11px] font-medium uppercase tracking-widest text-neutral-400 mb-4">
        Reasoning Path
      </div>
      <div className="space-y-1">
        {steps.slice(-15).map((step, i) => {
          const isLast = i === Math.min(steps.length, 15) - 1;
          const isMilestone = step.gotMilestone;
          return (
            <div key={step.id} className="flex items-start gap-3 animate-fade-in group" style={{ animationDelay: `${i * 30}ms` }}>
              <div className="flex flex-col items-center gap-0.5">
                <div className={cn(
                  "h-2 w-2 rounded-full ring-2 ring-white dark:ring-neutral-950 shrink-0 mt-0.5 transition-transform group-hover:scale-125",
                  isMilestone ? "bg-emerald-500" : step.type === "hint_requested" ? "bg-amber-500" : "bg-neutral-300 dark:bg-neutral-600"
                )} />
                {!isLast && <div className="w-px h-3 bg-neutral-100 dark:bg-neutral-800" />}
              </div>
              <div className="flex items-baseline gap-3 min-w-0 flex-1">
                <span className="font-mono text-[11px] text-neutral-300 dark:text-neutral-600 tabular-nums shrink-0 w-12">
                  {step.time}
                </span>
                <span className={cn(
                  "font-mono text-[12px] font-medium shrink-0",
                  isMilestone ? "text-emerald-600 dark:text-emerald-400" : step.type === "hint_requested" ? "text-amber-600 dark:text-amber-400" : "text-neutral-500 dark:text-neutral-400"
                )}>
                  {step.label.slice(0, 16)}
                </span>
                {step.description && (
                  <span className="font-mono text-[12px] text-neutral-500 dark:text-neutral-500 truncate">
                    {step.description}
                  </span>
                )}
                <span className="ml-auto shrink-0">
                  {isMilestone && <span className="text-emerald-500 text-[13px]">★</span>}
                  {isLast && !isMilestone && <span className="text-neutral-300 dark:text-neutral-600 text-[11px]">•</span>}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
