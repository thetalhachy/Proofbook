"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { challenges } from "@/lib/challenges";
import { Session } from "@/types";
import { Badge } from "@/components/ui/badge";

const categoryLabels: Record<string, string> = {
  mathematics: "Mathematics",
  physics: "Physics",
  programming: "Programming",
  engineering: "Engineering",
  biology: "Biology",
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
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-8">
        <h1 className="font-mono text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
          Session History
        </h1>
        <p className="mt-1 font-mono text-xs text-neutral-400">
          {sessions.length === 0
            ? "No sessions yet. Complete a challenge to see your history."
            : `${sessions.length} session${sessions.length === 1 ? "" : "s"} saved`}
        </p>
      </div>

      {sessions.length === 0 && (
        <div className="py-16 text-center">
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

      <div className="grid gap-3">
        {sessions
          .sort((a, b) => b.startedAt - a.startedAt)
          .map((session) => {
            const challenge = getChallenge(session.challengeId);
            return (
              <div
                key={session.id}
                className="border border-neutral-200 p-5 dark:border-neutral-700"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-mono text-sm font-medium text-neutral-900 dark:text-neutral-50">
                      {challenge?.title || "Unknown Challenge"}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-neutral-500 dark:text-neutral-400">
                      {challenge?.description}
                    </p>
                  </div>
                  {challenge && (
                    <Badge variant="category" className="shrink-0">
                      {categoryLabels[challenge.category] || challenge.category}
                    </Badge>
                  )}
                </div>
                <div className="mt-3 flex items-center gap-4 font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                  <span>
                    {new Date(session.startedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  <span>&middot;</span>
                  <span>
                    {Math.floor(session.timeSpent / 60)} min
                  </span>
                  <span>&middot;</span>
                  <span>{session.hintsUsed.length} hints</span>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
