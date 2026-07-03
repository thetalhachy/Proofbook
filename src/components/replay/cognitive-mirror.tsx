"use client";

import { memo } from "react";
import { CognitiveProfile } from "@/types";

interface CognitiveMirrorProps {
  profile: CognitiveProfile;
}

function StarRating({ value }: { value: number }) {
  return (
    <span className="font-mono text-[15px] tracking-wider text-neutral-300 dark:text-neutral-600">
      {"★".repeat(value)}{"☆".repeat(5 - value)}
    </span>
  );
}

export const CognitiveMirror = memo(function CognitiveMirror({ profile }: CognitiveMirrorProps) {
  const traits = [
    { label: "Observation Quality", value: profile.observationQuality },
    { label: "Hypothesis Testing", value: profile.hypothesisTesting },
    { label: "Persistence", value: profile.persistence },
    { label: "Verification", value: profile.verification },
    { label: "Flexibility", value: profile.flexibility },
  ];

  return (
    <div className="mx-auto max-w-2xl px-10 py-16">
      <div className="mb-12">
        <div className="font-mono text-[11px] font-medium uppercase tracking-[0.25em] text-neutral-400 mb-4">
          Session Complete
        </div>
        <h1 className="text-3xl font-light tracking-tight text-neutral-900 dark:text-neutral-50">
          Cognitive Mirror
        </h1>
        <p className="mt-2 font-mono text-[15px] text-neutral-400">
          A reflection of your thinking patterns
        </p>
      </div>

      <div className="space-y-12">
        <div>
          <h2 className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400">Thinking Style</h2>
          <div className="w-8 h-px bg-neutral-200 dark:bg-neutral-700 mb-4" />
          <p className="font-mono text-[16px] leading-relaxed text-neutral-700 dark:text-neutral-300">
            {profile.thinkingStyle}
          </p>
        </div>

        <div>
          <h2 className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400">Thinking Profile</h2>
          <div className="w-8 h-px bg-neutral-200 dark:bg-neutral-700 mb-4" />
          <div className="space-y-4">
            {traits.map((trait) => (
              <div key={trait.label} className="flex items-center justify-between">
                <span className="font-mono text-[14px] text-neutral-700 dark:text-neutral-300">{trait.label}</span>
                <StarRating value={trait.value} />
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400">Growth Suggestion</h2>
          <div className="w-8 h-px bg-neutral-200 dark:bg-neutral-700 mb-4" />
          <p className="font-mono text-[16px] leading-relaxed text-neutral-700 dark:text-neutral-300">
            {profile.growthSuggestion}
          </p>
        </div>
      </div>
    </div>
  );
});
