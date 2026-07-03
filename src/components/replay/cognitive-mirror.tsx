"use client";

import { memo } from "react";
import { CognitiveProfile } from "@/types";
import { Separator } from "@/components/ui/separator";

interface CognitiveMirrorProps {
  profile: CognitiveProfile;
}

function StarRating({ value }: { value: number }) {
  return (
    <span className="font-mono text-[11px] tracking-wider text-neutral-400">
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
    <div className="mx-auto max-w-2xl px-8 py-16">
      <div className="mb-10">
        <div className="font-mono text-[9px] font-medium uppercase tracking-[0.25em] text-neutral-400 mb-3">
          Session Complete
        </div>
        <h1 className="text-2xl font-light tracking-tight text-neutral-900 dark:text-neutral-50">
          Cognitive Mirror
        </h1>
        <p className="mt-1.5 font-mono text-xs text-neutral-400">
          A reflection of your thinking patterns
        </p>
      </div>

      <div className="space-y-10">
        <div>
          <h2 className="mb-3 font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-neutral-400">
            Thinking Style
          </h2>
          <Separator className="mb-4" />
          <p className="font-mono text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
            {profile.thinkingStyle}
          </p>
        </div>

        <div>
          <h2 className="mb-4 font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-neutral-400">
            Thinking Profile
          </h2>
          <Separator className="mb-4" />
          <div className="space-y-3">
            {traits.map((trait) => (
              <div key={trait.label} className="flex items-center justify-between">
                <span className="font-mono text-xs text-neutral-700 dark:text-neutral-300">{trait.label}</span>
                <StarRating value={trait.value} />
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-3 font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-neutral-400">
            Growth Suggestion
          </h2>
          <Separator className="mb-4" />
          <p className="font-mono text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
            {profile.growthSuggestion}
          </p>
        </div>
      </div>
    </div>
  );
});
