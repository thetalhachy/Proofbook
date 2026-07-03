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

const sections: {
  key: ResearchSectionKey;
  label: string;
  placeholder: string;
  eventType: ThinkingEventType;
  eventLabel: string;
}[] = [
  { key: "observations", label: "Observations", placeholder: "What do you notice about this problem?", eventType: "observation", eventLabel: "Observation" },
  { key: "hypothesis", label: "Hypothesis", placeholder: "What do you think might be the answer?", eventType: "hypothesis", eventLabel: "Hypothesis" },
  { key: "unknowns", label: "Unknowns", placeholder: "What information are you missing?", eventType: "observation", eventLabel: "Unknowns identified" },
  { key: "experiments", label: "Experiments", placeholder: "Try different approaches. What happens if...", eventType: "observation", eventLabel: "Experiment" },
  { key: "reasoning", label: "Reasoning", placeholder: "Work through your logic step by step...", eventType: "attempt", eventLabel: "Reasoning step" },
  { key: "conclusion", label: "Conclusion", placeholder: "What did you discover? Summarize your findings.", eventType: "solution", eventLabel: "Conclusion" },
  { key: "reflection", label: "Reflection", placeholder: "What would you do differently next time?", eventType: "reflection", eventLabel: "Reflection" },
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
    autoSaveTimer.current = setTimeout(() => {
      setLastEdited("just now");
    }, 100);
    return () => clearTimeout(autoSaveTimer.current);
  }, [data]);

  const handleChange = useCallback((key: ResearchSectionKey, value: string) => {
    const wasEmpty = !data[key]?.trim();
    onChange({ ...data, [key]: value });
    setLastEdited("editing...");
    if (wasEmpty && value.trim()) {
      const section = sections.find((s) => s.key === key);
      if (section) onEvent(section.eventType, section.eventLabel, value.slice(0, 80));
    }
    clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => setLastEdited("saved"), 600);
  }, [data, onChange, onEvent]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent, key: ResearchSectionKey) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      const idx = sections.findIndex((s) => s.key === key);
      if (idx < sections.length - 1) {
        const next = sections[idx + 1].key;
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
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-1.5 dark:border-neutral-700">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[9px] font-medium uppercase tracking-widest text-neutral-400">Research Log</span>
          <span className="font-mono text-[8px] text-neutral-300 dark:text-neutral-600">{totalWords} words</span>
          <span className="font-mono text-[8px] text-neutral-300 dark:text-neutral-600">{activeSections}/7 sections</span>
          {lastEdited && (
            <span className={cn(
              "font-mono text-[8px] transition-opacity",
              lastEdited === "saved" ? "text-success" : lastEdited === "editing..." ? "text-accent" : "text-neutral-400"
            )}>
              {lastEdited === "saved" ? "• Saved" : lastEdited === "editing..." ? "○ Editing" : lastEdited}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {focused && (
            <span className="font-mono text-[8px] text-accent">
              {sections.find((s) => s.key === focused)?.label}
              {cursorPos && cursorPos.section === focused && ` · Ln ${cursorPos.line}, Col ${cursorPos.col}`}
            </span>
          )}
          <button
            onClick={() => setShowFocusMode(!showFocusMode)}
            className={cn("font-mono text-[8px] px-1.5 py-0.5 transition-colors", showFocusMode ? "bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300" : "text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300")}
          >
            {showFocusMode ? "Exit focus" : "Focus"}
          </button>
          {collapsed.size > 0 && (
            <button onClick={() => setCollapsed(new Set())} className="font-mono text-[8px] text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300">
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
            const wordCount = data[section.key]?.split(/\s+/).filter(Boolean).length || 0;

            return (
              <div key={section.key} className={cn("transition-colors duration-200", isFocused && "bg-neutral-50 dark:bg-neutral-900/50")}>
                <button
                  onClick={() => toggleCollapse(section.key)}
                  className="flex items-center gap-2 w-full px-4 py-1.5 text-left hover:bg-neutral-50 dark:hover:bg-neutral-900/30 group"
                >
                  <span className={cn(
                    "font-mono text-[10px] font-medium tracking-wider transition-colors",
                    hasContent ? "text-neutral-700 dark:text-neutral-300" : "text-neutral-400"
                  )}>
                    {section.label}
                  </span>
                  {hasContent && <span className="text-success text-[9px]">✓</span>}
                  <span className="font-mono text-[8px] text-neutral-300 dark:text-neutral-600 opacity-0 group-hover:opacity-100 transition-opacity">
                    {wordCount}w
                  </span>
                  <span className="font-mono text-[8px] text-neutral-300 dark:text-neutral-600 ml-auto">
                    {isCollapsed ? "[+]" : "[-]"}
                  </span>
                </button>
                {!isCollapsed && (
                  <div className="px-4 pb-2.5 animate-in fade-in duration-200">
                    <textarea
                      ref={(el) => { textareaRefs.current[section.key] = el; }}
                      value={data[section.key]}
                      onChange={(e) => handleChange(section.key, e.target.value)}
                      onFocus={() => { setFocused(section.key); updateCursorPos(section.key); }}
                      onBlur={() => setFocused(null)}
                      onSelect={() => updateCursorPos(section.key)}
                      onKeyDown={(e) => handleKeyDown(e, section.key)}
                      placeholder={section.placeholder}
                      rows={Math.max(2, Math.ceil((data[section.key]?.length || 0) / 60) + 1)}
                      className="w-full resize-none border-0 bg-transparent p-0 font-mono text-[13px] leading-relaxed text-neutral-800 placeholder-neutral-300 outline-none dark:text-neutral-200 dark:placeholder-neutral-600 transition-colors"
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
});
