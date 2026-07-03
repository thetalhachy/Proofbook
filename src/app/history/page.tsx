"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { challenges } from "@/lib/challenges";
import { Session } from "@/types";

const categoryIcon: Record<string, string> = {
  mathematics: "∑",
  physics: "∆",
  programming: "{}",
  engineering: "⚙",
  biology: "🧬",
};

export default function HistoryPage() {
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("thinkforge_sessions");
    if (stored) {
      try {
        setSessions(JSON.parse(stored));
      } catch {
        // ignore
      }
    }
  }, []);

  const getChallenge = (id: string) => challenges.find((c) => c.id === id);

  return (
    <div className="mx-auto max-w-4xl px-8 pt-12 pb-20">
      <div className="mb-8">
        <h1 className="text-2xl font-light tracking-tight text-neutral-900 dark:text-neutral-50">
          Session History
        </h1>
        <p className="mt-1 font-mono text-xs text-neutral-400">
          {sessions.length === 0
            ? "No sessions yet. Complete a challenge to see your history."
            : `${sessions.length} session${sessions.length === 1 ? "" : "s"} saved`}
        </p>
      </div>

      {sessions.length === 0 && (
        <div className="py-16 text-center border border-neutral-200 dark:border-neutral-700">
          <p className="font-mono text-sm text-neutral-400">
            Start a challenge to begin tracking your thinking.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block font-mono text-sm text-neutral-700 underline underline-offset-4 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-neutral-50"
          >
            Browse challenges &rarr;
          </Link>
        </div>
      )}

      <div className="space-y-2">
        {sessions
          .sort((a, b) => b.startedAt - a.startedAt)
          .map((session) => {
            const challenge = getChallenge(session.challengeId);
            return (
              <div
                key={session.id}
                className="border border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600 transition-colors"
              >
                <div className="px-4 py-3 flex items-center gap-3">
                  <span className="font-mono text-xs text-neutral-300 dark:text-neutral-600 shrink-0">
                    {categoryIcon[challenge?.category || ""] || "?"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-mono text-[12px] font-medium text-neutral-800 dark:text-neutral-200 truncate">
                        {challenge?.title || "Unknown Challenge"}
                      </h3>
                      {challenge && (
                        <span className="font-mono text-[8px] uppercase tracking-wider text-neutral-400 border border-neutral-200 dark:border-neutral-700 px-1 py-0.5 shrink-0">
                          {challenge.difficulty}
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-[10px] text-neutral-400 mt-0.5">
                      {challenge?.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 font-mono text-[9px] text-neutral-400">
                    <span>
                      {new Date(session.startedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <span className="text-neutral-200 dark:text-neutral-700">|</span>
                    <span>{Math.floor(session.timeSpent / 60)} min</span>
                    <span className="text-neutral-200 dark:text-neutral-700">|</span>
                    <span>{session.hintsUsed.length} hints</span>
                  </div>
                </div>
                {session.events && session.events.length > 0 && (
                  <div className="px-4 pb-3 flex items-center gap-1.5 flex-wrap">
                    {session.events.slice(0, 6).map((ev) => (
                      <span
                        key={ev.id}
                        className="font-mono text-[8px] text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.5"
                      >
                        {ev.label}
                      </span>
                    ))}
                    {session.events.length > 6 && (
                      <span className="font-mono text-[8px] text-neutral-300">
                        +{session.events.length - 6}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}
