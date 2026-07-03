"use client";

import { memo, useMemo } from "react";
import { MapNode, MapNodeType } from "@/types";
import { cn } from "@/lib/utils";

interface LiveThinkingMapProps {
  nodes: MapNode[];
  onNodeClick?: (node: MapNode) => void;
}

const nodeConfig: Record<MapNodeType, { label: string; dot: string; bg: string; text: string }> = {
  start:        { label: "Start",     dot: "bg-neutral-400",  bg: "bg-neutral-100 dark:bg-neutral-800",  text: "text-neutral-500 dark:text-neutral-400" },
  observation:  { label: "Observe",   dot: "bg-neutral-500",  bg: "bg-neutral-100 dark:bg-neutral-800",  text: "text-neutral-600 dark:text-neutral-300" },
  hypothesis:   { label: "Hypothesis",dot: "bg-neutral-700",  bg: "bg-neutral-100 dark:bg-neutral-800",  text: "text-neutral-700 dark:text-neutral-200" },
  experiment:   { label: "Test",      dot: "bg-neutral-500",  bg: "bg-neutral-100 dark:bg-neutral-800",  text: "text-neutral-600 dark:text-neutral-300" },
  hint:         { label: "Hint",      dot: "bg-amber-500",    bg: "bg-amber-50 dark:bg-amber-950/30",   text: "text-amber-700 dark:text-amber-300" },
  correction:   { label: "Correct",   dot: "bg-emerald-500",  bg: "bg-emerald-50 dark:bg-emerald-950/30",text: "text-emerald-700 dark:text-emerald-300" },
  insight:      { label: "Insight",   dot: "bg-emerald-600",  bg: "bg-emerald-50 dark:bg-emerald-950/30",text: "text-emerald-800 dark:text-emerald-200" },
  verification: { label: "Verify",    dot: "bg-blue-500",     bg: "bg-blue-50 dark:bg-blue-950/30",     text: "text-blue-700 dark:text-blue-300" },
  reflection:   { label: "Reflect",   dot: "bg-violet-500",   bg: "bg-violet-50 dark:bg-violet-950/30",  text: "text-violet-700 dark:text-violet-300" },
};

export const LiveThinkingMap = memo(function LiveThinkingMap({ nodes, onNodeClick }: LiveThinkingMapProps) {
  const visibleNodes = useMemo(() => nodes.slice(-10), [nodes]);

  if (visibleNodes.length === 0) {
    return (
      <div className="px-6 py-6">
        <div className="font-mono text-[11px] font-medium uppercase tracking-widest text-neutral-400 mb-4">
          Thinking Map
        </div>
        <div className="flex items-center gap-3 text-neutral-300 dark:text-neutral-600">
          <div className="h-2 w-2 rounded-full bg-neutral-300" />
          <span className="font-mono text-[13px]">Start</span>
          <span className="text-neutral-200 dark:text-neutral-700 text-[13px]">&rarr;</span>
          <div className="h-2 w-2 rounded-full border border-dashed border-neutral-300 bg-transparent" />
          <span className="font-mono text-[13px] italic">thinking...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-6">
      <div className="font-mono text-[11px] font-medium uppercase tracking-widest text-neutral-400 mb-4">
        Thinking Map
      </div>
      <div className="space-y-1.5">
        {visibleNodes.map((node, i) => {
          const config = nodeConfig[node.type] || nodeConfig.observation;
          return (
            <div key={node.id} className="animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
              <button
                onClick={() => onNodeClick?.(node)}
                className="flex items-center gap-3 w-full text-left group"
              >
                <div className="flex flex-col items-center gap-0.5">
                  <div className={cn("h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-neutral-950 transition-transform group-hover:scale-125", config.dot)} />
                  {i < visibleNodes.length - 1 && (
                    <div className="w-px h-4 bg-neutral-200 dark:bg-neutral-700" />
                  )}
                </div>
                <div className={cn(
                  "flex items-center gap-2.5 px-3 py-1.5 transition-colors group-hover:bg-neutral-50 dark:group-hover:bg-neutral-900/30 flex-1 min-w-0",
                  config.bg
                )}>
                  <span className={cn("font-mono text-[11px] font-medium shrink-0", config.text)}>
                    {config.label}
                  </span>
                  <span className="font-mono text-[13px] text-neutral-700 dark:text-neutral-300 truncate">
                    {node.label}
                  </span>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
});
