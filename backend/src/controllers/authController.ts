import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
} from '../utils/validation';
import { AppError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

export const register = async (req: Request, res: Response): Promise<void> => {
  const validatedData = registerSchema.parse(req.body);

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: validatedData.email },
  });

  if (existingUser) {
    throw new AppError('User with this email already exists', 400);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(validatedData.password, 10);

  // Create user
  const user = await prisma.user.create({
    data: {
      email: validatedData.email,
      password: hashedPassword,
    },
    select: {
      id: true,
      email: true,
      createdAt: true,
    },
  });

  res.status(201).json({
    message: 'User registered successfully',
    user,
  });
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const validatedData = loginSchema.parse(req.body);

  // Find user
  const user = await prisma.user.findUnique({
    where: { email: validatedData.email },
  });

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(
    validatedData.password,
    user.password
  );

  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  // Generate tokens
  const tokenPayload = {
    userId: user.id,
    email: user.email,
  };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  // Store refresh token in database
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt,
    },
  });

  res.json({
    message: 'Login successful',
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
    },
  });
};

export const refresh = async (req: Request, res: Response): Promise<void> => {
  const validatedData = refreshTokenSchema.parse(req.body);

  // Verify refresh token
  let payload;
  try {
    payload = verifyRefreshToken(validatedData.refreshToken);
  } catch (error) {
    throw new AppError('Invalid refresh token', 401);
  }

  // Check if refresh token exists in database
  const storedToken = await prisma.refreshToken.findUnique({
    where: { token: validatedData.refreshToken },
    include: { user: true },
  });

  if (!storedToken) {
    throw new AppError('Refresh token not found', 401);
  }

  // Check if token is expired
  if (new Date() > storedToken.expiresAt) {
    // Delete expired token
    await prisma.refreshToken.delete({
      where: { id: storedToken.id },
    });
    throw new AppError('Refresh token expired', 401);
  }

  // Generate new access token
  const tokenPayload = {
    userId: storedToken.user.id,
    email: storedToken.user.email,
  };

  const accessToken = generateAccessToken(tokenPayload);

  res.json({
    message: 'Token refreshed successfully',
    accessToken,
  });
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  const validatedData = refreshTokenSchema.parse(req.body);

  // Delete refresh token from database
  await prisma.refreshToken.deleteMany({
    where: { token: validatedData.refreshToken },
  });

  res.json({
    message: 'Logout successful',
  });
};

