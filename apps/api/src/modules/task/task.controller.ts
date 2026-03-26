import { ApiResponse } from "@flowboard/shared";
import { Task } from '../../models/task.model';
import { Response } from 'express';
import { AuthenticatedRequest } from '../../middlewares/auth.middleware';
import { createTask, getTask, moveTask, updateTask, deleteTask } from './task.service';
import { asyncHandler } from "../../utils/async-handler";
import type { CreateTaskRequest, UpdateTaskRequest, MoveTaskRequest } from "../../validation";

export const get = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse<Task | null>>) => {
    const { id } = req.params as { id: string };
    const data = await getTask(id);
    res.json({ success: true, data });
});

export const create = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse<Task | null>>) => {
    const { columnId, title, order, description, priority, dueDate, estimatedHours, tags } = req.body as CreateTaskRequest;

    const data = await createTask({
        columnId,
        title,
        order,
        description,
        priority,
        dueDate,
        estimatedHours,
        tags,
    }, req.user!.userId);
    res.json({ success: true, data });
});

export const update = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse<Task | null>>) => {
    const { id } = req.params as { id: string };
    const userId = req.user!.userId;
    const { title, description, priority, dueDate, estimatedHours, tags } = req.body as UpdateTaskRequest;

    const data = await updateTask(id, {
        title,
        description,
        priority,
        dueDate,
        estimatedHours,
        tags
    }, userId);
    res.json({ success: true, data });
});

export const move = asyncHandler(async (
    req: AuthenticatedRequest,
    res: Response<ApiResponse<Task | null>>
) => {
    const { id } = req.params as { id: string };
    const userId = req.user!.userId;
    const { columnId, order } = req.body as MoveTaskRequest;

    const data = await moveTask(id, columnId, order, userId);
    res.json({ success: true, data });
});

export const remove = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse<null>>) => {
    const { id } = req.params as { id: string };
    const userId = req.user!.userId;

    await deleteTask(id, userId);

    return res.status(204).json({ success: true, data: null });
});