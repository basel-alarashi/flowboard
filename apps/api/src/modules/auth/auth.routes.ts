import { Router } from 'express';
import { register, login, me } from './auth.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { validateBody } from '../../validation';
import { AuthSchemas } from '../../validation/schemas';

const router = Router();

router.post('/register', validateBody(AuthSchemas.register), register);
router.post('/login', validateBody(AuthSchemas.login), login);
router.get('/me', requireAuth, me);

export default router;
