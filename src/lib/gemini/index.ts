export async function generateCoachResponse(
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  try {
    const res = await fetch("/api/coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ systemPrompt, userPrompt }),
    });
    const data = await res.json();
    return data.text;
  } catch (error) {
    console.error("Coach API error:", error);
    return "I'm having trouble processing that right now. Could you try rephrasing your thoughts?";
  }
}

export async function generateHint(hintPrompt: string): Promise<string> {
  try {
    const res = await fetch("/api/hint", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: hintPrompt }),
    });
    const data = await res.json();
    return data.text;
  } catch (error) {
    console.error("Hint API error:", error);
    return "Let me suggest you think about what assumptions you're making here. What if you tried a different starting point?";
  }
}

export async function generateReplayAnalysis(
  replayPrompt: string
): Promise<string> {
  try {
    const res = await fetch("/api/replay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: replayPrompt }),
    });
    const data = await res.json();
    return data.text;
  } catch (error) {
    console.error("Replay API error:", error);
    return '{"summary":"Unable to analyze this session.","reasoningStrategy":"Unknown","mistakes":[],"turningPoints":[],"persistence":"N/A","hintsUsed":[],"suggestedImprovements":[]}';
  }
}
