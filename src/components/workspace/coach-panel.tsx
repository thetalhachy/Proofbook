"use client";

import { useState, useRef, useEffect } from "react";
import { CoachMessage, HintLevel } from "@/types";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

interface CoachPanelProps {
  messages: CoachMessage[];
  onSendMessage: (content: string) => void;
  loading: boolean;
}

export function CoachPanel({ messages, onSendMessage, loading }: CoachPanelProps) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSendMessage(input.trim());
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2 dark:border-neutral-700">
        <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-neutral-400">
          AI Coach
        </span>
        <span className="font-mono text-[10px] text-neutral-300 dark:text-neutral-600">
          Socrates mode
        </span>
      </div>

      <ScrollArea className="flex-1" ref={scrollRef}>
        <div className="p-4 space-y-4">
          {messages.length === 0 && (
            <p className="font-mono text-xs text-neutral-400 italic">
              The coach is waiting for you to share your thinking...
            </p>
          )}
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex",
                msg.role === "student" ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={cn(
                  "max-w-[85%] px-3 py-2 font-mono text-xs leading-relaxed",
                  msg.role === "student"
                    ? "bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200"
                    : "bg-transparent text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700"
                )}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="max-w-[85%] px-3 py-2 font-mono text-xs leading-relaxed text-neutral-400 border border-dashed border-neutral-200 dark:border-neutral-700">
                Thinking...
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <form onSubmit={handleSubmit} className="border-t border-neutral-200 p-3 dark:border-neutral-700">
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Share your reasoning..."
            rows={1}
            className="flex-1 resize-none border border-neutral-200 bg-transparent px-3 py-2 font-mono text-xs text-neutral-800 outline-none placeholder-neutral-300 focus:border-neutral-400 dark:border-neutral-700 dark:text-neutral-200 dark:placeholder-neutral-600 dark:focus:border-neutral-500"
            spellCheck={false}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="px-3 py-2 font-mono text-xs border border-neutral-200 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-40 disabled:pointer-events-none dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
