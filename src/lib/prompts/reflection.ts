export function generateReflectionPrompt(
  problemStatement: string,
  conversationHistory: { role: string; content: string }[],
  scratchpadContent: string,
  hintsUsed: number[]
): string {
  return `You are a thinking coach analyzing a student's problem-solving session.

Problem: ${problemStatement}

Scratchpad notes:
${scratchpadContent}

Hints used (levels 1-5, higher = more revealing): ${hintsUsed.join(", ")}

Conversation:
${conversationHistory.map((m) => `${m.role}: ${m.content}`).join("\n")}

Generate a brief reflection (2-3 sentences) that:
- Acknowledges the student's effort
- Points out one thinking pattern they used
- Suggests one thing to consider next time
- Is encouraging and constructive
- Never judges, only observes`;
}
