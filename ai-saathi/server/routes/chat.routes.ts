import { Router } from 'express';
import { handleChatMessage } from '../controllers/chat.controller';
import { optionalAuth } from '../middleware/auth';

const router = Router();

// Use optionalAuth so both logged-in and guest users can chat
router.post('/', optionalAuth, handleChatMessage);

export default router;
