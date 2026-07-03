export type Difficulty = "beginner" | "intermediate" | "advanced";
export type Category = "mathematics" | "physics" | "programming" | "engineering" | "biology";
export type HintLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: Category;
  difficulty: Difficulty;
  estimatedTime: number;
  requiredKnowledge: string[];
  problemStatement: string;
  initialCode?: string;
}

export interface Hint {
  level: HintLevel;
  content: string;
}

export interface CoachMessage {
  id: string;
  role: "student" | "coach";
  content: string;
  timestamp: number;
  hintLevel?: HintLevel;
}

export interface Session {
  id: string;
  challengeId: string;
  startedAt: number;
  completedAt?: number;
  messages: CoachMessage[];
  scratchpadContent: string;
  hintsUsed: HintLevel[];
  timeSpent: number;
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

export interface ScratchpadEntry {
  id: string;
  content: string;
  timestamp: number;
}
