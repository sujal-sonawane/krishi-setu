import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';

export const uploadImage = async (req: AuthRequest, res: Response, next: any): Promise<void> => {
  try {
    // Basic placeholder for image upload.
    // In production, upload to S3 / Cloud Storage and return URL.
    res.json({ success: true, data: { url: "placeholder-url" } });
  } catch (error) {
    next(error);
  }
};
