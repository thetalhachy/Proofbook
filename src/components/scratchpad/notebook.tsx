"use client";

import { useState } from "react";
import { NotebookData, ThinkingEvent, ThinkingEventType } from "@/types";
import { generateId } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface NotebookProps {
  data: NotebookData;
  onChange: (data: NotebookData) => void;
  onEvent: (type: ThinkingEventType, label: string, description?: string) => void;
  className?: string;
}

const sections: {
  key: keyof NotebookData;
  label: string;
  placeholder: string;
  eventType: ThinkingEventType;
  eventLabel: string;
}[] = [
  {
    key: "observations",
    label: "Observations",
    placeholder: "What do you notice about this problem?",
    eventType: "observation",
    eventLabel: "Observation",
  },
  {
    key: "hypothesis",
    label: "Hypothesis",
    placeholder: "What do you think might be the answer?",
    eventType: "hypothesis",
    eventLabel: "Hypothesis",
  },
  {
    key: "unknowns",
    label: "Unknowns",
    placeholder: "What information are you missing?",
    eventType: "observation",
    eventLabel: "Unknowns identified",
  },
  {
    key: "reasoning",
    label: "Reasoning",
    placeholder: "Work through your logic step by step...",
    eventType: "attempt",
    eventLabel: "Reasoning step",
  },
  {
    key: "experiments",
    label: "Experiments",
    placeholder: "Try different approaches. What happens if...",
    eventType: "attempt",
    eventLabel: "Experiment",
  },
  {
    key: "conclusion",
    label: "Conclusion",
    placeholder: "What did you discover? Summarize your findings.",
    eventType: "solution",
    eventLabel: "Conclusion",
  },
];

export function Notebook({
  data,
  onChange,
  onEvent,
  className,
}: NotebookProps) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [focused, setFocused] = useState<keyof NotebookData | null>(null);

  const handleChange = (key: keyof NotebookData, value: string) => {
    const wasEmpty = !data[key]?.trim();
    onChange({ ...data, [key]: value });
    if (wasEmpty && value.trim()) {
      const section = sections.find((s) => s.key === key);
      if (section) {
        onEvent(section.eventType, section.eventLabel, value.slice(0, 80));
      }
    }
  };

  const toggleCollapse = (key: string) => {
    const next = new Set(collapsed);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setCollapsed(next);
  };

  const totalChars = Object.values(data).reduce(
    (sum, v) => sum + v.length,
    0
  );

  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2 dark:border-neutral-700">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-neutral-400">
            Notebook
          </span>
          <span className="font-mono text-[9px] text-neutral-300 dark:text-neutral-600">
            {totalChars} chars
          </span>
        </div>
        <div className="flex items-center gap-2">
          {focused && (
            <span className="font-mono text-[9px] text-accent">
              Writing in {sections.find((s) => s.key === focused)?.label}
            </span>
          )}
          {collapsed.size > 0 && (
            <button
              onClick={() => setCollapsed(new Set())}
              className="font-mono text-[9px] text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300"
            >
              Expand all
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="divide-y divide-neutral-100 dark:divide-neutral-800/50">
          {sections.map((section) => {
            const isCollapsed = collapsed.has(section.key);
            const isFocused = focused === section.key;
            const hasContent = !!data[section.key]?.trim();

            return (
              <div
                key={section.key}
                className={cn(
                  "transition-colors",
                  isFocused && "bg-neutral-50 dark:bg-neutral-900/50"
                )}
              >
                <button
                  onClick={() => toggleCollapse(section.key)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-left hover:bg-neutral-50 dark:hover:bg-neutral-900/30"
                >
                  <span
                    className={cn(
                      "font-mono text-[10px] font-medium uppercase tracking-wider transition-colors",
                      hasContent
                        ? "text-neutral-700 dark:text-neutral-300"
                        : "text-neutral-400"
                    )}
                  >
                    {section.label}
                  </span>
                  {hasContent && (
                    <span className="h-1 w-1 rounded-full bg-accent shrink-0" />
                  )}
                  <span className="font-mono text-[9px] text-neutral-300 dark:text-neutral-600 ml-auto">
                    {isCollapsed ? "[+]" : "[-]"}
                  </span>
                </button>
                {!isCollapsed && (
                  <div className="px-4 pb-3">
                    <textarea
                      value={data[section.key]}
                      onChange={(e) =>
                        handleChange(section.key, e.target.value)
                      }
                      onFocus={() => setFocused(section.key)}
                      onBlur={() => setFocused(null)}
                      placeholder={section.placeholder}
                      rows={Math.max(2, Math.ceil((data[section.key]?.length || 0) / 60) + 1)}
                      className="w-full resize-none border-0 bg-transparent p-0 font-mono text-[13px] leading-relaxed text-neutral-800 placeholder-neutral-300 outline-none dark:text-neutral-200 dark:placeholder-neutral-600"
                      spellCheck={false}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
