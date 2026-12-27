import { createHash, timingSafeEqual } from 'crypto';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';

const sha256 = (value: string): Buffer => createHash('sha256').update(value).digest();

export const login = (req: Request, res: Response): void => {
  const adminPassword = process.env.ADMIN_PASSWORD;
  const secret = process.env.JWT_SECRET;

  // Fail closed: without both settings nobody can log in.
  if (!adminPassword || !secret) {
    res.status(503).json({ error: 'Admin login is not configured' });
    return;
  }

  const { password } = req.body ?? {};
  // Hashing first gives equal lengths, which timingSafeEqual needs.
  if (typeof password !== 'string' || !timingSafeEqual(sha256(password), sha256(adminPassword))) {
    res.status(401).json({ error: 'Wrong password' });
    return;
  }

  const token = jwt.sign({ role: 'admin' }, secret, { algorithm: 'HS256', expiresIn: '2h' });
  res.json({ token });
};
