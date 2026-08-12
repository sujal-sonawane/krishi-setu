import { Router } from 'express';
import { getSchemes } from '../controllers/schemes.controller';

const router = Router();

router.get('/', getSchemes);

export default router;
