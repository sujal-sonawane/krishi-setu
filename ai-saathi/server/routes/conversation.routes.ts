import { Router } from 'express';
import { getConversations, createConversation, deleteConversation } from '../controllers/conversation.controller';
import { optionalAuth } from '../middleware/auth';

const router = Router();

// Use optionalAuth so guest users get empty arrays instead of 401
router.get('/', optionalAuth, getConversations);
router.post('/', optionalAuth, createConversation);
router.delete('/:id', optionalAuth, deleteConversation);

export default router;
