"use client";

import Link from "next/link";
import { useState } from "react";
import { challenges } from "@/lib/challenges";
import { Category } from "@/types";
import { cn } from "@/lib/utils";

const categories: { key: Category | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "mathematics", label: "Math" },
  { key: "physics", label: "Physics" },
  { key: "programming", label: "Code" },
  { key: "engineering", label: "Engineering" },
  { key: "biology", label: "Biology" },
];

const categoryIcon: Record<string, string> = {
  mathematics: "∑",
  physics: "∆",
  programming: "{}",
  engineering: "⚙",
  biology: "🧬",
};

export default function Home() {
  const [activeCategory, setActiveCategory] = useState<Category | "all">("all");
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);

  const filtered =
    activeCategory === "all"
      ? challenges
      : challenges.filter((c) => c.category === activeCategory);

  const grouped = filtered.reduce(
    (acc, c) => {
      const group = c.category;
      if (!acc[group]) acc[group] = [];
      acc[group].push(c);
      return acc;
    },
    {} as Record<string, typeof challenges>
  );

  return (
    <div className="mx-auto max-w-5xl px-8 pt-12">
      {/* Hero */}
      <section className="py-20 md:py-24">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.25em] text-neutral-400 animate-fade-up">
            ThinkForge
          </p>
          <h1 className="mt-5 text-3xl font-light leading-tight tracking-tight md:text-4xl text-neutral-900 dark:text-neutral-50 animate-fade-up animate-fade-up-d1">
            Don&apos;t ask for answers.
            <br />
            <span className="font-semibold">Build better thinking.</span>
          </h1>
          <p className="mt-3 max-w-lg font-mono text-sm leading-relaxed text-neutral-500 dark:text-neutral-400 animate-fade-up animate-fade-up-d2">
            A cognitive coaching workspace that guides you with questions,
            not answers. Choose a challenge and start thinking.
          </p>
        </div>
      </section>

      {/* Explorer */}
      <section className="pb-20">
        <div className="flex items-center gap-4 mb-6">
          <h2 className="font-mono text-[10px] font-medium uppercase tracking-[0.25em] text-neutral-400">
            Explorer
          </h2>
          <div className="flex gap-1">
            {categories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={cn(
                  "px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider transition-colors",
                  activeCategory === cat.key
                    ? "bg-neutral-900 text-neutral-50 dark:bg-neutral-50 dark:text-neutral-900"
                    : "text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300"
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {Object.entries(grouped).map(([group, chals]) => (
            <div key={group}>
              <button
                onClick={() =>
                  setExpandedGroup(expandedGroup === group ? null : group)
                }
                className="flex items-center gap-2 w-full px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50 dark:hover:text-neutral-200 dark:hover:bg-neutral-900/30 transition-colors"
              >
                <span className="text-neutral-300 dark:text-neutral-600">
                  {expandedGroup === group ? "▾" : "▸"}
                </span>
                <span>{categoryIcon[group] || "?"}</span>
                <span>{group}</span>
                <span className="text-neutral-300 dark:text-neutral-600 font-normal normal-case ml-auto">
                  {chals.length} challenge{chals.length > 1 ? "s" : ""}
                </span>
              </button>
              {expandedGroup === group && (
                <div className="ml-6 space-y-0.5">
                  {chals.map((ch) => (
                    <Link
                      key={ch.id}
                      href={`/workspace/${ch.id}`}
                      className="flex items-center gap-3 px-3 py-1.5 group hover:bg-neutral-50 dark:hover:bg-neutral-900/30 transition-colors"
                    >
                      <span className="font-mono text-[12px] text-neutral-700 group-hover:text-neutral-900 dark:text-neutral-300 dark:group-hover:text-neutral-50">
                        {ch.title}
                      </span>
                      <span className="font-mono text-[9px] text-neutral-300 dark:text-neutral-600 ml-auto">
                        {ch.difficulty}
                      </span>
                      <span className="font-mono text-[9px] text-neutral-300 dark:text-neutral-600">
                        {ch.estimatedTime}m
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          {Object.keys(grouped).length === 0 && (
            <p className="font-mono text-xs text-neutral-400 px-3 py-4">
              No challenges in this category yet.
            </p>
          )}
        </div>
      </section>

      {/* How Thinking Works */}
      <section className="pb-20 border-t border-neutral-200 dark:border-neutral-700 pt-10">
        <div className="grid grid-cols-3 gap-10">
          <div>
            <div className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-400 mb-2">
              01
            </div>
            <h3 className="font-mono text-sm font-medium text-neutral-800 dark:text-neutral-200 mb-1.5">
              Choose a challenge
            </h3>
            <p className="font-mono text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
              Pick a STEM problem that interests you. Each challenge is designed to develop specific reasoning skills.
            </p>
          </div>
          <div>
            <div className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-400 mb-2">
              02
            </div>
            <h3 className="font-mono text-sm font-medium text-neutral-800 dark:text-neutral-200 mb-1.5">
              Think in the notebook
            </h3>
            <p className="font-mono text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
              Organize your observations, hypotheses, and reasoning in structured sections. Write freely.
            </p>
          </div>
          <div>
            <div className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-400 mb-2">
              03
            </div>
            <h3 className="font-mono text-sm font-medium text-neutral-800 dark:text-neutral-200 mb-1.5">
              Get guided, not answered
            </h3>
            <p className="font-mono text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
              The Thinking Partner responds with questions, observations, and progressive hints. You solve it.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-24">
        <div className="border border-neutral-200 dark:border-neutral-700 p-8 text-center">
          <p className="font-mono text-xs text-neutral-400 mb-3 uppercase tracking-widest">
            Ready to think?
          </p>
          <p className="font-mono text-xl font-light text-neutral-700 dark:text-neutral-300 mb-5">
            Pick a challenge from the explorer above.
          </p>
          <Link
            href="#"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inline-block px-6 py-2.5 font-mono text-xs border border-neutral-300 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-600 dark:text-neutral-300 dark:hover:bg-neutral-800 transition-colors"
          >
            Explore challenges
          </Link>
        </div>
      </section>
    </div>
  );
}
