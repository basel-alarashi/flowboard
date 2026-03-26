import { ApiResponse } from "@flowboard/shared";
import { AuthenticatedRequest } from "../../middlewares/auth.middleware";
import { getBoards, getBoard, createBoard, reorderColumns } from "./board.service";
import { Response } from 'express';
import type { Board } from "./board.types";
import { asyncHandler } from "../../utils/async-handler";
import type { CreateBoardRequest } from "../../validation";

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
    const { id } = req.params as { id: string };
    const data = await getBoard(id);
    res.json({ success: true, data });
});

export const create = asyncHandler(async (
    req: AuthenticatedRequest,
    res: Response<ApiResponse<{ id: string, name: string }>>
) => {
    const { name } = req.body as CreateBoardRequest;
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

    await reorderColumns(boardId, columns, userId);
    res.json({ success: true, data: null });
});