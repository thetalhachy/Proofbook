"use client";

import { useEffect, useState, memo } from "react";
import { HintLevel, SessionState } from "@/types";
import { formatTime } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface SessionMetaProps {
  sessionNumber: number;
  elapsed: number;
  hintLevel: HintLevel;
  wordCount: number;
  sessionState: SessionState;
  metrics: { observations: number; hypotheses: number; experiments: number; hints: number };
  isAutosaving: boolean;
}

const stateLabels: Record<SessionState, { label: string; color: string }> = {
  thinking:     { label: "Thinking",     color: "text-accent" },
  exploring:    { label: "Exploring",    color: "text-neutral-500" },
  testing:      { label: "Testing",      color: "text-amber-600" },
  stuck:        { label: "Stuck",        color: "text-red-500" },
  breakthrough: { label: "Breakthrough", color: "text-emerald-500" },
  reflecting:   { label: "Reflecting",   color: "text-violet-500" },
  completed:    { label: "Completed",    color: "text-neutral-400" },
};

export const SessionMeta = memo(function SessionMeta({
  sessionNumber, elapsed, hintLevel, wordCount, sessionState, metrics, isAutosaving,
}: SessionMetaProps) {
  const [now, setNow] = useState("");
  useEffect(() => {
    const update = () => setNow(new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }));
    update();
    const interval = setInterval(update, 30000);
    return () => clearInterval(interval);
  }, []);

  const state = stateLabels[sessionState];

  return (
    <div className="flex items-center gap-4 px-6 py-2 bg-neutral-50/50 dark:bg-neutral-900/30">
      <MetaItem label="Session" value={`#${sessionNumber}`} />
      <span className="text-neutral-200 dark:text-neutral-700 text-[10px]">/</span>
      <MetaItem label="Time" value={formatTime(elapsed)} />
      <span className="text-neutral-200 dark:text-neutral-700 text-[10px]">/</span>
      <span className={cn("font-mono text-[12px] font-medium tracking-wider", state.color)}>{state.label}</span>
      <span className="text-neutral-200 dark:text-neutral-700 text-[10px]">/</span>
      <MetaItem label="Obs" value={String(metrics.observations)} />
      <MetaItem label="Hyp" value={String(metrics.hypotheses)} />
      <MetaItem label="Exp" value={String(metrics.experiments)} />
      <span className="text-neutral-200 dark:text-neutral-700 text-[10px]">/</span>
      <MetaItem label="Hints" value={`${hintLevel}/5`} highlight={hintLevel > 0} />
      <span className="text-neutral-200 dark:text-neutral-700 text-[10px]">/</span>
      <MetaItem label="Words" value={String(wordCount)} />
      {isAutosaving && <><span className="text-neutral-200 dark:text-neutral-700 text-[10px]">/</span><MetaItem label="Save" value="..." dim /></>}
      <div className="flex-1" />
      <span className="font-mono text-[11px] text-neutral-300 dark:text-neutral-600">{now}</span>
    </div>
  );
});

const MetaItem = memo(function MetaItem({ label, value, highlight, dim }: { label: string; value: string; highlight?: boolean; dim?: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">{label}</span>
      <span className={cn("font-mono text-[12px] tabular-nums", dim ? "text-neutral-300 dark:text-neutral-600" : highlight ? "text-amber-600 font-medium" : "text-neutral-600 dark:text-neutral-400")}>{value}</span>
    </div>
  );
});
