import { AIProvider, AIResponse, AIMessage, AIProviderContext } from './aiProvider';
import { GoogleGenAI } from '@google/genai';
import { systemPromptTemplate } from './prompts/systemPrompt';

export class GeminiProvider implements AIProvider {
  private ai: GoogleGenAI | null;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    this.ai = apiKey ? new GoogleGenAI({ 
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } }
    }) : null;
  }

  async generateResponse(
    message: string, 
    history: AIMessage[], 
    context: AIProviderContext,
    imageData?: string
  ): Promise<AIResponse> {
    if (!this.ai) {
      throw new Error("Gemini API key is missing or invalid");
    }

    const systemInstruction = systemPromptTemplate(context);
    const contents: any[] = [];

    if (Array.isArray(history) && history.length > 0) {
      for (const item of history.slice(-6)) {
        contents.push({
          role: item.role === 'user' ? 'user' : 'model',
          parts: [{ text: item.text }],
        });
      }
    }

    const parts: any[] = [];
    if (imageData) {
      const mimeMatch = imageData.match(/^data:(image\/\w+);base64,/);
      const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";
      const cleanBase64 = imageData.replace(/^data:image\/\w+;base64,/, "");
      parts.push({
        inlineData: { mimeType, data: cleanBase64 },
      });
    }

    parts.push({ text: message || "Analyze this crop image and diagnose any symptoms or issues." });

    contents.push({ role: "user", parts });

    const modelName = process.env.AI_MODEL || "gemini-1.5-flash";

    const response = await this.ai.models.generateContent({
      model: modelName,
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return {
      text: response.text || "माफ करा, मला प्रतिसाद तयार करता आला नाही. कृपया पुन्हा प्रयत्न करा."
    };
  }
}
