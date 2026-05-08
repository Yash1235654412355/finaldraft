import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { listNotifications, markNotificationRead, markAllNotificationsRead, deleteNotification } from '../controllers/notificationController.js';

export const notificationRouter = Router();

notificationRouter.get('/', auth, listNotifications);
notificationRouter.patch('/:id/read', auth, markNotificationRead);
notificationRouter.patch('/read-all', auth, markAllNotificationsRead);
notificationRouter.delete('/:id', auth, deleteNotification);
