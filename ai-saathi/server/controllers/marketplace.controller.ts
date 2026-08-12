import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../config/db';
import { AuthRequest } from '../middleware/auth';

const productSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  category: z.string().min(1, "Category is required"),
  description: z.string().optional(),
  quantity: z.number().optional(),
  unit: z.string().optional(),
  price: z.number().min(0, "Price cannot be negative"),
  location: z.string().min(1, "Location is required"),
  imageUrl: z.string().optional(),
  status: z.string().optional(),
});

export const getProducts = async (req: Request, res: Response, next: any): Promise<void> => {
  try {
    const { category } = req.query;

    const where: any = { status: 'available' };
    if (category) {
      where.category = String(category);
    }

    const products = await prisma.marketplaceProduct.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        seller: {
          select: { name: true, district: true, state: true }
        }
      }
    });

    const formattedProducts = products.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      sellerName: p.seller?.name || "Local Farmer",
      location: p.location,
      quantity: p.quantity ? `${p.quantity} ${p.unit || ''}`.trim() : (p.unit || "Available"),
      price: `₹${p.price.toLocaleString('en-IN')}`,
      unit: p.unit || 'unit',
      image: p.imageUrl || undefined,
      description: p.description || undefined,
    }));

    res.json({ success: true, data: formattedProducts });
  } catch (error) {
    next(error);
  }
};

export const getMyProducts = async (req: AuthRequest, res: Response, next: any): Promise<void> => {
  try {
    const sellerId = req.user!.id;
    const products = await prisma.marketplaceProduct.findMany({
      where: { sellerId },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req: AuthRequest, res: Response, next: any): Promise<void> => {
  try {
    const sellerId = req.user!.id;
    const validatedData = productSchema.parse(req.body);

    const product = await prisma.marketplaceProduct.create({
      data: {
        ...validatedData,
        sellerId,
      }
    });

    res.status(201).json({ success: true, data: product });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: error.issues[0].message } });
      return;
    }
    next(error);
  }
};
