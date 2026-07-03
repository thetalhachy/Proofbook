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
import { SessionMeta } from "@/components/workspace/session-meta";
import { ThinkingMetrics as ThinkingMetricsBar } from "@/components/workspace/thinking-metrics";
import { ProblemPanel } from "@/components/workspace/problem-panel";
import { CognitiveMirror } from "@/components/replay/cognitive-mirror";
import { ThinkingReplayView } from "@/components/replay/thinking-replay";
import { COACH_SYSTEM_PROMPT } from "@/lib/prompts/coach";
import { generateCoachPrompt } from "@/lib/prompts/coach";
import { generateHintPrompt } from "@/lib/prompts/hint";
import { generateReplayPrompt } from "@/lib/prompts/evaluation";
import { generateCoachResponse, generateHint, generateReplayAnalysis } from "@/lib/gemini";

const emptyResearchLog: ResearchLogData = {
  observations: "", hypothesis: "", unknowns: "",
  experiments: "", reasoning: "", conclusion: "", reflection: "",
};

function detectSessionState(
  events: ThinkingEvent[],
  hintLevel: HintLevel,
  hasConclusion: boolean
): SessionState {
  if (hasConclusion) return "reflecting";
  if (hintLevel >= 3) return "stuck";
  if (events.some((e) => e.type === "insight" || e.type === "verification")) return "breakthrough";
  if (events.some((e) => e.type === "attempt")) return "testing";
  if (events.some((e) => e.type === "hypothesis")) return "exploring";
  if (events.length > 2) return "thinking";
  return "thinking";
}

function computeMetrics(
  researchLog: ResearchLogData,
  events: ThinkingEvent[],
  elapsed: number,
  hintLevel: HintLevel
): ThinkingMetrics {
  return {
    thinkingTime: elapsed,
    observationsWritten: researchLog.observations.trim() ? 1 : 0,
    hypothesesGenerated: researchLog.hypothesis.trim() ? 1 : 0,
    experimentsTried: researchLog.experiments.trim() ? 1 : 0,
    reasoningSteps: events.filter((e) => e.type === "attempt").length,
    hintsRequested: hintLevel,
    reflectionScore: researchLog.reflection.trim() ? Math.min(5, Math.ceil(researchLog.reflection.length / 40)) : 0,
  };
}

function buildMapNode(event: ThinkingEvent): MapNode {
  const typeMap: Record<string, MapNodeType> = {
    started: "start", observation: "observation", hypothesis: "hypothesis",
    attempt: "experiment", hint_requested: "hint", correction: "correction",
    insight: "insight", verification: "verification", reflection: "reflection",
  };
  return {
    id: event.id,
    type: typeMap[event.type] || "observation",
    label: event.label,
    description: event.description,
    timestamp: event.timestamp,
    linkedEventId: event.id,
  };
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
  const [sessionNumber] = useState(() => {
    try { const stored = JSON.parse(localStorage.getItem("thinkforge_sessions") || "[]"); return stored.length + 1; }
    catch { return 1; }
  });
  const [selectedMapNode, setSelectedMapNode] = useState<MapNode | null>(null);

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
  }, [addEvent]);

  const wordCount = useMemo(() =>
    Object.values(researchLog).reduce((sum, v) => sum + v.split(/\s+/).filter(Boolean).length, 0),
    [researchLog]
  );

  const sessionState = useMemo(() => detectSessionState(events, hintLevel, !!researchLog.conclusion.trim()), [events, hintLevel, researchLog.conclusion]);
  const metrics = useMemo(() => computeMetrics(researchLog, events, elapsed, hintLevel), [researchLog, events, elapsed, hintLevel]);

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
      const coachMsg: CoachMessage = { id: generateId(), role: "coach", content: response, timestamp: Date.now(), hintLevel };
      setMessages((prev) => [...prev, coachMsg]);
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
      try { replayData = JSON.parse(analysisText); }
      catch {
        replayData = {
          reasoningStrategy: "You worked through the problem methodically.", mistakes: [],
          turningPoints: ["Your understanding evolved as you engaged with the problem."],
          persistence: "You persisted through the challenge.", hintsUsed: [],
          suggestedImprovements: ["Keep practicing this type of problem."],
          summary: "You engaged with the problem and developed your reasoning.",
        };
      }
      setReplay(replayData);

      const profile: CognitiveProfile = {
        thinkingStyle: researchLog.hypothesis.trim()
          ? "You formed a hypothesis and tested it against the evidence."
          : "You explored the problem through observation and reasoning.",
        observationQuality: Math.min(5, Math.max(1, Math.ceil((researchLog.observations.split(/\s+/).filter(Boolean).length) / 15))),
        persistence: Math.min(5, Math.max(1, Math.ceil(events.length / 3))),
        hypothesisTesting: researchLog.hypothesis.trim() ? Math.min(5, Math.max(1, Math.ceil(researchLog.hypothesis.length / 30))) : 1,
        verification: researchLog.conclusion.trim() ? Math.min(5, Math.max(1, Math.ceil(researchLog.conclusion.length / 30))) : 1,
        flexibility: hintLevel > 0 ? Math.min(5, 3 + hintLevel) : 3,
        growthSuggestion: hintLevel > 2
          ? "You requested help at key moments. Next time, try generating multiple hypotheses before choosing one path."
          : "Great work reasoning independently! Consider explicitly listing what you know before diving into solutions.",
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
      } catch { /* storage unavailable */ }
    } catch {
      setReplay({
        reasoningStrategy: "You worked through the problem.", mistakes: [], turningPoints: [],
        persistence: "You kept at it.", hintsUsed: [], suggestedImprovements: [], summary: "You completed the challenge.",
      });
    } finally { setReplayLoading(false); }
  }, [challenge, messages, researchLog, events, mapNodes, elapsed, addEvent]);

  if (!challenge) return null;

  if (isComplete) {
    if (replayLoading) {
      return (
        <div className="flex items-center justify-center min-h-[80vh]">
          <div className="text-center">
            <div className="flex gap-1 justify-center mb-3">
              <span className="h-1 w-1 rounded-full bg-neutral-300 thinking-pulse" />
              <span className="h-1 w-1 rounded-full bg-neutral-300 thinking-pulse" style={{ animationDelay: "0.3s" }} />
              <span className="h-1 w-1 rounded-full bg-neutral-300 thinking-pulse" style={{ animationDelay: "0.6s" }} />
            </div>
            <p className="font-mono text-[10px] text-neutral-400">Analyzing your thinking...</p>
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
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-1 dark:border-neutral-700">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push("/")} className="font-mono text-[10px] text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300">&larr; Back</button>
          <span className="font-mono text-[10px] font-medium text-neutral-800 dark:text-neutral-200">{challenge.title}</span>
          <span className="font-mono text-[7px] uppercase tracking-wider text-neutral-400 border border-neutral-200 dark:border-neutral-700 px-1 py-0.5">{challenge.difficulty}</span>
        </div>
        <button onClick={handleComplete} className="px-2.5 py-1 font-mono text-[9px] border border-neutral-200 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200">
          Complete session
        </button>
      </div>

      {/* Session state + metrics bar */}
      <SessionMeta
        sessionNumber={sessionNumber} elapsed={elapsed} hintLevel={hintLevel}
        wordCount={wordCount} sessionState={sessionState}
        metrics={{ observations: metrics.observationsWritten, hypotheses: metrics.hypothesesGenerated, experiments: metrics.experimentsTried, hints: metrics.hintsRequested }}
        isAutosaving={false}
      />
      <ThinkingMetricsBar metrics={metrics} />

      {/* Main workspace — 3-column layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left column: Problem + Research Log */}
        <div className="flex w-[38%] flex-col border-r border-neutral-200 dark:border-neutral-700">
          <ProblemPanel challenge={challenge} />
          <div className="flex-1 overflow-hidden">
            <ResearchLog data={researchLog} onChange={setResearchLog} onEvent={handleResearchLogEvent} className="h-full" />
          </div>
        </div>

        {/* Middle column: Thinking Map + Reasoning Path */}
        <div className="flex w-[32%] flex-col border-r border-neutral-200 dark:border-neutral-700 overflow-y-auto">
          <LiveThinkingMap nodes={mapNodes} onNodeClick={setSelectedMapNode} />
          <div className="border-t border-neutral-200 dark:border-neutral-700">
            <ReasoningPath events={events} mapNodes={mapNodes} />
          </div>
        </div>

        {/* Right column: Thinking Partner + Hint Meter */}
        <div className="flex w-[30%] flex-col">
          <div className="flex-1 overflow-hidden">
            <ThinkingPartner messages={messages} onSendMessage={handleSendMessage} loading={coachLoading} />
          </div>
          <HintMeter currentLevel={hintLevel} onRequestHint={handleRequestHint} disabled={coachLoading} loading={hintLoading} />
        </div>
      </div>
    </div>
  );
}
