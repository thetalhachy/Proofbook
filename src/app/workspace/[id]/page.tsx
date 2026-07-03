"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { challenges } from "@/lib/challenges";
import { Challenge, CoachMessage, HintLevel, Session, ThinkingReplay } from "@/types";
import { generateId } from "@/lib/utils";
import { Scratchpad } from "@/components/scratchpad/scratchpad";
import { CoachPanel } from "@/components/workspace/coach-panel";
import { HintMeter } from "@/components/hints/hint-meter";
import { ThinkingReplayView } from "@/components/replay/thinking-replay";
import { COACH_SYSTEM_PROMPT } from "@/lib/prompts/coach";
import { generateCoachPrompt } from "@/lib/prompts/coach";
import { generateHintPrompt } from "@/lib/prompts/hint";
import { generateReflectionPrompt } from "@/lib/prompts/reflection";
import { generateReplayPrompt } from "@/lib/prompts/evaluation";
import { generateCoachResponse, generateHint, generateReplayAnalysis } from "@/lib/gemini";

export default function WorkspacePage() {
  const params = useParams();
  const router = useRouter();
  const challenge = challenges.find((c) => c.id === params.id);

  const [scratchpad, setScratchpad] = useState("");
  const [messages, setMessages] = useState<CoachMessage[]>([]);
  const [hintLevel, setHintLevel] = useState<HintLevel>(0);
  const [coachLoading, setCoachLoading] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [replay, setReplay] = useState<ThinkingReplay | null>(null);
  const [replayLoading, setReplayLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [sessionId] = useState(generateId);

  useEffect(() => {
    if (!challenge) {
      router.push("/");
    }
  }, [challenge, router]);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed((e) => e + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSendMessage = useCallback(
    async (content: string) => {
      if (!challenge) return;

      const studentMsg: CoachMessage = {
        id: generateId(),
        role: "student",
        content,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, studentMsg]);
      setCoachLoading(true);

      try {
        const userPrompt = generateCoachPrompt(
          challenge.problemStatement,
          content,
          messages.map((m) => ({ role: m.role, content: m.content })),
          hintLevel
        );
        const response = await generateCoachResponse(COACH_SYSTEM_PROMPT, userPrompt);

        const coachMsg: CoachMessage = {
          id: generateId(),
          role: "coach",
          content: response,
          timestamp: Date.now(),
          hintLevel,
        };
        setMessages((prev) => [...prev, coachMsg]);
      } catch {
        const fallbackMsg: CoachMessage = {
          id: generateId(),
          role: "coach",
          content: "I'm having trouble processing that. Could you rephrase your thinking?",
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, fallbackMsg]);
      } finally {
        setCoachLoading(false);
      }
    },
    [challenge, messages, hintLevel]
  );

  const handleRequestHint = useCallback(async () => {
    if (!challenge || hintLevel >= 5) return;
    const newLevel = (hintLevel + 1) as HintLevel;
    setHintLevel(newLevel);
    setHintLoading(true);

    try {
      const prompt = generateHintPrompt(
        challenge.problemStatement,
        messages.length > 0 ? messages[messages.length - 1].content : "",
        newLevel,
        messages.map((m) => ({ role: m.role, content: m.content }))
      );
      const hintText = await generateHint(prompt);

      const hintMsg: CoachMessage = {
        id: generateId(),
        role: "coach",
        content: `[Hint Level ${newLevel}/5] ${hintText}`,
        timestamp: Date.now(),
        hintLevel: newLevel,
      };
      setMessages((prev) => [...prev, hintMsg]);
    } catch {
      const fallbackMsg: CoachMessage = {
        id: generateId(),
        role: "coach",
        content: `[Hint Level ${newLevel}/5] Think about what assumptions you're making. What if you tried approaching this from a different angle?`,
        timestamp: Date.now(),
        hintLevel: newLevel,
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setHintLoading(false);
    }
  }, [challenge, hintLevel, messages]);

  const handleComplete = useCallback(async () => {
    if (!challenge) return;
    setIsComplete(true);
    setReplayLoading(true);

    try {
      const prompt = generateReplayPrompt(
        challenge.problemStatement,
        messages.map((m) => ({ role: m.role, content: m.content })),
        scratchpad,
        messages.filter((m) => m.hintLevel).map((m) => m.hintLevel!)
      );
      const analysisText = await generateReplayAnalysis(prompt);

      let replayData: ThinkingReplay;
      try {
        replayData = JSON.parse(analysisText);
      } catch {
        replayData = {
          reasoningStrategy: "You worked through the problem methodically.",
          mistakes: [],
          turningPoints: ["Your understanding evolved as you engaged with the problem."],
          persistence: "You persisted through the challenge.",
          hintsUsed: [],
          suggestedImprovements: ["Keep practicing this type of problem."],
          summary: "You engaged with the problem and developed your reasoning.",
        };
      }
      setReplay(replayData);

      const session: Session = {
        id: sessionId,
        challengeId: challenge.id,
        startedAt: Date.now() - elapsed * 1000,
        completedAt: Date.now(),
        messages,
        scratchpadContent: scratchpad,
        hintsUsed: messages.filter((m) => m.hintLevel).map((m) => m.hintLevel!),
        timeSpent: elapsed,
        replay: replayData,
      };

      try {
        const stored = JSON.parse(localStorage.getItem("thinkforge_sessions") || "[]");
        stored.push(session);
        localStorage.setItem("thinkforge_sessions", JSON.stringify(stored));
      } catch {
        // storage unavailable
      }
    } catch {
      setReplay({
        reasoningStrategy: "You worked through the problem.",
        mistakes: [],
        turningPoints: [],
        persistence: "You kept at it.",
        hintsUsed: [],
        suggestedImprovements: [],
        summary: "You completed the challenge.",
      });
    } finally {
      setReplayLoading(false);
    }
  }, [challenge, messages, scratchpad, elapsed, sessionId]);

  if (!challenge) return null;

  if (isComplete) {
    if (replayLoading) {
      return (
        <div className="flex items-center justify-center min-h-[80vh]">
          <p className="font-mono text-sm text-neutral-400">Analyzing your thinking...</p>
        </div>
      );
    }
    if (replay) {
      return <ThinkingReplayView replay={replay} />;
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-3rem)] max-w-6xl flex-col">
      <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-2 dark:border-neutral-700">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/")}
            className="font-mono text-[11px] text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300"
          >
            &larr; Back
          </button>
          <span className="font-mono text-[11px] text-neutral-700 dark:text-neutral-300">
            {challenge.title}
          </span>
          <span className="font-mono text-[10px] text-neutral-400">
            {challenge.difficulty}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-[11px] text-neutral-400 tabular-nums">
            {Math.floor(elapsed / 60)}:{(elapsed % 60).toString().padStart(2, "0")}
          </span>
          <button
            onClick={handleComplete}
            className="px-3 py-1 font-mono text-[11px] border border-neutral-200 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          >
            Complete
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex w-1/2 flex-col border-r border-neutral-200 dark:border-neutral-700">
          <div className="border-b border-neutral-200 px-4 py-3 dark:border-neutral-700">
            <h2 className="font-mono text-sm font-medium text-neutral-900 dark:text-neutral-50">
              {challenge.title}
            </h2>
            <p className="mt-1 font-mono text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
              {challenge.problemStatement}
            </p>
          </div>
          <div className="flex-1 overflow-hidden">
            <Scratchpad
              content={scratchpad}
              onChange={setScratchpad}
              className="h-full"
            />
          </div>
        </div>

        <div className="flex w-1/2 flex-col">
          <div className="flex-1 overflow-hidden">
            <CoachPanel
              messages={messages}
              onSendMessage={handleSendMessage}
              loading={coachLoading}
            />
          </div>
          <HintMeter
            currentLevel={hintLevel}
            onRequestHint={handleRequestHint}
            disabled={coachLoading}
            loading={hintLoading}
          />
        </div>
      </div>
    </div>
  );
}
