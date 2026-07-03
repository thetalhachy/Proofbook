"use client";

import { ThinkingEvent } from "@/types";
import { cn } from "@/lib/utils";

const eventStyles: Record<string, { dot: string; line: string }> = {
  started: { dot: "bg-neutral-400", line: "bg-neutral-200" },
  observation: { dot: "bg-accent", line: "bg-accent/30" },
  hypothesis: { dot: "bg-accent", line: "bg-accent/30" },
  ai_question: { dot: "bg-neutral-300", line: "bg-neutral-200" },
  attempt: { dot: "bg-neutral-600", line: "bg-neutral-300" },
  hint_requested: { dot: "bg-hint", line: "bg-hint/30" },
  correction: { dot: "bg-success", line: "bg-success/30" },
  insight: { dot: "bg-success", line: "bg-success/30" },
  solution: { dot: "bg-success", line: "bg-success/30" },
  reflection: { dot: "bg-reflection", line: "bg-reflection/30" },
};

const defaultStyle = { dot: "bg-neutral-300", line: "bg-neutral-200" };

interface ThinkingTimelineProps {
  events: ThinkingEvent[];
}

export function ThinkingTimeline({ events }: ThinkingTimelineProps) {
  if (events.length === 0) {
    return (
      <div className="px-4 py-6">
        <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-neutral-400 mb-4">
          Timeline
        </div>
        <div className="relative pl-5">
          <div className="absolute left-[7px] top-2 bottom-2 w-px bg-neutral-200 dark:bg-neutral-700" />
          <div className="relative flex items-center gap-2 pb-4">
            <div className="absolute left-[-13px] h-2 w-2 rounded-full bg-neutral-400" />
            <span className="font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
              Session started
            </span>
          </div>
          <div className="relative flex items-center gap-2 opacity-40">
            <div className="absolute left-[-13px] h-2 w-2 rounded-full border border-dashed border-neutral-300 bg-transparent" />
            <span className="font-mono text-[11px] text-neutral-400 italic">
              Waiting for your first move...
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-neutral-400 mb-4">
        Timeline
      </div>
      <div className="relative pl-5">
        <div className="absolute left-[7px] top-2 bottom-2 w-px bg-neutral-200 dark:bg-neutral-700" />
        {events.map((event, i) => {
          const style = eventStyles[event.type] || defaultStyle;
          return (
            <div key={event.id} className="relative pb-4 last:pb-0 group">
              <div
                className={cn(
                  "absolute left-[-13px] h-2 w-2 rounded-full ring-2 ring-white dark:ring-neutral-950 transition-transform",
                  style.dot
                )}
              />
              <div className="flex flex-col">
                <span className="font-mono text-[11px] font-medium text-neutral-700 dark:text-neutral-300">
                  {event.label}
                </span>
                {event.description && (
                  <span className="font-mono text-[10px] text-neutral-400 mt-0.5 leading-snug max-w-[180px]">
                    {event.description}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
