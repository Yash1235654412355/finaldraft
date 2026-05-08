import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { getPublicProfile, getProfileFeed, updateProfile, uploadProfileMedia, followUser, unfollowUser, endorseSkill, createProfileView } from '../controllers/profileController.js';

export const profileRouter = Router();

profileRouter.get('/username/:username', getPublicProfile);
profileRouter.get('/:id/feed', getProfileFeed);
profileRouter.post('/view/:id', auth, createProfileView);
profileRouter.patch('/me', auth, updateProfile);
profileRouter.post('/me/media', auth, uploadProfileMedia);
profileRouter.post('/:id/follow', auth, followUser);
profileRouter.delete('/:id/follow', auth, unfollowUser);
profileRouter.post('/:id/endorse', auth, endorseSkill);
