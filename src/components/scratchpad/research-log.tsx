"use client";

import { useState, useRef, useEffect, useCallback, memo } from "react";
import { ResearchLogData, ResearchSectionKey, ThinkingEventType } from "@/types";
import { cn } from "@/lib/utils";

interface ResearchLogProps {
  data: ResearchLogData;
  onChange: (data: ResearchLogData) => void;
  onEvent: (type: ThinkingEventType, label: string, description?: string) => void;
  className?: string;
}

const sectionConfig: {
  key: ResearchSectionKey;
  label: string;
  eventType: ThinkingEventType;
  eventLabel: string;
  prompts: string[];
}[] = [
  { key: "observations", label: "Observations", eventType: "observation", eventLabel: "Observation", prompts: ["What changes?", "What stays constant?", "What stands out?"] },
  { key: "hypothesis", label: "Hypothesis", eventType: "hypothesis", eventLabel: "Hypothesis", prompts: ["My current idea..."] },
  { key: "unknowns", label: "Unknowns", eventType: "observation", eventLabel: "Unknowns identified", prompts: ["What am I unsure about?", "What information is missing?"] },
  { key: "experiments", label: "Experiments", eventType: "observation", eventLabel: "Experiment", prompts: ["What could I test?", "What if I try..."] },
  { key: "reasoning", label: "Reasoning", eventType: "attempt", eventLabel: "Reasoning step", prompts: ["Step by step...", "Therefore..."] },
  { key: "conclusion", label: "Conclusion", eventType: "solution", eventLabel: "Conclusion", prompts: ["I found that...", "The answer is..."] },
  { key: "reflection", label: "Reflection", eventType: "reflection", eventLabel: "Reflection", prompts: ["What surprised me?", "What would I do differently?"] },
];

export const ResearchLog = memo(function ResearchLog({ data, onChange, onEvent, className }: ResearchLogProps) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [focused, setFocused] = useState<ResearchSectionKey | null>(null);
  const [lastEdited, setLastEdited] = useState<string | null>(null);
  const [showFocusMode, setShowFocusMode] = useState(false);
  const [cursorPos, setCursorPos] = useState<{ section: ResearchSectionKey; line: number; col: number } | null>(null);
  const textareaRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    autoSaveTimer.current = setTimeout(() => setLastEdited("just now"), 100);
    return () => clearTimeout(autoSaveTimer.current);
  }, []);

  const handleChange = useCallback((key: ResearchSectionKey, value: string) => {
    const wasEmpty = !data[key]?.trim();
    onChange({ ...data, [key]: value });
    setLastEdited("editing...");
    if (wasEmpty && value.trim()) {
      const section = sectionConfig.find((s) => s.key === key);
      if (section) onEvent(section.eventType, section.eventLabel, value.slice(0, 80));
    }
    clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => setLastEdited("saved"), 600);
  }, [data, onChange, onEvent]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent, key: ResearchSectionKey) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      const idx = sectionConfig.findIndex((s) => s.key === key);
      if (idx < sectionConfig.length - 1) {
        const next = sectionConfig[idx + 1].key;
        textareaRefs.current[next]?.focus();
      }
    }
  }, []);

  const updateCursorPos = useCallback((key: ResearchSectionKey) => {
    const ta = textareaRefs.current[key];
    if (!ta) return;
    const text = ta.value.substring(0, ta.selectionStart);
    const lines = text.split("\n");
    setCursorPos({ section: key, line: lines.length, col: lines[lines.length - 1].length + 1 });
  }, []);

  const toggleCollapse = useCallback((key: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const totalWords = Object.values(data).reduce((sum, v) => sum + v.split(/\s+/).filter(Boolean).length, 0);
  const activeSections = Object.entries(data).filter(([, v]) => v.trim().length > 0).length;

  return (
    <div className={cn("flex flex-col h-full", showFocusMode && "fixed inset-0 z-50 bg-white dark:bg-neutral-950 pt-12", className)}>
      <div className="flex items-center justify-between px-6 py-2.5 border-b border-neutral-100 dark:border-neutral-800">
        <div className="flex items-center gap-4">
          <span className="font-mono text-[14px] font-medium uppercase tracking-widest text-neutral-400">Research Log</span>
          <span className="font-mono text-[12px] text-neutral-300 dark:text-neutral-600">{totalWords} words</span>
          <span className="font-mono text-[12px] text-neutral-300 dark:text-neutral-600">{activeSections}/7</span>
          {lastEdited && (
            <span className={cn(
              "font-mono text-[12px] transition-all duration-300",
              lastEdited === "saved" ? "text-emerald-500" : lastEdited === "editing..." ? "text-accent" : "text-neutral-400"
            )}>
              {lastEdited === "saved" ? "•" : lastEdited === "editing..." ? "○" : ""}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {focused && cursorPos && cursorPos.section === focused && (
            <span className="font-mono text-[12px] text-accent">Ln {cursorPos.line}, Col {cursorPos.col}</span>
          )}
          <button onClick={() => setShowFocusMode(!showFocusMode)} className={cn("font-mono text-[12px] px-2 py-0.5 transition-colors", showFocusMode ? "bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300" : "text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300")}>
            {showFocusMode ? "Exit focus" : "Focus"}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {sectionConfig.map((section) => {
          const isCollapsed = collapsed.has(section.key);
          const isFocused = focused === section.key;
          const hasContent = !!data[section.key]?.trim();
          const isEmpty = !hasContent;

          return (
            <div key={section.key} className={cn("transition-all duration-200", isFocused && "bg-neutral-50 dark:bg-neutral-900/30")}>
              <button
                onClick={() => toggleCollapse(section.key)}
                className="flex items-center gap-3 w-full px-6 py-3 text-left hover:bg-neutral-50 dark:hover:bg-neutral-900/20 group"
              >
                <span className={cn(
                  "font-mono text-[14px] font-medium tracking-wider transition-colors",
                  hasContent ? "text-neutral-800 dark:text-neutral-200" : "text-neutral-400"
                )}>
                  {section.label}
                </span>
                {hasContent && <span className="text-emerald-500 text-[12px]">✓</span>}
                <span className="font-mono text-[12px] text-neutral-300 dark:text-neutral-600 ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                  {isCollapsed ? "[+]" : "[-]"}
                </span>
              </button>
              {!isCollapsed && (
                <div className={cn("transition-colors", isFocused && "border-l-2 border-accent")}>
                  <div className="px-6 pb-4">
                    <textarea
                      ref={(el) => { textareaRefs.current[section.key] = el; }}
                      value={data[section.key]}
                      onChange={(e) => handleChange(section.key, e.target.value)}
                      onFocus={() => { setFocused(section.key); updateCursorPos(section.key); }}
                      onBlur={() => setFocused(null)}
                      onSelect={() => updateCursorPos(section.key)}
                      onKeyDown={(e) => handleKeyDown(e, section.key)}
                      placeholder=""
                      rows={Math.max(3, Math.ceil((data[section.key]?.length || 0) / 50) + 1)}
                      className="w-full resize-none border-0 bg-transparent p-0 font-mono text-[17px] leading-[1.7] text-neutral-800 outline-none dark:text-neutral-200 transition-colors"
                      spellCheck={false}
                    />
                    {isEmpty && (
                      <div className="mt-1 space-y-1 pointer-events-none">
                        {section.prompts.map((p, i) => (
                          <div key={i} className="flex items-center gap-2 text-neutral-300 dark:text-neutral-600">
                            <span className="text-[10px]">•</span>
                            <span className="font-mono text-[14px] italic">{p}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});
