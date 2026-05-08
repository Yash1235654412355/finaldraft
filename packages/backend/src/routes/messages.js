import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { listConversations, createConversation, getConversationMessages, sendMessage, markConversationRead } from '../controllers/messageController.js';

export const messageRouter = Router();

messageRouter.get('/conversations', auth, listConversations);
messageRouter.post('/conversations', auth, createConversation);
messageRouter.get('/conversations/:conversationId', auth, getConversationMessages);
messageRouter.post('/conversations/:conversationId/messages', auth, sendMessage);
messageRouter.post('/conversations/:conversationId/read', auth, markConversationRead);
