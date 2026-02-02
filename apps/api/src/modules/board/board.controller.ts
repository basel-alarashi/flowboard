import { ApiResponse } from "@flowboard/shared";
import { AuthenticatedRequest } from "../../middlewares/auth.middleware";
import { getBoards, getBoard, createBoard } from "./board.service";
import { Response } from 'express';
import type { Board } from "./board.types";

export async function getAll(req: AuthenticatedRequest, res: Response<ApiResponse<Board[]>>) {
    const ownerId = req.user!.userId;
    const data = await getBoards(ownerId);
    res.json({ success: true, data });
}

export async function get(req: AuthenticatedRequest, res: Response<ApiResponse<Board | null>>) {
    const { id } = req.params;
    const data = await getBoard(Array.isArray(id) ? id[0] : id);
    res.json({ success: true, data });
}

export async function create(
    req: AuthenticatedRequest,
    res: Response<ApiResponse<{ id: string, name: string }>>
) {
    const { name } = req.body;
    const ownerId = req.user!.userId;
    const data = await createBoard(name, ownerId);
    res.json({ success: true, data });
}