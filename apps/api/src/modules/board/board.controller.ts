import { ApiResponse } from "@flowboard/shared";
import { AuthenticatedRequest } from "../../middlewares/auth.middleware";
import { getBoards, getBoard, createBoard, reorderColumns } from "./board.service";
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

export async function reorder(
    req: AuthenticatedRequest,
    res: Response<ApiResponse<null>>
) {
    try {
        const userId = req.user!.userId;
        const { boardId, columns } = req.body;

        if (!boardId || !columns?.length) return res.status(400).json({
            success: false,
            error: { code: 'INVALID_INPUT', message: 'boardId and columns are required' }
        });

        await reorderColumns(boardId, columns, userId);
        res.json({ success: true, data: null });
    } catch (error) {
        const err = error as Error;
        switch (err.message) {
            case 'FORBIDDEN':
                return res.status(403).json({
                    success: false,
                    error: { code: 'FORBIDDEN', message: 'Forbidden' }
                });
        }
    }
}