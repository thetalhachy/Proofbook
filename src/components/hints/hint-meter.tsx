"use client";

import { HintLevel } from "@/types";
import { cn } from "@/lib/utils";

interface HintMeterProps {
  currentLevel: HintLevel;
  onRequestHint: () => void;
  disabled?: boolean;
  loading?: boolean;
}

const hintLabels: Record<HintLevel, string> = {
  0: "No hint used",
  1: "Question",
  2: "Tiny clue",
  3: "Direction",
  4: "Strong guidance",
  5: "Full explanation",
};

export function HintMeter({ currentLevel, onRequestHint, disabled, loading }: HintMeterProps) {
  return (
    <div className="border-t border-neutral-200 dark:border-neutral-700">
      <div className="px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[9px] font-medium uppercase tracking-widest text-neutral-400">
            Hints
          </span>
          <span className="font-mono text-[9px] text-neutral-400">
            {currentLevel}/5
          </span>
        </div>
        <div className="flex gap-0.5 mb-2">
          {[1, 2, 3, 4, 5].map((level) => (
            <div
              key={level}
              className={cn(
                "h-0.5 flex-1 transition-colors duration-500",
                level <= currentLevel
                  ? "bg-hint"
                  : "bg-neutral-200 dark:bg-neutral-700"
              )}
            />
          ))}
        </div>
        <div className="font-mono text-[10px] text-neutral-400 mb-2 leading-snug">
          {hintLabels[currentLevel as HintLevel]}
        </div>
        {currentLevel < 5 && (
          <button
            onClick={onRequestHint}
            disabled={disabled || loading}
            className={cn(
              "w-full py-1 font-mono text-[10px] transition-colors border",
              "border-neutral-200 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700",
              "dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200",
              "disabled:opacity-40 disabled:pointer-events-none"
            )}
          >
            {loading ? "Generating..." : `Request hint`}
          </button>
        )}
        {currentLevel === 5 && (
          <div className="font-mono text-[10px] text-success text-center">
            Full explanation revealed
          </div>
        )}
      </div>
    </div>
  );
}
