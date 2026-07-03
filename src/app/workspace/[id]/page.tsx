"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { challenges } from "@/lib/challenges";
import {
  Challenge,
  CoachMessage,
  HintLevel,
  Session,
  ThinkingReplay,
  NotebookData,
  ThinkingEvent,
  ThinkingEventType,
} from "@/types";
import { generateId } from "@/lib/utils";
import { Notebook } from "@/components/scratchpad/notebook";
import { ThinkingPartner } from "@/components/workspace/thinking-partner";
import { HintMeter } from "@/components/hints/hint-meter";
import { ThinkingTimeline } from "@/components/workspace/thinking-timeline";
import { ThinkingGraph } from "@/components/workspace/thinking-graph";
import { SessionMeta } from "@/components/workspace/session-meta";
import { ThinkingReplayView } from "@/components/replay/thinking-replay";
import { COACH_SYSTEM_PROMPT } from "@/lib/prompts/coach";
import { generateCoachPrompt } from "@/lib/prompts/coach";
import { generateHintPrompt } from "@/lib/prompts/hint";
import { generateReplayPrompt } from "@/lib/prompts/evaluation";
import { generateCoachResponse, generateHint, generateReplayAnalysis } from "@/lib/gemini";

const emptyNotebook: NotebookData = {
  observations: "",
  hypothesis: "",
  unknowns: "",
  reasoning: "",
  experiments: "",
  conclusion: "",
};

export default function WorkspacePage() {
  const params = useParams();
  const router = useRouter();
  const challenge = challenges.find((c) => c.id === params.id);
  const sessionIdRef = useRef(generateId());
  const startTimeRef = useRef(Date.now());

  const [notebook, setNotebook] = useState<NotebookData>(emptyNotebook);
  const [messages, setMessages] = useState<CoachMessage[]>([]);
  const [events, setEvents] = useState<ThinkingEvent[]>([]);
  const [hintLevel, setHintLevel] = useState<HintLevel>(0);
  const [coachLoading, setCoachLoading] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [replay, setReplay] = useState<ThinkingReplay | null>(null);
  const [replayLoading, setReplayLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [sessionNumber] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("thinkforge_sessions") || "[]");
      return stored.length + 1;
    } catch {
      return 1;
    }
  });

  useEffect(() => {
    if (!challenge) {
      router.push("/");
      return;
    }
    addEvent("started", "Session started");
  }, [challenge, router]);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed((e) => e + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const addEvent = useCallback(
    (type: ThinkingEventType, label: string, description?: string) => {
      const event: ThinkingEvent = {
        id: generateId(),
        type,
        label,
        description,
        timestamp: Date.now(),
      };
      setEvents((prev) => [...prev, event]);
    },
    []
  );

  const handleNotebookEvent = useCallback(
    (type: ThinkingEventType, label: string, description?: string) => {
      addEvent(type, label, description);
    },
    [addEvent]
  );

  const wordCount = Object.values(notebook).reduce(
    (sum, v) => sum + v.split(/\s+/).filter(Boolean).length,
    0
  );

  const handleSendMessage = useCallback(
    async (content: string) => {
      if (!challenge) return;

      addEvent("attempt", "Reasoning shared", content.slice(0, 60));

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

        const isQuestion = response.includes("?");
        addEvent(
          isQuestion ? "ai_question" : "observation",
          isQuestion ? "Question from partner" : "Partner observation",
          response.slice(0, 60)
        );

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
    [challenge, messages, hintLevel, addEvent]
  );

  const handleRequestHint = useCallback(async () => {
    if (!challenge || hintLevel >= 5) return;
    const newLevel = (hintLevel + 1) as HintLevel;
    setHintLevel(newLevel);

    addEvent("hint_requested", `Hint level ${newLevel} requested`);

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
  }, [challenge, hintLevel, messages, addEvent]);

  const handleComplete = useCallback(async () => {
    if (!challenge) return;
    setIsComplete(true);
    setReplayLoading(true);

    addEvent("reflection", "Session complete", "Generating thinking replay...");

    try {
      const prompt = generateReplayPrompt(
        challenge.problemStatement,
        messages.map((m) => ({ role: m.role, content: m.content })),
        Object.values(notebook).join("\n\n"),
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
        id: sessionIdRef.current,
        challengeId: challenge.id,
        startedAt: startTimeRef.current,
        completedAt: Date.now(),
        messages,
        scratchpadContent: Object.values(notebook).join("\n\n---\n\n"),
        notebook,
        events,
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
  }, [challenge, messages, notebook, events, elapsed, addEvent]);

  if (!challenge) return null;

  if (isComplete) {
    if (replayLoading) {
      return (
        <div className="flex items-center justify-center min-h-[80vh]">
          <div className="text-center">
            <div className="flex gap-1 justify-center mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-neutral-300 thinking-pulse" />
              <span className="h-1.5 w-1.5 rounded-full bg-neutral-300 thinking-pulse" style={{ animationDelay: "0.3s" }} />
              <span className="h-1.5 w-1.5 rounded-full bg-neutral-300 thinking-pulse" style={{ animationDelay: "0.6s" }} />
            </div>
            <p className="font-mono text-xs text-neutral-400">Analyzing your thinking...</p>
          </div>
        </div>
      );
    }
    if (replay) {
      return <ThinkingReplayView replay={replay} />;
    }
  }

  return (
    <div className="mx-auto flex h-screen max-w-7xl flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-1.5 dark:border-neutral-700">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/")}
            className="font-mono text-[11px] text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300"
          >
            &larr; Back
          </button>
          <span className="font-mono text-[11px] font-medium text-neutral-800 dark:text-neutral-200">
            {challenge.title}
          </span>
          <span className="font-mono text-[8px] uppercase tracking-wider text-neutral-400 border border-neutral-200 dark:border-neutral-700 px-1.5 py-0.5">
            {challenge.difficulty}
          </span>
        </div>
        <button
          onClick={handleComplete}
          className="px-3 py-1 font-mono text-[10px] border border-neutral-200 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
        >
          Complete session
        </button>
      </div>

      {/* Session metadata bar */}
      <SessionMeta
        sessionNumber={sessionNumber}
        elapsed={elapsed}
        hintLevel={hintLevel}
        wordCount={wordCount}
        isAutosaving={false}
        isComplete={false}
      />

      {/* Main workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left panel: Problem + Notebook + Timeline */}
        <div className="flex w-[65%] flex-col border-r border-neutral-200 dark:border-neutral-700">
          {/* Problem statement */}
          <div className="border-b border-neutral-200 px-4 py-3 dark:border-neutral-700 bg-neutral-50/30 dark:bg-neutral-900/30">
            <div className="font-mono text-[9px] font-medium uppercase tracking-widest text-neutral-400 mb-1.5">
              Problem
            </div>
            <p className="font-mono text-[12px] leading-relaxed text-neutral-700 dark:text-neutral-300 whitespace-pre-line">
              {challenge.problemStatement}
            </p>
          </div>

          {/* Notebook */}
          <div className="flex-1 overflow-hidden">
            <Notebook
              data={notebook}
              onChange={setNotebook}
              onEvent={handleNotebookEvent}
              className="h-full"
            />
          </div>

          {/* Timeline + Graph footer */}
          <div className="border-t border-neutral-200 dark:border-neutral-700">
            <div className="flex">
              <div className="w-1/2 border-r border-neutral-200 dark:border-neutral-700">
                <ThinkingTimeline events={events} />
              </div>
              <div className="w-1/2">
                <ThinkingGraph events={events} />
              </div>
            </div>
          </div>
        </div>

        {/* Right panel: Thinking Partner + Hint Meter */}
        <div className="flex w-[35%] flex-col">
          <div className="flex-1 overflow-hidden">
            <ThinkingPartner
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
