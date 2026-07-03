"use client";

import { memo, useState } from "react";
import { Challenge } from "@/types";

interface ProblemPanelProps {
  challenge: Challenge;
}

export const ProblemPanel = memo(function ProblemPanel({ challenge }: ProblemPanelProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-3 w-full px-6 py-3 text-left hover:bg-neutral-50 dark:hover:bg-neutral-900/30 transition-colors"
      >
        <span className="font-mono text-[14px] font-medium uppercase tracking-widest text-neutral-400">Problem</span>
        <span className="font-mono text-[11px] text-neutral-300 dark:text-neutral-600 ml-auto">{expanded ? "[-]" : "[+]"}</span>
      </button>
      {expanded && (
        <div className="px-6 pb-5 space-y-4 animate-fade-in">
          <p className="font-mono text-[19px] leading-relaxed text-neutral-900 dark:text-neutral-100 whitespace-pre-line font-[450]">
            {challenge.problemStatement}
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-neutral-50 dark:bg-neutral-900/50">
              <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-neutral-400 mb-2">Objective</div>
              <p className="font-mono text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{challenge.goal}</p>
            </div>
            <div className="p-4 bg-neutral-50 dark:bg-neutral-900/50">
              <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-neutral-400 mb-2">Facts</div>
              <p className="font-mono text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{challenge.knownInformation}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 font-mono text-[11px] text-neutral-400">
            <span className="bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 uppercase tracking-wider">{challenge.difficulty}</span>
            <span>{challenge.estimatedTime} min</span>
            <span className="text-neutral-300 dark:text-neutral-600">·</span>
            <span className="text-neutral-300 dark:text-neutral-600 truncate">{challenge.requiredKnowledge.join(", ")}</span>
          </div>
        </div>
      )}
    </div>
  );
});
