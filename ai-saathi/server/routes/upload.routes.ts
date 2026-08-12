import { Router } from 'express';
import { uploadImage } from '../controllers/upload.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.post('/', requireAuth, uploadImage);

export default router;
