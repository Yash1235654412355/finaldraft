import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { upload } from '../services/upload.js';
import { uploadMedia } from '../controllers/uploadController.js';

export const uploadRouter = Router();

uploadRouter.post('/media', auth, upload.array('files', 10), uploadMedia);
