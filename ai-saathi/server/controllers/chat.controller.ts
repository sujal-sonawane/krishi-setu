import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../config/db';
import { AIProvider, AIProviderContext } from '../services/ai/aiProvider';
import { GroqProvider } from '../services/ai/GroqProvider';
import { GeminiProvider } from '../services/ai/GeminiProvider';
import { AuthRequest } from '../middleware/auth';

function createAIProvider(): AIProvider {
  const provider = (process.env.AI_PROVIDER || 'groq').toLowerCase();
  if (provider === 'gemini') {
    console.log('[AI] Using Gemini provider');
    return new GeminiProvider();
  }
  console.log('[AI] Using Groq provider');
  return new GroqProvider();
}

const aiProvider = createAIProvider();

const chatMessageSchema = z.object({
  message: z.string().optional(),
  imageData: z.string().optional(),
  conversationId: z.string(),
  cropContext: z.string().optional(),
});

export const handleChatMessage = async (req: AuthRequest, res: Response, next: any): Promise<void> => {
  try {
    const validatedData = chatMessageSchema.parse(req.body);
    const userId = req.user?.id;

    // =====================================================
    // AUTHENTICATED USER — Full DB persistence
    // =====================================================
    if (userId) {
      try {
        const conversation = await prisma.conversation.findUnique({
          where: { id: validatedData.conversationId }
        });

        if (conversation && conversation.userId === userId) {
          const user = await prisma.user.findUnique({ where: { id: userId } });
          if (!user) throw new Error("User not found");

          // Fetch message history for AI context
          const previousMessages = await prisma.message.findMany({
            where: { conversationId: conversation.id },
            orderBy: { createdAt: 'asc' },
            take: 6,
          });

          const aiHistory = previousMessages.map(msg => ({
            role: msg.sender as 'user' | 'model',
            text: msg.text,
          }));

          // Save user message to DB
          if (validatedData.message || validatedData.imageData) {
            await prisma.message.create({
              data: {
                conversationId: conversation.id,
                sender: 'user',
                text: validatedData.message || '[Image attachment]',
                imageUrl: validatedData.imageData ? "attached" : null,
                cropContext: validatedData.cropContext,
                timestamp: new Date().toLocaleTimeString(),
              }
            });
          }

          // Fetch Contextual Data for Farm Action Planner
          const mandiPrices = await prisma.mandiPrice.findMany({
            where: { isLive: true, district: { contains: user.district || '' } },
            take: 3,
            orderBy: { lastUpdated: 'desc' }
          });
          const mandiContext = mandiPrices.map(p => `${p.cropName} at ${p.marketName}: ₹${p.avgPrice}/${p.unit}`).join(', ') || 'No local mandi data available';

          const schemes = await prisma.scheme.findMany({
            where: { isActive: true },
            take: 3
          });
          const schemeContext = schemes.map(s => `${s.title}: ${s.description}`).join(' | ') || 'No active schemes found';
          
          const weatherContext = `28°C, Partly Cloudy in ${user.district || 'your area'}. No rain expected for 3 days.`;

          const context: AIProviderContext = {
            language: user.preferredAiLanguage,
            farmerName: user.name,
            location: `${user.district || 'Unknown'}, ${user.state || 'Unknown'}`,
            cropContext: validatedData.cropContext || conversation.cropContext || 'General Farming',
            weatherContext,
            mandiContext,
            schemeContext
          };

          const aiResponse = await aiProvider.generateResponse(
            validatedData.message || '',
            aiHistory,
            context,
            validatedData.imageData
          );

          // Save AI response to DB
          const savedAiMessage = await prisma.message.create({
            data: {
              conversationId: conversation.id,
              sender: 'ai',
              text: aiResponse.text,
              timestamp: new Date().toLocaleTimeString(),
            }
          });

          res.json({ success: true, data: savedAiMessage });
          return;
        }
      } catch (dbError) {
        // DB error — fall through to guest mode
        console.warn('[Chat] DB error, falling back to guest mode:', dbError);
      }
    }

    // =====================================================
    // GUEST MODE — No DB, just call the LLM directly
    // =====================================================
    const context: AIProviderContext = {
      language: 'english',
      farmerName: 'Farmer',
      location: 'India',
      cropContext: validatedData.cropContext || 'General Farming',
    };

    const aiResponse = await aiProvider.generateResponse(
      validatedData.message || '',
      [],
      context,
      validatedData.imageData
    );

    const guestMessage = {
      id: `guest-${Date.now()}`,
      sender: 'ai',
      text: aiResponse.text,
      timestamp: new Date().toLocaleTimeString(),
    };

    res.json({ success: true, data: guestMessage });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: error.issues[0].message } });
      return;
    }
    console.error('[Chat] Error:', error?.message || error);
    next(error);
  }
};
