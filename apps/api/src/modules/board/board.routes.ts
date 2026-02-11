import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { getAll, get, create, reorder } from "./board.controller";

const router = Router();

router.get('/', requireAuth, getAll);
router.get('/:id', requireAuth, get);
router.post('/', requireAuth, create);
router.put('/reorder-columns', requireAuth, reorder);

export default router;
