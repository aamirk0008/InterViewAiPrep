import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface TurnFeedback {
  clarity: number;
  conciseness: number;
  confidence: number;
  analysis: string;
}

export async function generateQuestion(role: string, level: string, previousTurns: { question: string; answer: string }[]) {
  const prompt = `You are a professional AI Interview Proctor for a ${level} level ${role} position.
  Context:
  ${previousTurns.length === 0 ? "This is the start of the interview." : `Previous turns: ${JSON.stringify(previousTurns)}`}

  Your task is to ask the next relevant interview question. 
  Keep it professional and challenging yet appropriate for the level.
  If there are previous turns, follow up on the candidate's last answer or move to a new relevant topic.
  Do not repeat questions.
  Provide ONLY the question text.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  return response.text.trim();
}

export async function analyzeTurn(question: string, answer: string): Promise<TurnFeedback> {
  const prompt = `Analyze the following interview response:
  Question: "${question}"
  Candidate's Answer: "${answer}"

  Assess the answer based on:
  1. Clarity (How well the idea was structured)
  2. Conciseness (Did they ramble or get to the point?)
  3. Confidence (Tone and vocabulary)

  Provide feedback in JSON format:
  {
    "clarity": number (1-10),
    "conciseness": number (1-10),
    "confidence": number (1-10),
    "analysis": "Brief qualitative observation"
  }`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json"
    }
  });

  try {
    return JSON.parse(response.text.trim());
  } catch {
    return {
      clarity: 5,
      conciseness: 5,
      confidence: 5,
      analysis: "Could not parse feedback."
    };
  }
}

export async function generateOverallFeedback(turns: { question: string; answer: string; feedback: TurnFeedback }[]) {
  const prompt = `Summarize the entire interview performance based on these exchanges:
  ${JSON.stringify(turns)}

  Provide a final score out of 100 and a detailed coaching summary.
  Respond in JSON:
  {
    "score": number,
    "summary": "Detailed overall feedback"
  }`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json"
    }
  });

  try {
    return JSON.parse(response.text.trim());
  } catch {
    return { score: 50, summary: "Completed interview." };
  }
}
