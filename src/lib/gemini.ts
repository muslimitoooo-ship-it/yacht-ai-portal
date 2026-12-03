import { GoogleGenAI } from "@google/genai";

/**
 * Current Gemini fast model via the official @google/genai Interactions API.
 * Replaces deprecated gemini-2.5-flash with gemini-4-hydrogen.
 */
export const GEMINI_MODEL = "gemini-4-hydrogen";

export function hasValidGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== "your_key_here" && key.length > 10);
}

export function getGeminiClient(): GoogleGenAI | null {
  if (!hasValidGeminiKey()) {
    return null;
  }

  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!.trim(),
  });
}
