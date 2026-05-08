import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { apiLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFound } from './middleware/error.js';
import { authRouter } from './routes/auth.js';
import { profileRouter } from './routes/profiles.js';
import { postRouter } from './routes/posts.js';
import { projectRouter } from './routes/projects.js';
import { messageRouter } from './routes/messages.js';
import { notificationRouter } from './routes/notifications.js';
import { searchRouter } from './routes/search.js';
import { adminRouter } from './routes/admin.js';
import { uploadRouter } from './routes/uploads.js';
import { healthRouter } from './routes/health.js';
import { env } from './config/env.js';

export function createApp() {
  const app = express();

  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  }));
  app.use(cors({
    origin: [env.FRONTEND_URL, env.SOCKET_CORS_ORIGIN].filter(Boolean),
    credentials: true
  }));
  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ extended: true, limit: '20mb' }));
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  app.use(apiLimiter);

  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/profiles', profileRouter);
  app.use('/api/posts', postRouter);
  app.use('/api/projects', projectRouter);
  app.use('/api/messages', messageRouter);
  app.use('/api/notifications', notificationRouter);
  app.use('/api/search', searchRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/uploads', uploadRouter);

  app.get('/api', (req, res) => {
    res.json({ success: true, service: 'skillfolio-api', status: 'running' });
  });

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
