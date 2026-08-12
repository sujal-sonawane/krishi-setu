import { Router } from 'express';
import { getCrops, createCrop, updateCrop, deleteCrop } from '../controllers/crop.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/', requireAuth, getCrops);
router.post('/', requireAuth, createCrop);
router.put('/:id', requireAuth, updateCrop);
router.delete('/:id', requireAuth, deleteCrop);

export default router;
