import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { getAll, get, create } from "./board.controller";

const router = Router();

router.get('/', requireAuth, getAll);
router.get('/:id', requireAuth, get);
router.post('/', requireAuth, create);

export default router;
