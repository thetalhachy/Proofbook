"use client";

import { memo, useMemo } from "react";
import { MapNode, MapNodeType } from "@/types";
import { cn } from "@/lib/utils";

interface LiveThinkingMapProps {
  nodes: MapNode[];
  onNodeClick?: (node: MapNode) => void;
}

const nodeColors: Record<MapNodeType, string> = {
  start: "bg-neutral-400",
  observation: "bg-neutral-500",
  hypothesis: "bg-neutral-600",
  experiment: "bg-neutral-500",
  hint: "bg-amber-500",
  correction: "bg-emerald-500",
  insight: "bg-emerald-600",
  verification: "bg-blue-500",
  reflection: "bg-violet-500",
};

const nodeLabels: Record<MapNodeType, string> = {
  start: "Start",
  observation: "Observe",
  hypothesis: "Hypothesis",
  experiment: "Test",
  hint: "Hint",
  correction: "Correct",
  insight: "Insight",
  verification: "Verify",
  reflection: "Reflect",
};

export const LiveThinkingMap = memo(function LiveThinkingMap({ nodes, onNodeClick }: LiveThinkingMapProps) {
  const visibleNodes = useMemo(() => nodes.slice(-12), [nodes]);

  if (visibleNodes.length === 0) {
    return (
      <div className="px-4 py-6">
        <div className="font-mono text-[9px] font-medium uppercase tracking-widest text-neutral-400 mb-3">
          Thinking Map
        </div>
        <div className="flex items-center gap-2 text-neutral-300 dark:text-neutral-600">
          <div className="h-1.5 w-1.5 rounded-full bg-neutral-300" />
          <span className="font-mono text-[10px]">Start</span>
          <span className="text-neutral-200 dark:text-neutral-700 text-[10px]">&rarr;</span>
          <div className="h-1.5 w-1.5 rounded-full border border-dashed border-neutral-300 bg-transparent" />
          <span className="font-mono text-[10px] italic">thinking...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-5">
      <div className="font-mono text-[9px] font-medium uppercase tracking-widest text-neutral-400 mb-3">
        Thinking Map
      </div>
      <div className="relative">
        <div className="absolute left-[7px] top-2 bottom-2 w-px bg-neutral-200 dark:bg-neutral-700" />
        <div className="space-y-2.5">
          {visibleNodes.map((node, i) => (
            <button
              key={node.id}
              onClick={() => onNodeClick?.(node)}
              className="relative flex items-center gap-2.5 w-full text-left group animate-in fade-in slide-in-from-left-2 duration-300"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div
                className={cn(
                  "absolute left-[-13px] h-2 w-2 rounded-full ring-2 ring-white dark:ring-neutral-950 transition-transform group-hover:scale-125",
                  nodeColors[node.type] || "bg-neutral-400"
                )}
              />
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-[10px] font-medium text-neutral-500 dark:text-neutral-400 w-14 shrink-0">
                  {nodeLabels[node.type] || node.type}
                </span>
                <span className="font-mono text-[10px] text-neutral-700 dark:text-neutral-300 truncate">
                  {node.label}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
});
