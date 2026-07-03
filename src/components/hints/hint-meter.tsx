"use client";

import { memo } from "react";
import { HintLevel } from "@/types";
import { cn } from "@/lib/utils";

interface HintMeterProps {
  currentLevel: HintLevel;
  onRequestHint: () => void;
  disabled?: boolean;
  loading?: boolean;
}

const buttonLabels = ["I'm Stuck", "Nudge Me", "Challenge My Thinking", "Show Direction", "Guide Me Through"];
const progressLabels = ["No help yet", "Subtle nudge", "Direction given", "Strong guidance", "Full roadmap", "Complete explanation"];

export const HintMeter = memo(function HintMeter({ currentLevel, onRequestHint, disabled, loading }: HintMeterProps) {
  return (
    <div className="border-t border-neutral-100 dark:border-neutral-800">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-neutral-400">Support</span>
          <span className="font-mono text-[12px] text-neutral-400">{currentLevel}/5</span>
        </div>
        <div className="flex gap-1 mb-3">
          {[1, 2, 3, 4, 5].map((level) => (
            <div key={level} className={cn("h-1 flex-1 transition-colors duration-500", level <= currentLevel ? "bg-amber-500" : "bg-neutral-200 dark:bg-neutral-700")} />
          ))}
        </div>
        <div className="font-mono text-[12px] text-neutral-400 mb-3 leading-snug">
          {progressLabels[currentLevel as HintLevel]}
        </div>
        {currentLevel < 5 && (
          <button
            onClick={onRequestHint}
            disabled={disabled || loading}
            className={cn(
              "w-full py-2.5 font-mono text-[13px] transition-colors",
              "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 hover:text-neutral-800",
              "dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700 dark:hover:text-neutral-100",
              "disabled:opacity-30 disabled:pointer-events-none"
            )}
          >
            {loading ? "Thinking..." : buttonLabels[currentLevel]}
          </button>
        )}
        {currentLevel === 5 && (
          <div className="text-center font-mono text-[12px] text-emerald-600 dark:text-emerald-400">Full explanation revealed</div>
        )}
      </div>
    </div>
  );
});
