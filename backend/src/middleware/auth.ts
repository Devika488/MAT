import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const isValidAdminToken = (req: Request): boolean => {
  const secret = process.env.JWT_SECRET;
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (!secret || scheme !== 'Bearer' || !token) return false;

  try {
    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
    return typeof payload === 'object' && payload.role === 'admin';
  } catch {
    return false;
  }
};

// Lets everyone through, but records whether the caller is an admin.
// A token that is sent but no longer valid is rejected, so the UI can ask for a new login.
export const detectAdmin = (req: Request, res: Response, next: NextFunction): void => {
  res.locals.isAdmin = isValidAdminToken(req);
  if (req.headers.authorization && !res.locals.isAdmin) {
    res.status(401).json({ error: 'Session expired, please log in again' });
    return;
  }
  next();
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
  if (!isValidAdminToken(req)) {
    res.status(401).json({ error: 'Admin login required' });
    return;
  }
  next();
};
