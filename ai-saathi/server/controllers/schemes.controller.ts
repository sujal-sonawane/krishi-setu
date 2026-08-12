import { Request, Response } from 'express';
import prisma from '../config/db';

export const getSchemes = async (req: Request, res: Response, next: any): Promise<void> => {
  try {
    const { category, state } = req.query;

    const where: any = { isActive: true };
    if (category) where.category = String(category);
    if (state) where.state = { contains: String(state), mode: 'insensitive' };

    const schemes = await prisma.scheme.findMany({
      where,
      orderBy: { title: 'asc' }
    });

    res.json({ success: true, data: schemes });
  } catch (error) {
    next(error);
  }
};
