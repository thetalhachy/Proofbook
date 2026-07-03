"use client";

import { memo, useMemo, useState } from "react";
import { MapNode, MapNodeType } from "@/types";
import { cn } from "@/lib/utils";

interface LiveThinkingMapProps {
  nodes: MapNode[];
  onNodeClick?: (node: MapNode) => void;
}

const shape: Record<MapNodeType, { glyph: string; label: string }> = {
  start:        { glyph: "●", label: "Start" },
  observation:  { glyph: "○", label: "Observe" },
  hypothesis:   { glyph: "◇", label: "Hypothesis" },
  experiment:   { glyph: "□", label: "Test" },
  hint:         { glyph: "?",  label: "Hint" },
  correction:   { glyph: "△", label: "Correct" },
  insight:      { glyph: "▲", label: "Insight" },
  verification: { glyph: "★", label: "Verify" },
  reflection:   { glyph: "◎", label: "Reflect" },
};

const accentMap: Record<MapNodeType, string> = {
  start:        "text-neutral-400",
  observation:  "text-neutral-500",
  hypothesis:   "text-neutral-600",
  experiment:   "text-neutral-500",
  hint:         "text-amber-500",
  correction:   "text-emerald-500",
  insight:      "text-emerald-600",
  verification: "text-blue-500",
  reflection:   "text-violet-500",
};

function buildTree(nodes: MapNode[]) {
  if (nodes.length === 0) return { root: null as MapNode | null, branches: [] as { parent: MapNode; children: MapNode[] }[] };

  const root = nodes[0];
  const branches: { parent: MapNode; children: MapNode[] }[] = [];
  let currentParent = root;
  let currentChildren: MapNode[] = [];

  for (let i = 1; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.type === "hypothesis" || n.type === "correction" || n.type === "insight" || n.type === "reflection") {
      if (currentChildren.length > 0) {
        branches.push({ parent: currentParent, children: currentChildren });
      }
      branches.push({ parent: currentParent, children: [n] });
      currentParent = n;
      currentChildren = [];
    } else {
      currentChildren.push(n);
      if (i === nodes.length - 1 && currentChildren.length > 0) {
        branches.push({ parent: currentParent, children: currentChildren });
      }
    }
  }
  if (branches.length === 0 && currentChildren.length > 0) {
    branches.push({ parent: root, children: currentChildren });
  }

  return { root, branches };
}

export const LiveThinkingMap = memo(function LiveThinkingMap({ nodes, onNodeClick }: LiveThinkingMapProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const visible = useMemo(() => nodes.slice(-12), [nodes]);
  const tree = useMemo(() => buildTree(visible), [visible]);

  const handleClick = (node: MapNode) => {
    setSelectedId((prev) => (prev === node.id ? null : node.id));
    onNodeClick?.(node);
  };

  if (visible.length === 0) {
    return (
      <div className="px-6 py-8">
        <div className="font-mono text-[12px] font-medium uppercase tracking-widest text-neutral-400 mb-4">Thinking Map</div>
        <div className="flex items-center gap-3 text-neutral-300 dark:text-neutral-600">
          <span className="font-mono text-[16px] text-neutral-200 dark:text-neutral-700">●</span>
          <span className="font-mono text-[14px]">Your reasoning journey will appear here.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-6">
      <div className="font-mono text-[12px] font-medium uppercase tracking-widest text-neutral-400 mb-4">Thinking Map</div>
      <svg className="w-full overflow-visible" style={{ height: Math.max(60, tree.branches.length * 56 + 20) }}>
        {tree.branches.map((branch, bi) => {
          const parentIdx = tree.branches.findIndex((b) => b.parent.id === branch.parent.id);
          const yBase = bi * 56 + 20;
          const childCount = branch.children.length;
          const midChildX = childCount > 1 ? 60 + (childCount - 1) * 30 : 50;
          const parentCenterX = tree.branches.length > 1 && bi > 0 ? 50 : 50;

          return (
            <g key={bi} className="animate-fade-in" style={{ animationDelay: `${bi * 60}ms` }}>
              {/* Vertical line from parent to branch */}
              {bi > 0 && (
                <line
                  x1={parentCenterX} y1={yBase - 20}
                  x2={parentCenterX} y2={yBase - 6}
                  stroke="#d4d4d4" strokeWidth="1"
                  className="dark:stroke-neutral-600"
                />
              )}

              {/* Horizontal branch line */}
              {childCount > 1 && (
                <line
                  x1={60} y1={yBase - 6}
                  x2={60 + (childCount - 1) * 30} y2={yBase - 6}
                  stroke="#d4d4d4" strokeWidth="1"
                  className="dark:stroke-neutral-600"
                />
              )}

              {/* Vertical drop lines to children */}
              {branch.children.map((child, ci) => (
                <line
                  key={`drop-${ci}`}
                  x1={60 + ci * 30} y1={yBase - 6}
                  x2={60 + ci * 30} y2={yBase + 8}
                  stroke="#d4d4d4" strokeWidth="1"
                  className="dark:stroke-neutral-600"
                />
              ))}
            </g>
          );
        })}
      </svg>

      <div className="space-y-2">
        {tree.branches.map((branch, bi) => (
          <div key={bi} className="animate-fade-in" style={{ animationDelay: `${bi * 60 + 30}ms` }}>
            {/* Parent node */}
            <div className="flex items-center gap-3 mb-1">
              <NodeButton node={branch.parent} selectedId={selectedId} onClick={handleClick} />
            </div>
            {/* Children */}
            {branch.children.map((child, ci) => (
              <div key={ci} className="flex items-center gap-3 ml-8 pl-4 border-l border-neutral-200 dark:border-neutral-700 pb-1">
                <NodeButton node={child} selectedId={selectedId} onClick={handleClick} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
});

const NodeButton = memo(function NodeButton({ node, selectedId, onClick }: { node: MapNode; selectedId: string | null; onClick: (n: MapNode) => void }) {
  const cfg = shape[node.type] || shape.observation;
  const accent = accentMap[node.type] || "text-neutral-500";
  const isSelected = selectedId === node.id;
  return (
    <button onClick={() => onClick(node)} className={cn("flex items-center gap-2.5 w-full text-left group", isSelected && "scale-[1.02]")}>
      <span className={cn("font-mono text-[14px] transition-all shrink-0", accent, isSelected && "scale-125")}>{cfg.glyph}</span>
      <div className={cn("flex items-center gap-2 px-3 py-1.5 transition-all flex-1 min-w-0", isSelected ? "bg-neutral-100 dark:bg-neutral-800" : "hover:bg-neutral-50 dark:hover:bg-neutral-900/30")}>
        <span className={cn("font-mono text-[10px] font-medium uppercase tracking-wider shrink-0", accent)}>{cfg.label}</span>
        <span className="font-mono text-[14px] text-neutral-700 dark:text-neutral-300 truncate">{node.label}</span>
      </div>
    </button>
  );
});
