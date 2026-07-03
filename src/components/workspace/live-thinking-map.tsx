"use client";

import { memo, useMemo, useState } from "react";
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
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const visible = useMemo(() => nodes.slice(-10), [nodes]);

  const tree = useMemo(() => {
    if (visible.length === 0) return { roots: [] as MapNode[], levels: [] as MapNode[][] };
    const levels: MapNode[][] = [];
    let row: MapNode[] = [];
    visible.forEach((n, i) => {
      row.push(n);
      if (n.type === "hypothesis" || n.type === "correction" || n.type === "insight" || i === visible.length - 1) {
        levels.push([...row]);
        row = [];
      }
    });
    if (row.length > 0) levels.push(row);
    return { roots: [visible[0]], levels };
  }, [visible]);

  if (visible.length === 0) {
    return (
      <div className="px-6 py-8">
        <div className="font-mono text-[12px] font-medium uppercase tracking-widest text-neutral-400 mb-4">Thinking Map</div>
        <div className="flex items-center gap-3 text-neutral-300 dark:text-neutral-600">
          <div className="h-2 w-2 rounded-full bg-neutral-300" />
          <span className="font-mono text-[14px]">Your reasoning journey will appear here.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-6">
      <div className="font-mono text-[12px] font-medium uppercase tracking-widest text-neutral-400 mb-4">Thinking Map</div>
      <div className="space-y-0">
        {tree.levels.map((level, li) => (
          <div key={li}>
            <div className="space-y-1.5">
              {level.map((node, ni) => {
                const cfg = nodeConfig[node.type] || nodeConfig.observation;
                const isSelected = selectedId === node.id;
                return (
                  <div key={node.id} className="animate-fade-in" style={{ animationDelay: `${(li * level.length + ni) * 40}ms` }}>
                    <button
                      onClick={() => { setSelectedId(isSelected ? null : node.id); onNodeClick?.(node); }}
                      className="flex items-center gap-3 w-full text-left group"
                    >
                      <div className={cn("h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-neutral-950 transition-all shrink-0", cfg.dot, isSelected && "ring-2 ring-neutral-400 scale-125")} />
                      <div className={cn("flex items-center gap-2.5 px-3 py-2 transition-all flex-1 min-w-0 border", isSelected ? "border-neutral-300 dark:border-neutral-600" : "border-transparent", cfg.bg)}>
                        <span className={cn("font-mono text-[12px] font-medium shrink-0", cfg.text)}>{cfg.label}</span>
                        <span className="font-mono text-[14px] text-neutral-700 dark:text-neutral-300 truncate">{node.label}</span>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
            {li < tree.levels.length - 1 && (
              <div className="flex justify-center py-1">
                <div className="flex items-center gap-1 text-neutral-200 dark:text-neutral-700">
                  <span className="block w-4 h-px bg-neutral-200 dark:bg-neutral-700" />
                  <span className="text-[10px]">↓</span>
                  <span className="block w-4 h-px bg-neutral-200 dark:bg-neutral-700" />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
});
