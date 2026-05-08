import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { listPosts, createPost, getPost, updatePost, deletePost, toggleLike, toggleBookmark, addComment, deleteComment, listTrendingPosts } from '../controllers/postController.js';

export const postRouter = Router();

postRouter.get('/', listPosts);
postRouter.get('/trending', listTrendingPosts);
postRouter.get('/:id', getPost);
postRouter.post('/', auth, createPost);
postRouter.patch('/:id', auth, updatePost);
postRouter.delete('/:id', auth, deletePost);
postRouter.post('/:id/like', auth, toggleLike);
postRouter.post('/:id/bookmark', auth, toggleBookmark);
postRouter.post('/:id/comments', auth, addComment);
postRouter.delete('/comments/:commentId', auth, deleteComment);
