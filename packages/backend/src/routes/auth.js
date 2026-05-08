import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { login, logout, refreshSession, register, requestPasswordReset, resendVerification, resetPassword, me } from '../controllers/authController.js';

export const authRouter = Router();

authRouter.post('/register', authLimiter, register);
authRouter.post('/login', authLimiter, login);
authRouter.post('/logout', auth, logout);
authRouter.post('/refresh', authLimiter, refreshSession);
authRouter.post('/forgot-password', authLimiter, requestPasswordReset);
authRouter.post('/reset-password', authLimiter, resetPassword);
authRouter.post('/resend-verification', authLimiter, resendVerification);
authRouter.get('/me', auth, me);
