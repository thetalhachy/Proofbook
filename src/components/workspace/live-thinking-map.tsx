"use client";

import { memo, useMemo, useState, useRef, useEffect } from "react";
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
  hypothesis:   "text-neutral-700 dark:text-neutral-200",
  experiment:   "text-neutral-500",
  hint:         "text-amber-500",
  correction:   "text-emerald-500",
  insight:      "text-emerald-600",
  verification: "text-blue-500",
  reflection:   "text-violet-500",
};

interface TreeNode {
  node: MapNode;
  children: TreeNode[];
  depth: number;
  y: number;
}

function buildTree(nodes: MapNode[]): TreeNode | null {
  if (nodes.length === 0) return null;
  const root: TreeNode = { node: nodes[0], children: [], depth: 0, y: 0 };

  let current = root;
  const stack: TreeNode[] = [current];

  for (let i = 1; i < nodes.length; i++) {
    const n = nodes[i];
    const child: TreeNode = { node: n, children: [], depth: current.depth + 1, y: 0 };

    if (n.type === "hypothesis" || n.type === "correction" || n.type === "insight" || n.type === "reflection") {
      current.children.push(child);
      current = child;
      stack.push(child);
    } else {
      // Find the last node at current level or one level up
      let parent = stack[stack.length - 1];
      // If we're at the same level as parent, add as sibling of parent's children
      if (parent.node.type === "start" || parent.node.type === "hypothesis" || parent.node.type === "correction" || parent.node.type === "insight" || parent.node.type === "reflection") {
        // Add as a child of the current decision node
      }
      parent.children.push(child);
    }
  }

  // Assign Y positions
  function assignY(node: TreeNode, offsetY: number): number {
    node.y = offsetY;
    let y = offsetY;
    for (const c of node.children) {
      y = assignY(c, y + 1);
    }
    return Math.max(y, offsetY + node.children.length);
  }
  assignY(root, 0);

  return root;
}

export const LiveThinkingMap = memo(function LiveThinkingMap({ nodes, onNodeClick }: LiveThinkingMapProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const visible = useMemo(() => nodes.slice(-15), [nodes]);
  const tree = useMemo(() => buildTree(visible), [visible]);

  const [dimensions, setDimensions] = useState({ w: 300, h: 100 });

  useEffect(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setDimensions({ w: rect.width, h: Math.max(100, tree ? (countNodes(tree) * 40) : 100) });
  }, [tree]);

  const handleClick = (node: MapNode) => {
    setSelectedId((prev) => (prev === node.id ? null : node.id));
    onNodeClick?.(node);
  };

  if (!tree) {
    return (
      <div className="px-6 py-8">
        <div className="font-mono text-[14px] font-medium uppercase tracking-widest text-neutral-400 mb-4">Thinking Map</div>
        <div className="flex items-center gap-3 text-neutral-300 dark:text-neutral-600">
          <span className="font-mono text-[16px] text-neutral-200 dark:text-neutral-700">●</span>
          <span className="font-mono text-[14px]">Your reasoning journey will appear here.</span>
        </div>
      </div>
    );
  }

  const nodePositions = getPositions(tree, dimensions.w);
  const svgHeight = Math.max(...nodePositions.map((p) => p.y + 20));

  return (
    <div ref={containerRef} className="px-6 py-6">
      <div className="font-mono text-[14px] font-medium uppercase tracking-widest text-neutral-400 mb-4">Thinking Map</div>

      {/* SVG connectors */}
      <svg className="w-full overflow-visible" style={{ height: svgHeight }}>
        {nodePositions.map((pos) => {
          if (pos.parentX === undefined || pos.parentY === undefined) return null;
          const dx = pos.x - pos.parentX;
          const dy = pos.y - pos.parentY;
          const midX = pos.parentX + dx * 0.5;
          return (
            <path
              key={`conn-${pos.id}`}
              d={`M ${pos.parentX} ${pos.parentY} C ${midX} ${pos.parentY}, ${midX} ${pos.y}, ${pos.x} ${pos.y}`}
              fill="none"
              stroke="#d4d4d4"
              strokeWidth="1"
              className="dark:stroke-neutral-600 animate-fade-in"
              style={{ animationDelay: `${pos.depth * 80}ms` }}
            />
          );
        })}
      </svg>

      {/* Nodes */}
      <div className="relative" style={{ height: svgHeight }}>
        {nodePositions.map((pos, i) => {
          const cfg = shape[pos.node.type] || shape.observation;
          const accent = accentMap[pos.node.type] || "text-neutral-500";
          const isSelected = selectedId === pos.node.id;
          return (
            <div
              key={pos.node.id}
              className="absolute animate-fade-in"
              style={{ left: pos.x, top: pos.y, transform: "translate(-50%, -50%)", animationDelay: `${pos.depth * 80 + 40}ms` }}
            >
              <button
                onClick={() => handleClick(pos.node)}
                className={cn(
                  "flex items-center gap-2 whitespace-nowrap transition-all duration-200",
                  isSelected && "scale-110"
                )}
              >
                <span className={cn("font-mono text-[16px] transition-all shrink-0", accent, isSelected && "drop-shadow-sm")}>
                  {cfg.glyph}
                </span>
                {pos.depth > 0 && (
                  <span className={cn(
                    "font-mono text-[14px] transition-all",
                    isSelected ? "text-neutral-900 dark:text-neutral-100 font-medium" : "text-neutral-600 dark:text-neutral-400"
                  )}>
                    {pos.node.label}
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
});

function countNodes(node: TreeNode): number {
  return 1 + node.children.reduce((sum, c) => sum + countNodes(c), 0);
}

interface NodePosition {
  id: string;
  node: MapNode;
  x: number;
  y: number;
  depth: number;
  parentX?: number;
  parentY?: number;
}

function getPositions(root: TreeNode, totalW: number): NodePosition[] {
  const positions: NodePosition[] = [];
  const marginX = 36;
  const marginY = 28;
  const maxDepth = maxDepthOf(root);

  function traverse(node: TreeNode, depth: number, yOffset: number, parentPos?: { x: number; y: number }) {
    const x = marginX + depth * ((totalW - marginX * 2) / Math.max(maxDepth, 1));
    const y = marginY + yOffset * 32;

    positions.push({
      id: node.node.id,
      node: node.node,
      x,
      y,
      depth,
      parentX: parentPos?.x,
      parentY: parentPos?.y,
    });

    node.children.forEach((child, ci) => {
      const childYOffset = yOffset + ci + child.children.length * 0.5;
      traverse(child, depth + 1, childYOffset, { x, y });
    });
  }

  traverse(root, 0, 0);
  return positions;
}

function maxDepthOf(node: TreeNode): number {
  if (node.children.length === 0) return node.depth;
  return Math.max(...node.children.map(maxDepthOf));
}
