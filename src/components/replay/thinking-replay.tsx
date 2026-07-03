"use client";

import { ThinkingReplay } from "@/types";
import { Separator } from "@/components/ui/separator";

interface ThinkingReplayProps {
  replay: ThinkingReplay;
}

export function ThinkingReplayView({ replay }: ThinkingReplayProps) {
  return (
    <div className="mx-auto max-w-2xl px-8 py-16">
      <div className="mb-10">
        <div className="font-mono text-[10px] font-medium uppercase tracking-[0.25em] text-neutral-400 mb-3">
          Session Complete
        </div>
        <h1 className="text-2xl font-light tracking-tight text-neutral-900 dark:text-neutral-50">
          Thinking Replay
        </h1>
        <p className="mt-1.5 font-mono text-xs text-neutral-400">
          A reconstruction of your reasoning process
        </p>
      </div>

      <div className="space-y-10">
        <Section title="Summary">
          <p className="font-mono text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
            {replay.summary}
          </p>
        </Section>

        <Section title="Reasoning Strategy">
          <p className="font-mono text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
            {replay.reasoningStrategy}
          </p>
        </Section>

        {replay.turningPoints.length > 0 && (
          <Section title="Turning Points">
            <ul className="space-y-2">
              {replay.turningPoints.map((point, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 font-mono text-sm text-neutral-700 dark:text-neutral-300"
                >
                  <span className="text-accent mt-0.5 shrink-0">&#x25B8;</span>
                  {point}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {replay.mistakes.length > 0 && (
          <Section title="Missteps">
            <ul className="space-y-2">
              {replay.mistakes.map((mistake, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 font-mono text-sm text-neutral-700 dark:text-neutral-300"
                >
                  <span className="text-hint mt-0.5 shrink-0">&#x25B8;</span>
                  {mistake}
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section title="Persistence">
          <p className="font-mono text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
            {replay.persistence}
          </p>
        </Section>

        {replay.hintsUsed.length > 0 && (
          <Section title="Hints Used">
            <ul className="space-y-2">
              {replay.hintsUsed.map((hint, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 font-mono text-sm text-neutral-700 dark:text-neutral-300"
                >
                  <span className="text-hint mt-0.5 shrink-0">&#x25B8;</span>
                  {hint}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {replay.suggestedImprovements.length > 0 && (
          <Section title="For Next Time">
            <ul className="space-y-2">
              {replay.suggestedImprovements.map((suggestion, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 font-mono text-sm text-neutral-700 dark:text-neutral-300"
                >
                  <span className="text-reflection mt-0.5 shrink-0">&#x25B8;</span>
                  {suggestion}
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h2 className="mb-3 font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-neutral-400">
        {title}
      </h2>
      <Separator className="mb-4" />
      {children}
    </div>
  );
}
