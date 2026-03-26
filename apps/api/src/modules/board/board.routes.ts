import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { getAll, get, create, reorder } from "./board.controller";
import { validateBody, validateParams } from "../../validation";
import { BoardSchemas, ParamSchemas } from "../../validation/schemas";

const router = Router();

router.get('/', requireAuth, getAll);
router.get('/:id', requireAuth, validateParams(ParamSchemas.id), get);
router.post('/', requireAuth, validateBody(BoardSchemas.create), create);
router.put('/reorder-columns', requireAuth, validateBody(BoardSchemas.reorderColumns), reorder);

export default router;
