import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { COACH_SYSTEM_PROMPT } from "@/lib/prompts/coach";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: NextRequest) {
  try {
    const { systemPrompt, userPrompt } = await req.json();
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      systemInstruction: { role: "system", parts: [{ text: systemPrompt }] },
    });
    return NextResponse.json({ text: result.response.text() });
  } catch (error) {
    console.error("Coach API error:", error);
    return NextResponse.json(
      { text: "I'm having trouble processing that. Could you try rephrasing?" },
      { status: 200 }
    );
  }
}
