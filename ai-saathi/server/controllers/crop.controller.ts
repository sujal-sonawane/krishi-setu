import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../config/db';
import { AuthRequest } from '../middleware/auth';

const cropSchema = z.object({
  name: z.string().min(1, "Crop name is required"),
  season: z.string().optional(),
  location: z.string().optional(),
  plantedDate: z.string().optional().transform(val => val ? new Date(val) : undefined),
  estimatedHarvestDate: z.string().optional().transform(val => val ? new Date(val) : undefined),
  status: z.string().optional(),
});

export const getCrops = async (req: AuthRequest, res: Response, next: any): Promise<void> => {
  try {
    const userId = req.user!.id;
    const crops = await prisma.crop.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, data: crops });
  } catch (error) {
    next(error);
  }
};

export const createCrop = async (req: AuthRequest, res: Response, next: any): Promise<void> => {
  try {
    const userId = req.user!.id;
    const validatedData = cropSchema.parse(req.body);

    const crop = await prisma.crop.create({
      data: {
        ...validatedData,
        userId,
      }
    });

    res.status(201).json({ success: true, data: crop });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: error.issues[0].message } });
      return;
    }
    next(error);
  }
};

export const updateCrop = async (req: AuthRequest, res: Response, next: any): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const validatedData = cropSchema.partial().parse(req.body);

    const crop = await prisma.crop.findUnique({ where: { id } });
    if (!crop || crop.userId !== userId) {
      res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Access denied' } });
      return;
    }

    const updatedCrop = await prisma.crop.update({
      where: { id },
      data: validatedData,
    });

    res.json({ success: true, data: updatedCrop });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: error.issues[0].message } });
      return;
    }
    next(error);
  }
};

export const deleteCrop = async (req: AuthRequest, res: Response, next: any): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    const crop = await prisma.crop.findUnique({ where: { id } });
    if (!crop || crop.userId !== userId) {
      res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Access denied' } });
      return;
    }

    await prisma.crop.delete({ where: { id } });
    res.json({ success: true, data: null });
  } catch (error) {
    next(error);
  }
};
