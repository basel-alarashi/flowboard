import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware';
import { move } from './task.controller';

const router = Router();

router.patch('/:id/move', requireAuth, move);

export default router;