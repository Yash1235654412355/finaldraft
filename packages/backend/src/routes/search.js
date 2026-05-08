import { Router } from 'express';
import { searchAll, discoverFeed } from '../controllers/searchController.js';

export const searchRouter = Router();

searchRouter.get('/', searchAll);
searchRouter.get('/discover', discoverFeed);
