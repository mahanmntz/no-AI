import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, requireAuth, validate } from '../middleware';
import { loginUser, registerUser } from '../services/auth.service';

// [Step 07: Validation & Error Handling] Inline Zod schemas right next to routes
const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email(),
    password: z.string().min(8).max(100),
    role: z.enum(['user', 'admin']).optional(),
  }),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email(),
    password: z.string().min(1),
  }),
});

// [Step 14: Layered Architecture] Thin route handlers delegating to auth.service
export const authRouter = Router();

authRouter.post(
  '/register',
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const data = await registerUser(req.body);
    res.status(201).json({ success: true, data });
  })
);

authRouter.post(
  '/login',
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const data = await loginUser(req.body);
    res.status(200).json({ success: true, data });
  })
);

authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.status(200).json({ success: true, data: { user: req.user } });
  })
);
