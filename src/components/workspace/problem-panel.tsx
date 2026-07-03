"use client";

import { memo, useState } from "react";
import { Challenge } from "@/types";
import { cn } from "@/lib/utils";

interface ProblemPanelProps {
  challenge: Challenge;
}

export const ProblemPanel = memo(function ProblemPanel({ challenge }: ProblemPanelProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="border-b border-neutral-200 dark:border-neutral-700">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 w-full px-4 py-2 text-left hover:bg-neutral-50 dark:hover:bg-neutral-900/30"
      >
        <span className="font-mono text-[9px] font-medium uppercase tracking-widest text-neutral-400">Problem</span>
        <span className="font-mono text-[8px] text-neutral-300 dark:text-neutral-600 ml-auto">{expanded ? "[-]" : "[+]"}</span>
      </button>
      {expanded && (
        <div className="px-4 pb-3 space-y-2.5 animate-in fade-in duration-200">
          <p className="font-mono text-[12px] leading-relaxed text-neutral-800 dark:text-neutral-200 whitespace-pre-line">
            {challenge.problemStatement}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="border border-neutral-200 dark:border-neutral-700 p-2.5">
              <div className="font-mono text-[7px] font-medium uppercase tracking-widest text-neutral-400 mb-1">Goal</div>
              <p className="font-mono text-[10px] leading-relaxed text-neutral-600 dark:text-neutral-400">{challenge.goal}</p>
            </div>
            <div className="border border-neutral-200 dark:border-neutral-700 p-2.5">
              <div className="font-mono text-[7px] font-medium uppercase tracking-widest text-neutral-400 mb-1">Known</div>
              <p className="font-mono text-[10px] leading-relaxed text-neutral-600 dark:text-neutral-400">{challenge.knownInformation}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 font-mono text-[8px] text-neutral-400">
            <span className="border border-neutral-200 dark:border-neutral-700 px-1.5 py-0.5 uppercase tracking-wider">{challenge.difficulty}</span>
            <span>{challenge.estimatedTime} min</span>
            <span>{challenge.requiredKnowledge.join(", ")}</span>
          </div>
        </div>
      )}
    </div>
  );
});
