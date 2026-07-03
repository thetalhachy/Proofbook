"use client";

import { memo } from "react";
import { CognitiveProfile } from "@/types";
import { cn } from "@/lib/utils";

interface CognitiveMirrorProps {
  profile: CognitiveProfile;
}

function StarRow({ value }: { value: number }) {
  return (
    <span className="font-mono text-[22px] tracking-[0.15em] text-neutral-300 dark:text-neutral-600">
      {"★".repeat(value)}{"☆".repeat(5 - value)}
    </span>
  );
}

function Divider() {
  return <div className="w-full h-px bg-neutral-300 dark:bg-neutral-700 my-2" />;
}

export const CognitiveMirror = memo(function CognitiveMirror({ profile }: CognitiveMirrorProps) {
  const strengths: { label: string; value: number }[] = [];
  const weaknesses: { label: string; value: number }[] = [];

  const traits = [
    { label: "Observation", key: "observationQuality" as const },
    { label: "Experimentation", key: "hypothesisTesting" as const },
    { label: "Verification", key: "verification" as const },
    { label: "Adaptability", key: "flexibility" as const },
    { label: "Persistence", key: "persistence" as const },
  ];

  for (const t of traits) {
    const v = profile[t.key];
    if (v >= 4) strengths.push({ label: t.label, value: v });
    else if (v <= 2) weaknesses.push({ label: t.label, value: v });
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-10 py-16">
      {/* Header */}
      <div className="mb-8">
        <div className="font-mono text-[10px] font-medium uppercase tracking-[0.3em] text-neutral-400 mb-4">
          Session Complete
        </div>
        <h1 className="text-3xl font-light tracking-tight text-neutral-900 dark:text-neutral-50">
          Thinking Profile
        </h1>
      </div>

      {/* Top divider */}
      <div className="space-y-1 mb-6">
        <div className="h-px bg-neutral-300 dark:bg-neutral-700" />
        <div className="h-px bg-neutral-200 dark:bg-neutral-800" />
      </div>

      {/* Star ratings */}
      <div className="space-y-4 mb-6">
        {traits.map((trait) => (
          <div key={trait.key} className="flex items-center justify-between">
            <span className="font-mono text-[15px] tracking-wide text-neutral-700 dark:text-neutral-300 uppercase">{trait.label}</span>
            <StarRow value={profile[trait.key]} />
          </div>
        ))}
      </div>

      {/* Bottom divider */}
      <div className="space-y-1 mb-8">
        <div className="h-px bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-px bg-neutral-300 dark:bg-neutral-700" />
      </div>

      {/* Biggest Strength */}
      <div className="mb-6">
        <div className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-400 mb-2">
          Biggest Strength
        </div>
        <p className="font-mono text-[16px] leading-relaxed text-neutral-800 dark:text-neutral-200">
          {profile.thinkingStyle}
        </p>
      </div>

      <Divider />

      {/* Blind Spot */}
      <div className="my-6">
        <div className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-400 mb-2">
          Blind Spot
        </div>
        <p className="font-mono text-[16px] leading-relaxed text-neutral-700 dark:text-neutral-300">
          {profile.growthSuggestion}
        </p>
      </div>

      <Divider />

      {/* Next Challenge */}
      <div className="mt-6">
        <div className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-400 mb-2">
          Next Challenge
        </div>
        <p className="font-mono text-[16px] leading-relaxed text-neutral-600 dark:text-neutral-400 italic">
          {profile.growthSuggestion}
        </p>
      </div>

      {/* Bottom bar */}
      <div className="space-y-1 mt-12">
        <div className="h-px bg-neutral-300 dark:bg-neutral-700" />
        <div className="h-px bg-neutral-200 dark:bg-neutral-800" />
      </div>
    </div>
  );
});
