import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import prisma from '../config/db';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkeythatyoushouldchange';

const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  mobileNumber: z.string().min(10, "Mobile number must be at least 10 digits"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  preferredWebsiteLanguage: z.string().optional(),
  preferredAiLanguage: z.string().optional(),
  district: z.string().optional(),
  state: z.string().optional(),
});

export const signup = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData = signupSchema.parse(req.body);
    
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { mobileNumber: validatedData.mobileNumber }
    });

    if (existingUser) {
      res.status(400).json({ success: false, error: { code: 'USER_EXISTS', message: 'Mobile number is already registered' } });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(validatedData.password, salt);

    const user = await prisma.user.create({
      data: {
        name: validatedData.name,
        mobileNumber: validatedData.mobileNumber,
        passwordHash,
        preferredWebsiteLanguage: validatedData.preferredWebsiteLanguage || 'english',
        preferredAiLanguage: validatedData.preferredAiLanguage || 'english',
        district: validatedData.district,
        state: validatedData.state,
      }
    });

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '30d' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });

    res.status(201).json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        mobileNumber: user.mobileNumber,
        preferredWebsiteLanguage: user.preferredWebsiteLanguage,
        preferredAiLanguage: user.preferredAiLanguage,
        district: user.district,
        state: user.state,
        createdAt: user.createdAt
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: error.issues[0].message } });
      return;
    }
    console.error(error);
    res.status(500).json({ success: false, error: { code: 'INTERNAL_SERVER_ERROR', message: 'Internal server error' } });
  }
};

export const login = async (req: Request, res: Response, next: any): Promise<void> => {
  try {
    const { mobileNumber, password } = req.body;

    if (!mobileNumber || !password) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Mobile number and password are required' } });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { mobileNumber }
    });

    if (!user) {
      res.status(401).json({ success: false, error: { code: 'INVALID_CREDENTIALS', message: 'Invalid mobile number or password' } });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isMatch) {
      res.status(401).json({ success: false, error: { code: 'INVALID_CREDENTIALS', message: 'Invalid mobile number or password' } });
      return;
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '30d' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000
    });

    res.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        mobileNumber: user.mobileNumber,
        preferredWebsiteLanguage: user.preferredWebsiteLanguage,
        preferredAiLanguage: user.preferredAiLanguage,
        district: user.district,
        state: user.state,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

export const logout = (req: Request, res: Response): void => {
  res.clearCookie('token');
  res.json({ success: true, data: null });
};

export const getMe = async (req: any, res: Response, next: any): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user) {
      res.status(404).json({ success: false, error: { code: 'USER_NOT_FOUND', message: 'User not found' } });
      return;
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        mobileNumber: user.mobileNumber,
        preferredWebsiteLanguage: user.preferredWebsiteLanguage,
        preferredAiLanguage: user.preferredAiLanguage,
        district: user.district,
        state: user.state,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};
