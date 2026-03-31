import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export interface ActivityRecommendation {
  title: string;
  description: string;
  duration: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export async function generateActivities(intention: string, description: string): Promise<ActivityRecommendation[]> {
  if (!ai) {
    throw new Error("Gemini API key is not configured.");
  }

  const model = "gemini-3-flash-preview";
  
  const prompt = `Based on the intention "${intention}" (${description}), generate 4 specific, actionable, and interesting activities that a user could do to fulfill this intention. 
  Each activity should have a title, a brief description, an estimated duration, and a difficulty level (Easy, Medium, Hard).`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              duration: { type: Type.STRING },
              difficulty: { type: Type.STRING, enum: ['Easy', 'Medium', 'Hard'] }
            },
            required: ['title', 'description', 'duration', 'difficulty']
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating activities:", error);
    return [];
  }
}
