"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { challenges } from "@/lib/challenges";
import {
  Challenge, CoachMessage, HintLevel, Session, ThinkingReplay,
  ResearchLogData, ResearchSectionKey, ThinkingEvent, ThinkingEventType,
  MapNode, MapNodeType, SessionState, ThinkingMetrics, CognitiveProfile,
} from "@/types";
import { generateId } from "@/lib/utils";
import { ResearchLog } from "@/components/scratchpad/research-log";
import { ThinkingPartner } from "@/components/workspace/thinking-partner";
import { HintMeter } from "@/components/hints/hint-meter";
import { ReasoningPath } from "@/components/workspace/reasoning-path";
import { LiveThinkingMap } from "@/components/workspace/live-thinking-map";
import { StatusBar } from "@/components/workspace/status-bar";
import { ProblemPanel } from "@/components/workspace/problem-panel";
import { CognitiveMirror } from "@/components/replay/cognitive-mirror";
import { ThinkingReplayView } from "@/components/replay/thinking-replay";
import { COACH_SYSTEM_PROMPT } from "@/lib/prompts/coach";
import { generateCoachPrompt } from "@/lib/prompts/coach";
import { generateHintPrompt } from "@/lib/prompts/hint";
import { generateReplayPrompt } from "@/lib/prompts/evaluation";
import { generateCoachResponse, generateHint, generateReplayAnalysis } from "@/lib/gemini";
import { cn } from "@/lib/utils";

const emptyResearchLog: ResearchLogData = {
  observations: "", hypothesis: "", unknowns: "",
  experiments: "", reasoning: "", conclusion: "", reflection: "",
};

function detectSessionState(events: ThinkingEvent[], hintLevel: HintLevel, hasConclusion: boolean): SessionState {
  if (hasConclusion) return "reflecting";
  if (hintLevel >= 3) return "stuck";
  if (events.some((e) => e.type === "insight" || e.type === "verification")) return "breakthrough";
  if (events.some((e) => e.type === "attempt")) return "testing";
  if (events.some((e) => e.type === "hypothesis")) return "exploring";
  if (events.length > 2) return "thinking";
  return "thinking";
}

const focusLabels: Record<SessionState, string> = {
  thinking:     "Analyzing the problem",
  exploring:    "Exploring hypotheses",
  testing:      "Testing ideas",
  stuck:        "Re-evaluating approach",
  breakthrough: "Synthesizing insights",
  reflecting:   "Reviewing conclusions",
  completed:    "Session complete",
};

function computeMetrics(researchLog: ResearchLogData, events: ThinkingEvent[], elapsed: number, hintLevel: HintLevel): ThinkingMetrics {
  return {
    thinkingTime: elapsed,
    observationsWritten: researchLog.observations.trim() ? researchLog.observations.split(/\n+/).filter(Boolean).length : 0,
    hypothesesGenerated: researchLog.hypothesis.trim() ? researchLog.hypothesis.split(/\n+/).filter(Boolean).length : 0,
    experimentsTried: researchLog.experiments.trim() ? researchLog.experiments.split(/\n+/).filter(Boolean).length : 0,
    reasoningSteps: events.filter((e) => e.type === "attempt").length,
    hintsRequested: hintLevel,
    reflectionScore: researchLog.reflection.trim() ? Math.min(5, Math.ceil(researchLog.reflection.split(/\s+/).filter(Boolean).length / 10)) : 0,
  };
}

function buildMapNode(event: ThinkingEvent): MapNode {
  const typeMap: Record<string, MapNodeType> = {
    started: "start", observation: "observation", hypothesis: "hypothesis",
    attempt: "experiment", hint_requested: "hint", correction: "correction",
    insight: "insight", verification: "verification", reflection: "reflection",
  };
  return { id: event.id, type: typeMap[event.type] || "observation", label: event.label, description: event.description, timestamp: event.timestamp, linkedEventId: event.id };
}

const emptyMetrics: ThinkingMetrics = {
  thinkingTime: 0, observationsWritten: 0, hypothesesGenerated: 0,
  experimentsTried: 0, reasoningSteps: 0, hintsRequested: 0, reflectionScore: 0,
};

export default function WorkspacePage() {
  const params = useParams();
  const router = useRouter();
  const challenge = challenges.find((c) => c.id === params.id);
  const sessionIdRef = useRef(generateId());
  const startTimeRef = useRef(Date.now());
  const prevActiveRef = useRef(0);
  const [cascadeSeed, setCascadeSeed] = useState(0);

  const [researchLog, setResearchLog] = useState<ResearchLogData>(emptyResearchLog);
  const [messages, setMessages] = useState<CoachMessage[]>([]);
  const [events, setEvents] = useState<ThinkingEvent[]>([]);
  const [mapNodes, setMapNodes] = useState<MapNode[]>([]);
  const [hintLevel, setHintLevel] = useState<HintLevel>(0);
  const [coachLoading, setCoachLoading] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [replay, setReplay] = useState<ThinkingReplay | null>(null);
  const [cognitiveProfile, setCognitiveProfile] = useState<CognitiveProfile | null>(null);
  const [replayLoading, setReplayLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [selectedMapNode, setSelectedMapNode] = useState<MapNode | null>(null);
  const [readingMode, setReadingMode] = useState(false);

  useEffect(() => {
    if (!challenge) { router.push("/"); return; }
    addEvent("started", "Session started");
  }, [challenge, router]);

  useEffect(() => {
    const interval = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const addEvent = useCallback((type: ThinkingEventType, label: string, description?: string) => {
    const event: ThinkingEvent = { id: generateId(), type, label, description, timestamp: Date.now() };
    setEvents((prev) => [...prev, event]);
    setMapNodes((prev) => [...prev, buildMapNode(event)]);
  }, []);

  const handleResearchLogEvent = useCallback((type: ThinkingEventType, label: string, description?: string) => {
    addEvent(type, label, description);
    setCascadeSeed((prev) => prev + 1);
    // Auto-mentor annotation when a notebook section is filled
    const mentorNotes: Record<string, string> = {
      "Observation": "You identified a pattern in the problem. What changes and what stays constant?",
      "Hypothesis": "That's a testable idea. Does your rule explain every case in the sequence?",
      "Unknowns": "Good instinct — naming what's missing is often the breakthrough.",
      "Experiment": "Interesting approach. What would happen if you tried a different starting point?",
      "Reasoning step": "Walk me through your logic. Why does each step follow from the last?",
      "Conclusion": "Solid synthesis. Imagine you had to convince a skeptic — what's your strongest evidence?",
      "Reflection": "This metacognition is where real learning happens. What would you do differently?",
    };
    if (mentorNotes[label]) {
      setMessages((prev) => [...prev, {
        id: generateId(), role: "coach", content: mentorNotes[label], timestamp: Date.now(),
        annotationType: "observation",
      }]);
    }
  }, [addEvent]);

  const wordCount = useMemo(() =>
    Object.values(researchLog).reduce((sum, v) => sum + v.split(/\s+/).filter(Boolean).length, 0), [researchLog]);

  const activeSections = useMemo(() =>
    Object.entries(researchLog).filter(([, v]) => v.trim().length > 0).length, [researchLog]);

  const sessionState = useMemo(() => detectSessionState(events, hintLevel, !!researchLog.conclusion.trim()), [events, hintLevel, researchLog.conclusion]);
  const metrics = useMemo(() => computeMetrics(researchLog, events, elapsed, hintLevel), [researchLog, events, elapsed, hintLevel]);

  // Cascade animation trigger when a new section gets filled
  useEffect(() => {
    if (activeSections > prevActiveRef.current) {
      prevActiveRef.current = activeSections;
    }
  }, [activeSections]);

  const handleSendMessage = useCallback(async (content: string) => {
    if (!challenge) return;
    addEvent("attempt", "Reasoning shared", content.slice(0, 60));
    const studentMsg: CoachMessage = { id: generateId(), role: "student", content, timestamp: Date.now() };
    setMessages((prev) => [...prev, studentMsg]);
    setCoachLoading(true);
    try {
      const userPrompt = generateCoachPrompt(challenge.problemStatement, content, messages.map((m) => ({ role: m.role, content: m.content })), hintLevel);
      const response = await generateCoachResponse(COACH_SYSTEM_PROMPT, userPrompt);
      const isQuestion = response.includes("?");
      addEvent(isQuestion ? "ai_question" : "observation", isQuestion ? "Question from mentor" : "Mentor observation", response.slice(0, 60));
      setMessages((prev) => [...prev, { id: generateId(), role: "coach", content: response, timestamp: Date.now(), hintLevel }]);
    } catch {
      setMessages((prev) => [...prev, { id: generateId(), role: "coach", content: "I'm having trouble processing that. Could you rephrase your thinking?", timestamp: Date.now() }]);
    } finally { setCoachLoading(false); }
  }, [challenge, messages, hintLevel, addEvent]);

  const handleRequestHint = useCallback(async () => {
    if (!challenge || hintLevel >= 5) return;
    const newLevel = (hintLevel + 1) as HintLevel;
    setHintLevel(newLevel);
    addEvent("hint_requested", `Hint level ${newLevel} requested`);
    setHintLoading(true);
    try {
      const prompt = generateHintPrompt(challenge.problemStatement, messages.length > 0 ? messages[messages.length - 1].content : "", newLevel, messages.map((m) => ({ role: m.role, content: m.content })));
      const hintText = await generateHint(prompt);
      setMessages((prev) => [...prev, { id: generateId(), role: "coach", content: `[Hint Level ${newLevel}/5] ${hintText}`, timestamp: Date.now(), hintLevel: newLevel }]);
    } catch {
      setMessages((prev) => [...prev, { id: generateId(), role: "coach", content: `[Hint Level ${newLevel}/5] Think about what assumptions you're making. What if you tried approaching this from a different angle?`, timestamp: Date.now(), hintLevel: newLevel }]);
    } finally { setHintLoading(false); }
  }, [challenge, hintLevel, messages, addEvent]);

  const handleComplete = useCallback(async () => {
    if (!challenge) return;
    setIsComplete(true);
    setReplayLoading(true);
    addEvent("reflection", "Session complete", "Generating thinking profile...");
    try {
      const prompt = generateReplayPrompt(challenge.problemStatement, messages.map((m) => ({ role: m.role, content: m.content })), Object.values(researchLog).join("\n\n"), messages.filter((m) => m.hintLevel).map((m) => m.hintLevel!));
      const analysisText = await generateReplayAnalysis(prompt);
      let replayData: ThinkingReplay;
      try { replayData = JSON.parse(analysisText); } catch {
        replayData = {
          reasoningStrategy: "You worked through the problem methodically.", mistakes: [], turningPoints: ["Your understanding evolved as you engaged with the problem."],
          persistence: "You persisted through the challenge.", hintsUsed: [], suggestedImprovements: ["Keep practicing this type of problem."],
          summary: "You engaged with the problem and developed your reasoning.",
        };
      }
      setReplay(replayData);

      const profile: CognitiveProfile = {
        thinkingStyle: researchLog.hypothesis.trim()
          ? "You developed a hypothesis and tested it against the available evidence."
          : "You explored the problem through careful observation and reasoning.",
        observationQuality: Math.min(5, Math.max(1, Math.ceil((researchLog.observations.split(/\s+/).filter(Boolean).length) / 12))),
        persistence: Math.min(5, Math.max(1, Math.ceil(events.length / 3))),
        hypothesisTesting: researchLog.hypothesis.trim() ? Math.min(5, Math.max(1, Math.ceil(researchLog.hypothesis.length / 25))) : 1,
        verification: researchLog.conclusion.trim() ? Math.min(5, Math.max(1, Math.ceil(researchLog.conclusion.length / 25))) : 1,
        flexibility: hintLevel > 0 ? Math.min(5, 3 + hintLevel) : 3,
        growthSuggestion: hintLevel > 2
          ? "You recognized when to seek guidance, which shows good self-awareness. For your next challenge, try generating at least two competing hypotheses before deciding which path to pursue."
          : "You showed strong independent reasoning. To deepen your skills, practice explicitly listing what you know before diving into the solution — this often reveals hidden assumptions.",
      };
      setCognitiveProfile(profile);

      const session: Session = {
        id: sessionIdRef.current, challengeId: challenge.id, startedAt: startTimeRef.current,
        completedAt: Date.now(), messages, scratchpadContent: Object.values(researchLog).join("\n\n---\n\n"),
        researchLog, events, mapNodes, hintsUsed: messages.filter((m) => m.hintLevel).map((m) => m.hintLevel!),
        timeSpent: elapsed, stateHistory: [], metrics, cognitiveProfile: profile, replay: replayData,
      };
      try {
        const stored = JSON.parse(localStorage.getItem("thinkforge_sessions") || "[]");
        stored.push(session);
        localStorage.setItem("thinkforge_sessions", JSON.stringify(stored));
      } catch { /* noop */ }
    } catch {
      setReplay({
        reasoningStrategy: "You worked through the problem.", mistakes: [], turningPoints: [],
        persistence: "You kept at it.", hintsUsed: [], suggestedImprovements: [], summary: "You completed the challenge.",
      });
    } finally { setReplayLoading(false); }
  }, [challenge, messages, researchLog, events, mapNodes, elapsed, addEvent]);

  // Keyboard shortcut: Ctrl+Enter to complete session
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        handleComplete();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleComplete]);

  // Reading mode: Space opens, ESC closes
  useEffect(() => {
    if (readingMode) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === " " && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setReadingMode(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [readingMode]);

  useEffect(() => {
    if (!readingMode) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setReadingMode(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [readingMode]);

  if (!challenge) return null;

  if (isComplete) {
    if (replayLoading) {
      return (
        <div className="flex items-center justify-center min-h-[80vh]">
          <div className="text-center">
            <div className="flex gap-1.5 justify-center mb-4"><span className="h-2 w-2 rounded-full bg-neutral-300 thinking-pulse" /><span className="h-2 w-2 rounded-full bg-neutral-300 thinking-pulse" style={{ animationDelay: "0.3s" }} /><span className="h-2 w-2 rounded-full bg-neutral-300 thinking-pulse" style={{ animationDelay: "0.6s" }} /></div>
            <p className="font-mono text-[14px] text-neutral-400">Analyzing your thinking...</p>
          </div>
        </div>
      );
    }
    if (cognitiveProfile) return <CognitiveMirror profile={cognitiveProfile} />;
    if (replay) return <ThinkingReplayView replay={replay} />;
  }

  return (
    <div className="mx-auto flex h-screen max-w-7xl flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-2.5 border-b border-neutral-100 dark:border-neutral-800">
        <div className="flex items-center gap-4">
          <button onClick={() => router.push("/")} className="font-mono text-[14px] text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors">&larr; Back</button>
          <span className="font-mono text-[16px] font-medium text-neutral-900 dark:text-neutral-100">{challenge.title}</span>
          <span className="font-mono text-[11px] uppercase tracking-wider text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5">{challenge.difficulty}</span>
          <div className="flex items-center gap-2 ml-3 pl-3 border-l border-neutral-200 dark:border-neutral-700">
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-neutral-400">Focus</span>
            <span className={cn("font-mono text-[13px] font-medium", sessionState === "stuck" ? "text-amber-600" : "text-neutral-700 dark:text-neutral-300")}>
              {focusLabels[sessionState]}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] text-neutral-300 dark:text-neutral-600 hidden sm:inline">Ctrl+Enter</span>
          <button
            onClick={handleComplete}
            className="px-6 py-2.5 font-mono text-[14px] bg-neutral-900 text-neutral-50 hover:bg-neutral-700 shadow-[0_0_0_0_transparent] hover:shadow-[0_0_16px_-4px_rgba(0,0,0,0.3)] dark:bg-neutral-50 dark:text-neutral-900 dark:hover:bg-neutral-200 dark:hover:shadow-[0_0_16px_-4px_rgba(255,255,255,0.2)] transition-all duration-200"
          >
            Review my thinking
          </button>
        </div>
      </div>

      {/* Status bar */}
      <StatusBar elapsed={elapsed} hintLevel={hintLevel} wordCount={wordCount} sessionState={sessionState} metrics={metrics} />

      {/* Main workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Problem + Research Log (45%) */}
        <div className="flex w-[45%] flex-col border-r border-neutral-100 dark:border-neutral-800">
          <ProblemPanel challenge={challenge} />
          <div className="flex-1 overflow-hidden">
            <ResearchLog data={researchLog} onChange={setResearchLog} onEvent={handleResearchLogEvent} className="h-full" />
          </div>
        </div>

        {/* Middle: Thinking Map + Reasoning Path (30%) */}
        <div className="flex w-[30%] flex-col overflow-y-auto" key={`cascade-${cascadeSeed}`}>
          <LiveThinkingMap nodes={mapNodes} onNodeClick={setSelectedMapNode} />
          <div className="border-t border-neutral-100 dark:border-neutral-800">
            <ReasoningPath events={events} />
          </div>
        </div>

        {/* Right: Research Mentor + Support (25%) */}
        <div className="flex w-[25%] flex-col border-l border-neutral-100 dark:border-neutral-800">
          <div className="flex-1 overflow-hidden">
            <ThinkingPartner messages={messages} onSendMessage={handleSendMessage} loading={coachLoading} />
          </div>
          <HintMeter currentLevel={hintLevel} onRequestHint={handleRequestHint} disabled={coachLoading} loading={hintLoading} />
        </div>
      </div>

      {/* Reading Mode overlay */}
      {readingMode && (
        <div
          className="fixed inset-0 z-50 bg-white/90 dark:bg-neutral-950/90 backdrop-blur-sm animate-fade-in"
          onClick={() => setReadingMode(false)}
        >
          <div className="mx-auto max-w-3xl px-10 py-16 overflow-y-auto h-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <div className="font-mono text-[10px] font-medium uppercase tracking-[0.3em] text-neutral-400">
                {challenge.title}
              </div>
              <button
                onClick={() => setReadingMode(false)}
                className="font-mono text-[13px] text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors"
              >
                ESC &times;
              </button>
            </div>
            <div className="w-10 h-px bg-neutral-300 dark:bg-neutral-700 mb-6" />
            <p className="font-mono text-[17px] leading-10 text-neutral-900 dark:text-neutral-100 whitespace-pre-line font-[450]">
              {challenge.problemStatement}
            </p>
            <div className="w-10 h-px bg-neutral-200 dark:bg-neutral-800 my-6" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="p-5 bg-neutral-50 dark:bg-neutral-900/50">
                <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-neutral-400 mb-2">Objective</div>
                <p className="font-mono text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{challenge.goal}</p>
              </div>
              <div className="p-5 bg-neutral-50 dark:bg-neutral-900/50">
                <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-neutral-400 mb-2">Facts</div>
                <p className="font-mono text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{challenge.knownInformation}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
