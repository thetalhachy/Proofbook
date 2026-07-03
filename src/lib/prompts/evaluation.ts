export function generateReplayPrompt(
  problemStatement: string,
  conversationHistory: { role: string; content: string }[],
  scratchpadContent: string,
  hintsUsed: number[]
): string {
  return `You are analyzing a student's thinking process for ThinkForge's "Thinking Replay" feature.

Given the following problem, conversation, scratchpad, and hint usage, generate a JSON analysis with these fields:

{
  "reasoningStrategy": "What reasoning approach did the student mainly use? (e.g., trial and error, breaking down the problem, working backwards, drawing diagrams, etc.)",
  "mistakes": ["Key misconceptions or wrong turns in their thinking"],
  "turningPoints": ["Moments where their understanding shifted"],
  "persistence": "How did they handle difficulty? Did they keep trying different approaches?",
  "hintsUsed": ["Description of what each hint revealed and how the student used it"],
  "suggestedImprovements": ["One or two actionable suggestions for next time"],
  "summary": "A 2-3 sentence narrative of their thinking journey"
}

Problem: ${problemStatement}

Scratchpad:
${scratchpadContent}

Hints used: ${hintsUsed.join(", ")}

Conversation:
${conversationHistory.map((m) => `${m.role}: ${m.content}`).join("\n")}

Return ONLY valid JSON, no other text.`;
}
