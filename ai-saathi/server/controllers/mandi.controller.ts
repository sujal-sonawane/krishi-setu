import { Request, Response } from 'express';
import prisma from '../config/db';

export const getMandiPrices = async (req: Request, res: Response, next: any): Promise<void> => {
  try {
    const { district, crop, state } = req.query;

    const where: any = { isLive: true };

    if (crop) {
      const q = String(crop).trim();
      if (q) {
        where.OR = [
          { cropName: { contains: q } },
          { marketName: { contains: q } },
          { district: { contains: q } }
        ];
      }
    }

    if (district) where.district = { contains: String(district) };
    if (state) where.state = { contains: String(state) };

    const prices = await prisma.mandiPrice.findMany({
      where,
      orderBy: { lastUpdated: 'desc' },
      take: 50
    });

    const formattedPrices = prices.map((p, idx) => {
      const trends: ("up" | "down" | "stable")[] = ["up", "stable", "down"];
      const trend = trends[idx % 3];

      return {
        id: p.id,
        cropName: p.cropName,
        marketName: p.marketName,
        district: p.district,
        state: p.state,
        minPrice: `₹${p.minPrice.toLocaleString('en-IN')}`,
        maxPrice: `₹${p.maxPrice.toLocaleString('en-IN')}`,
        avgPrice: `₹${p.avgPrice.toLocaleString('en-IN')}`,
        unit: p.unit,
        trend,
        lastUpdated: `Today, 10:00 AM`,
        source: p.source,
      };
    });

    res.json({ success: true, data: formattedPrices });
  } catch (error) {
    next(error);
  }
};

