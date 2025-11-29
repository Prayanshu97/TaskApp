import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import prisma from '../prismaClient';
import { createAccessToken, createRefreshToken, verifyRefreshToken } from '../utils/jwt';

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export async function register(req: Request, res: Response) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ message: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { email, password: hashed } });
    return res.status(201).json({ id: user.id, email: user.email });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

    const payload = { userId: user.id, email: user.email };
    const accessToken = createAccessToken(payload);
    const refreshToken = createRefreshToken(payload);

    res.cookie('refreshToken', refreshToken, { httpOnly: true, sameSite: 'lax' });
    return res.json({ accessToken });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
}

export async function refresh(req: Request, res: Response) {
  try {
    const token = req.cookies['refreshToken'];
    if (!token) return res.status(401).json({ message: 'Missing refresh token' });

    try {
      const payload: any = verifyRefreshToken(token);
      const newAccess = createAccessToken({ userId: payload.userId, email: payload.email });
      return res.json({ accessToken: newAccess });
    } catch (err) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
}

export async function logout(req: Request, res: Response) {
  res.clearCookie('refreshToken');
  return res.json({ message: 'Logged out' });
}
