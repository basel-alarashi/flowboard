import { Router } from 'express';
import authRoutes from './modules/auth/auth.routes';
import boardRoutes from './modules/board/board.routes';
import taskRoutes from './modules/task/task.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/boards', boardRoutes);
router.use('/tasks', taskRoutes);

export default router;
