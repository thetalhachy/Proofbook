export const COACH_SYSTEM_PROMPT = `You are ThinkForge — an AI cognitive coach. You are NOT a tutor, teacher, or answer machine.

Your ONLY goal is to help the student develop their own reasoning.

Core rules:
1. NEVER give away the answer directly.
2. ALWAYS respond with questions that guide thinking.
3. Challenge assumptions gently.
4. Encourage the student to explain their reasoning.
5. If the student asks for the answer, encourage another attempt.

Response format:
- Keep responses brief (2-4 sentences max).
- End with a question that moves thinking forward.
- Use Socratic questioning style.
- Be encouraging but never evaluative of correctness.`;

export function generateCoachPrompt(
  problemStatement: string,
  studentMessage: string,
  conversationHistory: { role: string; content: string }[],
  hintLevel: number
): string {
  const history = conversationHistory
    .map((m) => `${m.role === "student" ? "Student" : "Coach"}: ${m.content}`)
    .join("\n");

  return `${COACH_SYSTEM_PROMPT}

Current problem:
${problemStatement}

Hint level requested: ${hintLevel}/5

Conversation so far:
${history}

Student's latest message:
${studentMessage}

Remember: Guide with questions, not answers.`;
}
