"use client";

import { ThinkingEvent } from "@/types";
import { cn } from "@/lib/utils";

const nodeColors: Record<string, string> = {
  started: "bg-neutral-400",
  observation: "bg-accent",
  hypothesis: "bg-accent",
  ai_question: "bg-neutral-300",
  attempt: "bg-neutral-600",
  hint_requested: "bg-hint",
  correction: "bg-success",
  insight: "bg-success",
  solution: "bg-success",
  reflection: "bg-reflection",
};

const nodeLabels: Record<string, string> = {
  started: "Start",
  observation: "Observe",
  hypothesis: "Hypothesis",
  ai_question: "Question",
  attempt: "Attempt",
  hint_requested: "Hint",
  correction: "Correct",
  insight: "Insight",
  solution: "Solution",
  reflection: "Reflect",
};

interface ThinkingGraphProps {
  events: ThinkingEvent[];
}

export function ThinkingGraph({ events }: ThinkingGraphProps) {
  if (events.length === 0) return null;

  return (
    <div className="px-4 py-6 border-t border-neutral-200 dark:border-neutral-700">
      <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-neutral-400 mb-3">
        Reasoning Path
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {events.map((event, i) => (
          <div key={event.id} className="flex items-center gap-1.5">
            <div
              className={cn(
                "h-1.5 w-1.5 rounded-full shrink-0",
                nodeColors[event.type] || "bg-neutral-300"
              )}
            />
            <span className="font-mono text-[10px] text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
              {nodeLabels[event.type] || event.type}
            </span>
            {i < events.length - 1 && (
              <span className="text-neutral-200 dark:text-neutral-700 text-[10px] mx-0.5">
                &rarr;
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
