import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent(prompt);
    return NextResponse.json({ text: result.response.text() });
  } catch (error) {
    console.error("Replay API error:", error);
    return NextResponse.json(
      { text: '{"summary":"Unable to analyze this session.","reasoningStrategy":"Unknown","mistakes":[],"turningPoints":[],"persistence":"N/A","hintsUsed":[],"suggestedImprovements":[]}' },
      { status: 200 }
    );
  }
}
