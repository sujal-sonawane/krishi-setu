import { Router } from 'express';
import { getProducts, getMyProducts, createProduct } from '../controllers/marketplace.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/', getProducts); // Publicly viewable products
router.get('/me', requireAuth, getMyProducts);
router.post('/', requireAuth, createProduct);

export default router;
