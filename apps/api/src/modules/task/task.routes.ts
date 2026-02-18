import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware';
import { move, get, create, update, remove } from './task.controller';

const router = Router();

router.get('/:id', requireAuth, get);
router.post('/', requireAuth, create);
router.patch('/:id', requireAuth, update);
router.patch('/:id/move', requireAuth, move);
router.delete('/:id', requireAuth, remove);

export default router;