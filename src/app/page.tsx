"use client";

import Link from "next/link";
import { useState } from "react";
import { challenges } from "@/lib/challenges";
import { Badge } from "@/components/ui/badge";
import { Category } from "@/types";
import { cn } from "@/lib/utils";

const categoryLabels: Record<Category, string> = {
  mathematics: "Mathematics",
  physics: "Physics",
  programming: "Programming",
  engineering: "Engineering",
  biology: "Biology",
};

const categories: Category[] = [
  "mathematics",
  "physics",
  "programming",
  "engineering",
  "biology",
];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState<Category | "all">("all");

  const filtered =
    activeCategory === "all"
      ? challenges
      : challenges.filter((c) => c.category === activeCategory);

  return (
    <div className="mx-auto max-w-4xl px-6">
      <section className="py-24 md:py-32">
        <div className="max-w-xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400">
            ThinkForge
          </p>
          <h1 className="mt-6 text-4xl font-light leading-tight tracking-tight md:text-5xl text-neutral-900 dark:text-neutral-50">
            Don&apos;t ask for answers.
            <br />
            <span className="font-semibold">Build better thinking.</span>
          </h1>
          <p className="mt-4 max-w-md font-mono text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
            AI should never replace thinking. It should train it.
            <br />
            ThinkForge is a cognitive coach that guides you with questions, not answers.
          </p>
          <div className="mt-2 font-mono text-xs text-neutral-300 dark:text-neutral-600">
            Socratic questioning &middot; Progressive hints &middot; Thinking replay
          </div>
        </div>
      </section>

      <section className="pb-24">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400">
            Challenges
          </h2>
          <div className="flex gap-1">
            <button
              onClick={() => setActiveCategory("all")}
              className={cn(
                "px-2 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors",
                activeCategory === "all"
                  ? "bg-neutral-900 text-neutral-50 dark:bg-neutral-50 dark:text-neutral-900"
                  : "text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300"
              )}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "px-2 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors",
                  activeCategory === cat
                    ? "bg-neutral-900 text-neutral-50 dark:bg-neutral-50 dark:text-neutral-900"
                    : "text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300"
                )}
              >
                {categoryLabels[cat]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((challenge) => (
            <Link
              key={challenge.id}
              href={`/workspace/${challenge.id}`}
              className="group border border-neutral-200 p-5 transition-all hover:border-neutral-400 dark:border-neutral-700 dark:hover:border-neutral-500"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-mono text-sm font-medium text-neutral-900 group-hover:text-neutral-700 dark:text-neutral-50 dark:group-hover:text-neutral-300">
                    {challenge.title}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-neutral-500 dark:text-neutral-400">
                    {challenge.description}
                  </p>
                </div>
                <Badge variant="category" className="shrink-0">
                  {categoryLabels[challenge.category]}
                </Badge>
              </div>
              <div className="mt-3 flex items-center gap-3 font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                <span>{challenge.difficulty}</span>
                <span>&middot;</span>
                <span>{challenge.estimatedTime} min</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
