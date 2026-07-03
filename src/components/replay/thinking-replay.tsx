"use client";

import { ThinkingReplay } from "@/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

interface ThinkingReplayProps {
  replay: ThinkingReplay;
}

export function ThinkingReplayView({ replay }: ThinkingReplayProps) {
  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8">
        <h1 className="font-mono text-lg font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
          Thinking Replay
        </h1>
        <p className="mt-1 font-mono text-xs text-neutral-400">
          A reconstruction of your thinking process
        </p>
      </div>

      <div className="space-y-8">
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
            <ul className="list-disc space-y-2 pl-4">
              {replay.turningPoints.map((point, i) => (
                <li
                  key={i}
                  className="font-mono text-sm text-neutral-700 dark:text-neutral-300"
                >
                  {point}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {replay.mistakes.length > 0 && (
          <Section title="Missteps">
            <ul className="list-disc space-y-2 pl-4">
              {replay.mistakes.map((mistake, i) => (
                <li
                  key={i}
                  className="font-mono text-sm text-neutral-700 dark:text-neutral-300"
                >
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
            <ul className="list-disc space-y-2 pl-4">
              {replay.hintsUsed.map((hint, i) => (
                <li
                  key={i}
                  className="font-mono text-sm text-neutral-700 dark:text-neutral-300"
                >
                  {hint}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {replay.suggestedImprovements.length > 0 && (
          <Section title="For Next Time">
            <ul className="list-disc space-y-2 pl-4">
              {replay.suggestedImprovements.map((suggestion, i) => (
                <li
                  key={i}
                  className="font-mono text-sm text-neutral-700 dark:text-neutral-300"
                >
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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-3 font-mono text-[11px] font-medium uppercase tracking-widest text-neutral-400">
        {title}
      </h2>
      <Separator className="mb-4" />
      {children}
    </div>
  );
}
