import { Router } from 'express';
import { login } from '../controllers/auth.controller.js';
import { loginLimiter } from '../middleware/rateLimiter.js';

export const authRouter = Router();

// POST /api/auth/login — exchange the admin password for a 2-hour token
authRouter.post('/login', loginLimiter, login);
