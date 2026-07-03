"use client";

import { memo, useMemo } from "react";
import { ThinkingEvent, MapNode } from "@/types";
import { cn } from "@/lib/utils";

interface ReasoningPathProps {
  events: ThinkingEvent[];
  mapNodes: MapNode[];
}

export const ReasoningPath = memo(function ReasoningPath({ events, mapNodes }: ReasoningPathProps) {
  const steps = useMemo(() => {
    return events.map((ev) => ({
      ...ev,
      time: new Date(ev.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      gotMilestone: ev.status === "milestone" || ev.type === "solution" || ev.type === "insight" || ev.type === "verification",
    }));
  }, [events]);

  if (steps.length === 0) {
    return (
      <div className="px-4 py-5">
        <div className="font-mono text-[9px] font-medium uppercase tracking-widest text-neutral-400 mb-3">
          Reasoning Path
        </div>
        <div className="flex items-center gap-2 text-neutral-300 dark:text-neutral-600">
          <span className="font-mono text-[10px]">Waiting for your first input...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-5">
      <div className="font-mono text-[9px] font-medium uppercase tracking-widest text-neutral-400 mb-3">
        Reasoning Path
      </div>
      <div className="space-y-1.5">
        {steps.map((step, i) => {
          const isLast = i === steps.length - 1;
          return (
            <div key={step.id} className="flex items-start gap-2.5 animate-in fade-in slide-in-from-left-2 duration-200" style={{ animationDelay: `${i * 30}ms` }}>
              <div className="flex flex-col items-center gap-0.5">
                <div className={cn(
                  "h-1.5 w-1.5 rounded-full ring-1 ring-white dark:ring-neutral-950 shrink-0 mt-1",
                  step.gotMilestone ? "bg-emerald-500" : step.type === "hint_requested" ? "bg-amber-500" : "bg-neutral-400"
                )} />
                {!isLast && <div className="w-px h-3 bg-neutral-200 dark:bg-neutral-700" />}
              </div>
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="font-mono text-[8px] text-neutral-300 dark:text-neutral-600 tabular-nums shrink-0 w-10">
                  {step.time}
                </span>
                <span className="font-mono text-[9px] font-medium text-neutral-500 dark:text-neutral-400 uppercase shrink-0 w-20">
                  {step.label.slice(0, 14)}
                </span>
                <span className="font-mono text-[9px] text-neutral-600 dark:text-neutral-400 truncate">
                  {step.description || ""}
                </span>
                <span className="ml-auto shrink-0">
                  {step.gotMilestone ? <span className="text-emerald-500 text-[9px]">★</span> : isLast ? <span className="text-neutral-300 dark:text-neutral-600 text-[9px]">•</span> : null}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
