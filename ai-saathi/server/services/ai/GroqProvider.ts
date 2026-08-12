/**
 * Groq AI Provider for Krishi Sahayak.
 *
 * Implements the AIProvider interface using the Groq SDK for:
 * - Text chat via openai/gpt-oss-120b
 * - Image analysis via meta-llama/llama-4-scout-17b-16e-instruct
 *
 * Ported from LLM_Agri_Bot's LLMService (Python) into TypeScript.
 */

import Groq from 'groq-sdk';
import { AIProvider, AIResponse, AIMessage, AIProviderContext } from './aiProvider';
import { groqSystemPromptTemplate } from './prompts/groqSystemPrompt';

/**
 * Remove markdown formatting from LLM output.
 * Safety net in case the model ignores the prompt instruction.
 * Ported from LLM_Agri_Bot's llm_service.py strip_markdown().
 */
function stripMarkdown(text: string): string {
  if (!text) return text;

  // Remove bold: **text** → text
  text = text.replace(/\*\*(.+?)\*\*/g, '$1');
  // Remove italic: *text* → text (not preceded/followed by *)
  text = text.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '$1');
  // Remove underscores: __text__ → text
  text = text.replace(/__(.+?)__/g, '$1');
  // Remove single underscores: _text_ → text
  text = text.replace(/(?<!_)_(?!_)(.+?)(?<!_)_(?!_)/g, '$1');
  // Remove headers: ### text → text
  text = text.replace(/^#{1,6}\s+/gm, '');
  // Remove backticks: `text` → text
  text = text.replace(/`([^`\n]+)`/g, '$1');
  // Remove triple backtick blocks
  text = text.replace(/```[\s\S]*?```/g, '');

  return text.trim();
}

export class GroqProvider implements AIProvider {
  private client: Groq | null;
  private textModel: string;
  private visionModel: string;
  private temperature: number;
  private maxTokens: number;

  constructor() {
    const apiKey = process.env.GROQ_API_KEY;
    this.client = apiKey ? new Groq({ apiKey }) : null;

    this.textModel = process.env.GROQ_LLM_MODEL || 'openai/gpt-oss-120b';
    this.visionModel = process.env.GROQ_VISION_MODEL || 'meta-llama/llama-4-scout-17b-16e-instruct';
    this.temperature = parseFloat(process.env.GROQ_TEMPERATURE || '0.3');
    this.maxTokens = parseInt(process.env.GROQ_MAX_TOKENS || '1024', 10);

    if (!this.client) {
      console.warn('[GroqProvider] GROQ_API_KEY not set. LLM will be unavailable.');
    } else {
      console.log(`[GroqProvider] Initialized (text: ${this.textModel}, vision: ${this.visionModel})`);
    }
  }

  async generateResponse(
    message: string,
    history: AIMessage[],
    context: AIProviderContext,
    imageData?: string,
  ): Promise<AIResponse> {
    if (!this.client) {
      throw new Error('Groq API key is missing or invalid. Set GROQ_API_KEY in .env.');
    }

    // Route to vision model if image is provided
    if (imageData) {
      return this.generateWithImage(message, imageData, context);
    }

    return this.generateText(message, history, context);
  }

  /**
   * Generate a text-only response with conversation history.
   */
  private async generateText(
    message: string,
    history: AIMessage[],
    context: AIProviderContext,
  ): Promise<AIResponse> {
    const systemPrompt = groqSystemPromptTemplate(context);

    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: systemPrompt },
    ];

    // Add conversation history (last 6 messages for context)
    if (Array.isArray(history) && history.length > 0) {
      for (const item of history.slice(-6)) {
        messages.push({
          role: item.role === 'user' ? 'user' : 'assistant',
          content: item.text,
        });
      }
    }

    // Add current user message
    messages.push({ role: 'user', content: message });

    try {
      const response = await this.client!.chat.completions.create({
        model: this.textModel,
        messages,
        temperature: this.temperature,
        max_tokens: this.maxTokens,
      });

      const rawText = response.choices[0]?.message?.content || '';
      const text = stripMarkdown(rawText.trim());

      // Log cache metrics if available
      const usage = response.usage;
      if (usage) {
        const promptTokens = usage.prompt_tokens || 0;
        const completionTokens = usage.completion_tokens || 0;
        const details = (usage as any).prompt_tokens_details;
        const cachedTokens = details?.cached_tokens || 0;
        const hitRate = promptTokens > 0 ? ((cachedTokens / promptTokens) * 100).toFixed(1) : '0';

        console.log(
          `[GroqProvider] Text response — prompt: ${promptTokens}, cached: ${cachedTokens} (${hitRate}% hit), completion: ${completionTokens}`,
        );
      }

      return {
        text: text || 'I apologize, but I could not generate a response. Please try again.',
      };
    } catch (error: any) {
      console.error('[GroqProvider] Text generation failed:', error?.message || error);
      return {
        text: 'I apologize, but I am experiencing a temporary issue. Please try again in a moment.',
      };
    }
  }

  /**
   * Generate a response analyzing an image with the vision model.
   * Uses meta-llama/llama-4-scout-17b-16e-instruct for multimodal input.
   */
  private async generateWithImage(
    message: string,
    imageData: string,
    context: AIProviderContext,
  ): Promise<AIResponse> {
    const systemPrompt = groqSystemPromptTemplate(context);

    // Parse mime type from data URL, or default to image/jpeg
    const mimeMatch = imageData.match(/^data:(image\/\w+);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const cleanBase64 = imageData.replace(/^data:image\/\w+;base64,/, '');
    const imageUrl = `data:${mimeType};base64,${cleanBase64}`;

    const messages: Array<{ role: 'system' | 'user'; content: any }> = [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: [
          { type: 'text', text: message || 'Analyze this crop image and diagnose any symptoms or issues.' },
          {
            type: 'image_url',
            image_url: { url: imageUrl },
          },
        ],
      },
    ];

    try {
      const response = await this.client!.chat.completions.create({
        model: this.visionModel,
        messages,
        temperature: this.temperature,
        max_tokens: this.maxTokens,
      });

      const rawText = response.choices[0]?.message?.content || '';
      const text = stripMarkdown(rawText.trim());

      // Log cache metrics
      const usage = response.usage;
      if (usage) {
        const promptTokens = usage.prompt_tokens || 0;
        const details = (usage as any).prompt_tokens_details;
        const cachedTokens = details?.cached_tokens || 0;
        const hitRate = promptTokens > 0 ? ((cachedTokens / promptTokens) * 100).toFixed(1) : '0';
        console.log(
          `[GroqProvider] Vision response — prompt: ${promptTokens}, cached: ${cachedTokens} (${hitRate}% hit)`,
        );
      }

      return {
        text: text || 'I could not analyze the image. Please try again with a clearer photo.',
      };
    } catch (error: any) {
      console.error('[GroqProvider] Vision analysis failed:', error?.message || error);
      return {
        text: 'I could not analyze the image. Please try again.',
      };
    }
  }
}
