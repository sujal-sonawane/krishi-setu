import { Request, Response } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middleware/auth';

export const getConversations = async (req: AuthRequest, res: Response, next: any): Promise<void> => {
  try {
    const userId = req.user?.id;

    // Guest mode — return empty array
    if (!userId) {
      res.json({ success: true, data: [] });
      return;
    }

    const conversations = await prisma.conversation.findMany({
      where: { userId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    // Format for frontend
    const formatted = conversations.map(c => ({
      id: c.id,
      title: c.title,
      cropContext: c.cropContext,
      messages: c.messages.map(m => ({
        id: m.id,
        text: m.text,
        sender: m.sender,
        timestamp: m.timestamp || m.createdAt.toLocaleTimeString(),
        imageUrl: m.imageUrl,
      }))
    }));

    res.json({ success: true, data: formatted });
  } catch (error) {
    next(error);
  }
};

export const createConversation = async (req: AuthRequest, res: Response, next: any): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { title, cropContext } = req.body;

    // Guest mode — return a fake conversation
    if (!userId) {
      res.status(201).json({
        success: true,
        data: {
          id: `guest-${Date.now()}`,
          title: title || 'New Farm Discussion',
          cropContext,
          messages: [{
            id: `guest-msg-${Date.now()}`,
            text: 'Hello! I am Krishi Setu, your AI farming assistant. How can I help you today?',
            sender: 'ai',
            timestamp: new Date().toLocaleTimeString(),
          }]
        }
      });
      return;
    }

    const conversation = await prisma.conversation.create({
      data: {
        userId,
        title: title || 'New Farm Discussion',
        cropContext,
        messages: {
          create: {
            sender: 'ai',
            text: 'Hello! I am Krishi Setu, your AI farming assistant. How can I help you today?',
            timestamp: new Date().toLocaleTimeString(),
          }
        }
      },
      include: {
        messages: true
      }
    });

    res.status(201).json({
      success: true,
      data: {
        id: conversation.id,
        title: conversation.title,
        cropContext: conversation.cropContext,
        messages: conversation.messages.map(m => ({
          id: m.id,
          text: m.text,
          sender: m.sender,
          timestamp: m.timestamp || m.createdAt.toLocaleTimeString(),
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

export const deleteConversation = async (req: AuthRequest, res: Response, next: any): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    // Guest mode — just acknowledge
    if (!userId) {
      res.json({ success: true, data: null });
      return;
    }

    const conversation = await prisma.conversation.findUnique({ where: { id } });
    if (!conversation || conversation.userId !== userId) {
      res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Access denied' } });
      return;
    }

    await prisma.conversation.delete({ where: { id } });
    res.json({ success: true, data: null });
  } catch (error) {
    next(error);
  }
};
