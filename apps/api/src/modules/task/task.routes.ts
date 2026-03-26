import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware';
import { move, get, create, update, remove } from './task.controller';
import { validateBody, validateParams } from '../../validation';
import { TaskSchemas, ParamSchemas } from '../../validation/schemas';

const router = Router();

router.get('/:id', requireAuth, validateParams(ParamSchemas.id), get);
router.post('/', requireAuth, validateBody(TaskSchemas.create), create);
router.patch('/:id', requireAuth, validateParams(ParamSchemas.id), validateBody(TaskSchemas.update), update);
router.patch('/:id/move', requireAuth, validateParams(ParamSchemas.id), validateBody(TaskSchemas.move), move);
router.delete('/:id', requireAuth, validateParams(ParamSchemas.id), remove);

export default router;