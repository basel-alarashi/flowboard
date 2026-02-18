import { ApiResponse } from "@flowboard/shared";
import { Task } from '../../models/task.model';
import { Response } from 'express';
import { AuthenticatedRequest } from '../../middlewares/auth.middleware';
import { createTask, getTask, moveTask, updateTask, deleteTask } from './task.service';
import { asyncHandler } from "../../utils/async-handler";
import { ValidationError } from "../../types/errors";

export const get = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse<Task | null>>) => {
    const { id } = req.params;
    const data = await getTask(Array.isArray(id) ? id[0] : id);
    res.json({ success: true, data });
});

export const create = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse<Task | null>>) => {
    const { columnId, title, order, description, priority, dueDate, estimatedHours } = req.body;

    if (!columnId || !title || typeof order !== 'number' || !priority) {
        throw new ValidationError('columnId, title, order and priority are required');
    }

    const data = await createTask({
        columnId,
        title,
        order,
        description,
        priority,
        dueDate,
        estimatedHours
    }, req.user!.userId);
    res.json({ success: true, data });
});

export const update = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse<Task | null>>) => {
    const { id } = req.params;
    const taskId = Array.isArray(id) ? id[0] : id;
    const userId = req.user!.userId;
    const { title, description, priority, dueDate, estimatedHours, tags } = req.body;

    const data = await updateTask(taskId, {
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
    const { id } = req.params;
    const taskId = Array.isArray(id) ? id[0] : id;
    const userId = req.user!.userId;
    const { columnId, order } = req.body;

    if (!columnId || typeof order !== 'number') {
        throw new ValidationError('columnId and order are required');
    }

    const data = await moveTask(taskId, columnId, order, userId);
    res.json({ success: true, data });
});

export const remove = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse<null>>) => {
    const { id } = req.params;
    const taskId = Array.isArray(id) ? id[0] : id;
    const userId = req.user!.userId;

    await deleteTask(taskId, userId);

    return res.status(204).json({ success: true, data: null });
});