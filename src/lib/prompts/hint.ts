export function generateHintPrompt(
  problemStatement: string,
  studentMessage: string,
  hintLevel: number,
  conversationHistory: { role: string; content: string }[]
): string {
  const hintStyles: Record<number, string> = {
    1: "Ask a single open-ended question that helps the student think about the problem differently. Do not reveal any information.",
    2: "Give a tiny clue — a single observation about the problem structure. Keep it vague enough that the student must still do the heavy lifting.",
    3: "Point in a general direction. Suggest an approach or strategy without revealing implementation details.",
    4: "Provide strong guidance. Outline the next step or a key insight, but leave the final connection for the student to make.",
    5: "Provide a complete explanation of how to approach and solve this problem, step by step.",
  };

  return `You are a hint system for a cognitive coaching app called ThinkForge.

Problem: ${problemStatement}

The student has requested a hint at level ${hintLevel}/5.

${hintStyles[hintLevel] || hintStyles[1]}

Student's latest message: "${studentMessage}"

Return ONLY the hint text, no meta-commentary.`;
}
