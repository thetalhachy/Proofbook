"use client";

import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface ScratchpadProps {
  content: string;
  onChange: (content: string) => void;
  className?: string;
}

export function Scratchpad({ content, onChange, className }: ScratchpadProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = "auto";
      ta.style.height = ta.scrollHeight + "px";
    }
  }, [content]);

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2 dark:border-neutral-700">
        <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-neutral-400">
          Scratchpad
        </span>
        <span className="font-mono text-[10px] text-neutral-300 dark:text-neutral-600">
          markdown supported
        </span>
      </div>
      <textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Write your thoughts, assumptions, and reasoning here..."
        className="flex-1 resize-none border-0 bg-transparent p-4 font-mono text-sm leading-relaxed text-neutral-800 placeholder-neutral-300 outline-none dark:text-neutral-200 dark:placeholder-neutral-600"
        spellCheck={false}
      />
    </div>
  );
}
