import { Router } from 'express';
import { auth, requireAdmin } from '../middleware/auth.js';
import { dashboardStats, listUsers, banUser, removePost, listReports, resolveReport } from '../controllers/adminController.js';

export const adminRouter = Router();

adminRouter.use(auth, requireAdmin);
adminRouter.get('/stats', dashboardStats);
adminRouter.get('/users', listUsers);
adminRouter.patch('/users/:id/ban', banUser);
adminRouter.delete('/posts/:id', removePost);
adminRouter.get('/reports', listReports);
adminRouter.patch('/reports/:id', resolveReport);
