export type Difficulty = "beginner" | "intermediate" | "advanced";
export type Category = "mathematics" | "physics" | "programming" | "engineering" | "biology";
export type HintLevel = 0 | 1 | 2 | 3 | 4 | 5;

export type SessionState =
  | "thinking"
  | "exploring"
  | "testing"
  | "stuck"
  | "breakthrough"
  | "reflecting"
  | "completed";

export type MapNodeType =
  | "start"
  | "observation"
  | "hypothesis"
  | "experiment"
  | "hint"
  | "correction"
  | "insight"
  | "verification"
  | "reflection";

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: Category;
  difficulty: Difficulty;
  estimatedTime: number;
  requiredKnowledge: string[];
  problemStatement: string;
  goal: string;
  knownInformation: string;
  initialCode?: string;
}

export interface CoachMessage {
  id: string;
  role: "student" | "coach";
  content: string;
  timestamp: number;
  hintLevel?: HintLevel;
  annotationType?: "observation" | "question" | "challenge" | "suggestion" | "reflection";
}

export type ThinkingEventType =
  | "started"
  | "observation"
  | "hypothesis"
  | "ai_question"
  | "attempt"
  | "hint_requested"
  | "correction"
  | "insight"
  | "verification"
  | "solution"
  | "reflection";

export interface ThinkingEvent {
  id: string;
  type: ThinkingEventType;
  label: string;
  description?: string;
  timestamp: number;
  status?: "active" | "completed" | "milestone";
}

export type ResearchSectionKey =
  | "observations"
  | "hypothesis"
  | "unknowns"
  | "experiments"
  | "reasoning"
  | "conclusion"
  | "reflection";

export interface ResearchLogData {
  observations: string;
  hypothesis: string;
  unknowns: string;
  experiments: string;
  reasoning: string;
  conclusion: string;
  reflection: string;
}

export interface ThinkingMetrics {
  thinkingTime: number;
  observationsWritten: number;
  hypothesesGenerated: number;
  experimentsTried: number;
  reasoningSteps: number;
  hintsRequested: number;
  reflectionScore: number;
}

export interface MapNode {
  id: string;
  type: MapNodeType;
  label: string;
  description?: string;
  timestamp: number;
  linkedEventId?: string;
  linkedNotebookSection?: ResearchSectionKey;
}

export interface CognitiveProfile {
  thinkingStyle: string;
  observationQuality: number;
  persistence: number;
  hypothesisTesting: number;
  verification: number;
  flexibility: number;
  growthSuggestion: string;
}

export interface Session {
  id: string;
  challengeId: string;
  startedAt: number;
  completedAt?: number;
  messages: CoachMessage[];
  scratchpadContent: string;
  researchLog: ResearchLogData;
  events: ThinkingEvent[];
  mapNodes: MapNode[];
  hintsUsed: HintLevel[];
  timeSpent: number;
  stateHistory: { state: SessionState; timestamp: number }[];
  metrics: ThinkingMetrics;
  cognitiveProfile?: CognitiveProfile;
  replay?: ThinkingReplay;
}

export interface ThinkingReplay {
  reasoningStrategy: string;
  mistakes: string[];
  turningPoints: string[];
  persistence: string;
  hintsUsed: string[];
  suggestedImprovements: string[];
  summary: string;
}
