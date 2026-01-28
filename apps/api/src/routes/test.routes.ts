import { Router } from 'express';
import { AuthenticatedRequest, requireAuth } from '../middlewares/auth.middleware';

const router = Router();

router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({
    success: true,
    data: req.user,
  });
});

export default router;
