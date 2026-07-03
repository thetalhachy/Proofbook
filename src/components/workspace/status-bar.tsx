"use client";

import { useEffect, useState, memo } from "react";
import { HintLevel, SessionState, ThinkingMetrics } from "@/types";
import { formatTime } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface StatusBarProps {
  elapsed: number;
  hintLevel: HintLevel;
  wordCount: number;
  sessionState: SessionState;
  metrics: ThinkingMetrics;
}

const stateConfig: Record<SessionState, { label: string; color: string }> = {
  thinking:     { label: "Thinking",     color: "text-accent" },
  exploring:    { label: "Exploring",    color: "text-neutral-500" },
  testing:      { label: "Testing",      color: "text-amber-600" },
  stuck:        { label: "Stuck",        color: "text-red-500" },
  breakthrough: { label: "Breakthrough", color: "text-emerald-500" },
  reflecting:   { label: "Reflecting",   color: "text-violet-500" },
  completed:    { label: "Completed",    color: "text-neutral-400" },
};

export const StatusBar = memo(function StatusBar({ elapsed, hintLevel, wordCount, sessionState, metrics }: StatusBarProps) {
  const [now, setNow] = useState("");
  useEffect(() => {
    const update = () => setNow(new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }));
    update();
    const interval = setInterval(update, 30000);
    return () => clearInterval(interval);
  }, []);

  const state = stateConfig[sessionState];

  return (
    <div className="flex items-center gap-5 px-6 py-2 bg-neutral-50/50 dark:bg-neutral-900/30 border-b border-neutral-100 dark:border-neutral-800 text-[13px]">
      <div className="flex items-center gap-1.5">
        <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">Time</span>
        <span className="font-mono text-[13px] tabular-nums text-neutral-600 dark:text-neutral-400">{formatTime(elapsed)}</span>
      </div>
      <span className="text-neutral-200 dark:text-neutral-700 text-[11px]">/</span>
      <span className={cn("font-mono text-[13px] font-medium tracking-wider", state.color)}>{state.label}</span>
      <span className="text-neutral-200 dark:text-neutral-700 text-[11px]">/</span>
      <GlyphItem glyph="○" value={String(metrics.observationsWritten)} accent={metrics.observationsWritten > 0} />
      <GlyphItem glyph="◇" value={String(metrics.hypothesesGenerated)} accent={metrics.hypothesesGenerated > 0} />
      <GlyphItem glyph="□" value={String(metrics.experimentsTried)} accent={metrics.experimentsTried > 0} />
      <GlyphItem glyph="→" value={String(metrics.reasoningSteps)} />
      <span className="text-neutral-200 dark:text-neutral-700 text-[11px]">/</span>
      <GlyphItem glyph="?" value={`${hintLevel}/5`} accent={hintLevel > 0} />
      <GlyphItem glyph="¶" value={String(wordCount)} />
      <div className="flex-1" />
      <span className="font-mono text-[12px] text-neutral-300 dark:text-neutral-600">{now}</span>
    </div>
  );
});

const GlyphItem = memo(function GlyphItem({ glyph, value, accent }: { glyph: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={cn("font-mono text-[13px]", accent ? "text-neutral-600 dark:text-neutral-400" : "text-neutral-300 dark:text-neutral-600")}>{glyph}</span>
      <span className={cn("font-mono text-[13px] tabular-nums", accent ? "text-amber-600 font-medium dark:text-amber-400" : "text-neutral-600 dark:text-neutral-400")}>{value}</span>
    </div>
  );
});
