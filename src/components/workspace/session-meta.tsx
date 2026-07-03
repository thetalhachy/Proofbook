"use client";

import { useEffect, useState } from "react";
import { HintLevel } from "@/types";
import { formatTime } from "@/lib/utils";

interface SessionMetaProps {
  sessionNumber: number;
  elapsed: number;
  hintLevel: HintLevel;
  wordCount: number;
  isAutosaving: boolean;
  isComplete: boolean;
}

export function SessionMeta({
  sessionNumber,
  elapsed,
  hintLevel,
  wordCount,
  isAutosaving,
  isComplete,
}: SessionMetaProps) {
  const [now, setNow] = useState("");

  useEffect(() => {
    const update = () => {
      setNow(
        new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    update();
    const interval = setInterval(update, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-4 px-4 py-1.5 border-b border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-900/50">
      <MetaItem label="Session" value={`#${sessionNumber}`} />
      <MetaDivider />
      <MetaItem label="Time" value={formatTime(elapsed)} />
      <MetaDivider />
      <MetaItem label="Words" value={String(wordCount)} />
      <MetaDivider />
      <MetaItem
        label="Hints"
        value={`${hintLevel}/5`}
        highlight={hintLevel > 0}
      />
      {isAutosaving && (
        <>
          <MetaDivider />
          <MetaItem label="Autosave" value="saving..." dim />
        </>
      )}
      <div className="flex-1" />
      <span className="font-mono text-[10px] text-neutral-300 dark:text-neutral-600">
        {now}
      </span>
    </div>
  );
}

function MetaItem({
  label,
  value,
  highlight,
  dim,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  dim?: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="font-mono text-[9px] uppercase tracking-widest text-neutral-400">
        {label}
      </span>
      <span
        className={`font-mono text-[10px] tabular-nums ${
          dim
            ? "text-neutral-300 dark:text-neutral-600"
            : highlight
              ? "text-hint font-medium"
              : "text-neutral-600 dark:text-neutral-400"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function MetaDivider() {
  return (
    <span className="text-neutral-200 dark:text-neutral-700 text-[8px]">|</span>
  );
}
