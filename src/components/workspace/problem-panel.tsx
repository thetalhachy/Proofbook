"use client";

import { memo, useState, useMemo } from "react";
import { Challenge } from "@/types";

interface ProblemPanelProps {
  challenge: Challenge;
}

export const ProblemPanel = memo(function ProblemPanel({ challenge }: ProblemPanelProps) {
  const [panelExpanded, setPanelExpanded] = useState(true);
  const [detailsExpanded, setDetailsExpanded] = useState(false);

  const preview = useMemo(() => {
    const firstLine = challenge.problemStatement.split("\n")[0];
    const firstSentence = firstLine.split(/[.?!]/).filter(Boolean)[0];
    return firstSentence || firstLine;
  }, [challenge.problemStatement]);

  return (
    <div>
      <button
        onClick={() => setPanelExpanded(!panelExpanded)}
        className="flex items-center gap-3 w-full px-6 py-3 text-left hover:bg-neutral-50 dark:hover:bg-neutral-900/30 transition-colors"
      >
        <span className="font-mono text-[14px] font-medium uppercase tracking-widest text-neutral-400">Problem</span>
        <span className="font-mono text-[11px] text-neutral-300 dark:text-neutral-600 ml-auto">{panelExpanded ? "[-]" : "[+]"}</span>
      </button>
      {panelExpanded && (
        <div className="px-6 pb-4 space-y-3 animate-fade-in">
          {/* Preview line — always visible */}
          <p className="font-mono text-[16px] leading-8 text-neutral-700 dark:text-neutral-300 whitespace-pre-line">
            {preview}
          </p>

          {/* Full problem — toggled */}
          {detailsExpanded && (
            <div className="space-y-3 animate-fade-in">
              <p className="font-mono text-[15px] leading-8 text-neutral-800 dark:text-neutral-200 whitespace-pre-line">
                {challenge.problemStatement}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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

          {/* Toggle */}
          <button
            onClick={() => setDetailsExpanded(!detailsExpanded)}
            className="font-mono text-[12px] text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors"
          >
            {detailsExpanded ? "Show less" : "Read full problem"}
          </button>
        </div>
      )}
    </div>
  );
});
