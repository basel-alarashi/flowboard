import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { create } from "./board.controller";

const router = Router();

router.post('/', requireAuth, create);

export default router;
