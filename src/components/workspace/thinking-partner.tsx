"use client";

import { useState, useRef, useEffect } from "react";
import { CoachMessage } from "@/types";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ThinkingPartnerProps {
  messages: CoachMessage[];
  onSendMessage: (content: string) => void;
  loading: boolean;
}

export function ThinkingPartner({
  messages,
  onSendMessage,
  loading,
}: ThinkingPartnerProps) {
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

  const isCoachAnnotation = (content: string) =>
    content.startsWith("[Hint") || content.includes("?") || messages.length > 0;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2 dark:border-neutral-700">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-neutral-400">
            Thinking Partner
          </span>
          <span className="font-mono text-[9px] text-neutral-300 dark:text-neutral-600">
            peer review
          </span>
        </div>
        <span className="font-mono text-[9px] text-neutral-300 dark:text-neutral-600">
          {messages.length} notes
        </span>
      </div>

      <ScrollArea className="flex-1" ref={scrollRef}>
        <div className="p-3 space-y-3">
          {messages.length === 0 && (
            <div className="border-l-2 border-neutral-200 dark:border-neutral-700 pl-3 py-1">
              <div className="font-mono text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-1">
                Note
              </div>
              <p className="font-mono text-[11px] text-neutral-400 italic leading-relaxed">
                Share your reasoning above and the Thinking Partner will respond
                with observations and questions.
              </p>
            </div>
          )}
          {messages.map((msg) =>
            msg.role === "coach" ? (
              <Annotation key={msg.id} message={msg} />
            ) : (
              <StudentNote key={msg.id} message={msg} />
            )
          )}
          {loading && (
            <div className="border-l-2 border-dashed border-neutral-200 dark:border-neutral-700 pl-3 py-1">
              <div className="font-mono text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-1">
                Considering
              </div>
              <div className="flex gap-1">
                <span className="h-1 w-1 rounded-full bg-neutral-300 thinking-pulse" />
                <span className="h-1 w-1 rounded-full bg-neutral-300 thinking-pulse" style={{ animationDelay: "0.3s" }} />
                <span className="h-1 w-1 rounded-full bg-neutral-300 thinking-pulse" style={{ animationDelay: "0.6s" }} />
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
            className="flex-1 resize-none border border-neutral-200 bg-transparent px-3 py-2 font-mono text-[11px] text-neutral-800 outline-none placeholder-neutral-300 focus:border-neutral-400 dark:border-neutral-700 dark:text-neutral-200 dark:placeholder-neutral-600 dark:focus:border-neutral-500"
            spellCheck={false}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="px-3 py-2 font-mono text-[10px] border border-neutral-200 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-40 disabled:pointer-events-none dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          >
            Share
          </button>
        </div>
      </form>
    </div>
  );
}

function Annotation({ message }: { message: CoachMessage }) {
  const isHint = message.content.startsWith("[Hint");
  const isQuestion = message.content.includes("?");
  const label = isHint
    ? "Hint"
    : isQuestion
      ? "Question"
      : "Observation";

  const containerClass = isHint
    ? "border-l-2 border-hint"
    : isQuestion
      ? "border-l-2 border-accent"
      : "border-l-2 border-neutral-300";

  return (
    <div className={cn("pl-3 py-1", containerClass)}>
      <div className="font-mono text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-0.5">
        {label}
      </div>
      <p className="font-mono text-[11px] text-neutral-700 dark:text-neutral-300 leading-relaxed">
        {message.content}
      </p>
    </div>
  );
}

function StudentNote({ message }: { message: CoachMessage }) {
  return (
    <div className="pl-3 py-1 border-l-2 border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-900/30">
      <div className="font-mono text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-0.5 flex items-center gap-2">
        <span>You</span>
        <span className="text-neutral-200 dark:text-neutral-700 font-normal">·</span>
        <span className="font-normal normal-case text-neutral-300">
          {new Date(message.timestamp).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
      <p className="font-mono text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
        {message.content}
      </p>
    </div>
  );
}
