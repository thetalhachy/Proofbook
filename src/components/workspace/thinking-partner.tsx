"use client";

import { useState, useRef, useEffect, useMemo, memo } from "react";
import { CoachMessage } from "@/types";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ThinkingPartnerProps {
  messages: CoachMessage[];
  onSendMessage: (content: string) => void;
  loading: boolean;
}

function classifyMessage(content: string, isCoach: boolean): { type: string; color: string } {
  if (!isCoach) return { type: "note", color: "border-neutral-300" };
  if (content.startsWith("[Hint")) return { type: "Suggestion", color: "border-amber-400" };
  if (content.includes("?")) return { type: "Question", color: "border-blue-400" };
  if (content.includes("challenge") || content.includes("consider") || content.includes("what if"))
    return { type: "Challenge", color: "border-violet-400" };
  return { type: "Observation", color: "border-neutral-400" };
}

export const ThinkingPartner = memo(function ThinkingPartner({ messages, onSendMessage, loading }: ThinkingPartnerProps) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSendMessage(input.trim());
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(e); }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-1.5 dark:border-neutral-700">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[9px] font-medium uppercase tracking-widest text-neutral-400">Research Mentor</span>
          <span className="font-mono text-[8px] text-neutral-300 dark:text-neutral-600">annotations</span>
        </div>
        <span className="font-mono text-[8px] text-neutral-300 dark:text-neutral-600">{messages.length} notes</span>
      </div>

      <ScrollArea className="flex-1" ref={scrollRef}>
        <div className="p-3 space-y-2.5">
          {messages.length === 0 && (
            <div className="border-l-2 border-neutral-200 dark:border-neutral-700 pl-3 py-1.5">
              <div className="font-mono text-[8px] font-medium text-neutral-400 uppercase tracking-wider mb-1">Note</div>
              <p className="font-mono text-[10px] text-neutral-400 italic leading-relaxed">
                Share your reasoning and the mentor will respond with observations and questions.
              </p>
            </div>
          )}
          {messages.map((msg) =>
            msg.role === "coach" ? (
              <CoachAnnotation key={msg.id} message={msg} />
            ) : (
              <ResearcherNote key={msg.id} message={msg} />
            )
          )}
          {loading && (
            <div className="border-l-2 border-dashed border-neutral-200 dark:border-neutral-700 pl-3 py-1.5">
              <div className="font-mono text-[8px] font-medium text-neutral-400 uppercase tracking-wider mb-1">Considering</div>
              <div className="flex gap-1">
                <span className="h-1 w-1 rounded-full bg-neutral-300 thinking-pulse" />
                <span className="h-1 w-1 rounded-full bg-neutral-300 thinking-pulse" style={{ animationDelay: "0.3s" }} />
                <span className="h-1 w-1 rounded-full bg-neutral-300 thinking-pulse" style={{ animationDelay: "0.6s" }} />
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <form onSubmit={handleSubmit} className="border-t border-neutral-200 p-2.5 dark:border-neutral-700">
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Share your reasoning..."
            rows={1}
            className="flex-1 resize-none border border-neutral-200 bg-transparent px-2.5 py-1.5 font-mono text-[10px] text-neutral-800 outline-none placeholder-neutral-300 focus:border-neutral-400 dark:border-neutral-700 dark:text-neutral-200 dark:placeholder-neutral-600 dark:focus:border-neutral-500"
            spellCheck={false}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="px-2.5 py-1.5 font-mono text-[9px] border border-neutral-200 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-40 disabled:pointer-events-none dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          >
            Share
          </button>
        </div>
      </form>
    </div>
  );
});

const CoachAnnotation = memo(function CoachAnnotation({ message }: { message: CoachMessage }) {
  const { type, color } = useMemo(() => classifyMessage(message.content, true), [message.content]);
  return (
    <div className={cn("pl-3 py-1.5 border-l-2", color)}>
      <div className="font-mono text-[8px] font-medium text-neutral-400 uppercase tracking-wider mb-0.5">{type}</div>
      <p className="font-mono text-[10px] text-neutral-700 dark:text-neutral-300 leading-relaxed">{message.content}</p>
    </div>
  );
});

const ResearcherNote = memo(function ResearcherNote({ message }: { message: CoachMessage }) {
  return (
    <div className="pl-3 py-1.5 border-l-2 border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-900/30">
      <div className="font-mono text-[8px] font-medium text-neutral-400 uppercase tracking-wider mb-0.5 flex items-center gap-2">
        <span>You</span>
        <span className="text-neutral-200 dark:text-neutral-700 font-normal">·</span>
        <span className="font-normal normal-case text-neutral-300">
          {new Date(message.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
      <p className="font-mono text-[10px] text-neutral-600 dark:text-neutral-400 leading-relaxed">{message.content}</p>
    </div>
  );
});
