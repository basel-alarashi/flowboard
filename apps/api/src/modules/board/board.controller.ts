import { ApiResponse } from "@flowboard/shared";
import { AuthenticatedRequest } from "../../middlewares/auth.middleware";
import { createBoard } from "./board.service";
import { Response } from 'express';

export async function create(
    req: AuthenticatedRequest,
    res: Response<ApiResponse<{ id: string, name: string }>>
) {
    const { name } = req.body;
    const ownerId = req.user!.userId;
    const data = await createBoard(name, ownerId);
    res.json({ success: true, data });
}