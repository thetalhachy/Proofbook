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
  0: "No hint",
  1: "Question",
  2: "Tiny clue",
  3: "Direction",
  4: "Strong guidance",
  5: "Full explanation",
};

const hintDescriptions: Record<HintLevel, string> = {
  0: "You haven't asked for a hint yet.",
  1: "A single question to guide your thinking.",
  2: "A small observation about the problem.",
  3: "A general direction or strategy.",
  4: "Strong guidance toward the solution.",
  5: "A complete explanation of the approach.",
};

export function HintMeter({ currentLevel, onRequestHint, disabled, loading }: HintMeterProps) {
  return (
    <div className="border-t border-neutral-200 px-4 py-3 dark:border-neutral-700">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-neutral-400">
          Hint Meter
        </span>
        <span className="font-mono text-[10px] text-neutral-400">
          Level {currentLevel}/5
        </span>
      </div>
      <div className="mb-2 flex gap-1">
        {[0, 1, 2, 3, 4, 5].map((level) => (
          <div
            key={level}
            className={cn(
              "h-1 flex-1 transition-colors duration-300",
              level <= currentLevel
                ? "bg-neutral-800 dark:bg-neutral-200"
                : "bg-neutral-200 dark:bg-neutral-700"
            )}
          />
        ))}
      </div>
      <div className="mb-2 font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
        {hintDescriptions[currentLevel as HintLevel] || hintDescriptions[0]}
      </div>
      {currentLevel < 5 && (
        <button
          onClick={onRequestHint}
          disabled={disabled || loading}
          className={cn(
            "w-full py-1.5 font-mono text-xs transition-colors border",
            "border-neutral-200 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
            "dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200",
            "disabled:opacity-40 disabled:pointer-events-none"
          )}
        >
          {loading ? "Thinking..." : `Request hint level ${currentLevel + 1}`}
        </button>
      )}
    </div>
  );
}
