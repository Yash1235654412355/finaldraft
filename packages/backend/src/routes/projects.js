import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { listProjects, createProject, getProject, updateProject, deleteProject, toggleProjectLike, toggleProjectBookmark, addProjectComment } from '../controllers/projectController.js';

export const projectRouter = Router();

projectRouter.get('/', listProjects);
projectRouter.get('/:id', getProject);
projectRouter.post('/', auth, createProject);
projectRouter.patch('/:id', auth, updateProject);
projectRouter.delete('/:id', auth, deleteProject);
projectRouter.post('/:id/like', auth, toggleProjectLike);
projectRouter.post('/:id/bookmark', auth, toggleProjectBookmark);
projectRouter.post('/:id/comments', auth, addProjectComment);
