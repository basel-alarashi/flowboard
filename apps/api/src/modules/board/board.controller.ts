import { ApiResponse } from "@flowboard/shared";
import { AuthenticatedRequest } from "../../middlewares/auth.middleware";
import { getBoards, getBoard, createBoard, reorderColumns } from "./board.service";
import { Response } from 'express';
import type { Board } from "./board.types";
import { asyncHandler } from "../../utils/async-handler";
import { ValidationError } from "../../types/errors";

export const getAll = asyncHandler(async (
    req: AuthenticatedRequest,
    res: Response<ApiResponse<Board[]>>
) => {
    const ownerId = req.user!.userId;
    const data = await getBoards(ownerId);
    res.json({ success: true, data });
});

export const get = asyncHandler(async (
    req: AuthenticatedRequest,
    res: Response<ApiResponse<Board | null>>
) => {
    const { id } = req.params;
    const data = await getBoard(Array.isArray(id) ? id[0] : id);
    res.json({ success: true, data });
});

export const create = asyncHandler(async (
    req: AuthenticatedRequest,
    res: Response<ApiResponse<{ id: string, name: string }>>
) => {
    const { name } = req.body;
    const ownerId = req.user!.userId;
    const data = await createBoard(name, ownerId);
    res.json({ success: true, data });
});

export const reorder = asyncHandler(async (
    req: AuthenticatedRequest,
    res: Response<ApiResponse<null>>
) => {
    const userId = req.user!.userId;
    const { boardId, columns } = req.body;

    if (!boardId || !columns?.length) {
        throw new ValidationError('boardId and columns are required');
    }

    await reorderColumns(boardId, columns, userId);
    res.json({ success: true, data: null });
});