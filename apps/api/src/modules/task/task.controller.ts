import { ApiResponse } from "@flowboard/shared";
import { Task } from '../../models/task.model';
import { Response } from 'express';
import { AuthenticatedRequest } from '../../middlewares/auth.middleware';
import { moveTask, checkTaskOwnership } from './task.service';

export async function move(req: AuthenticatedRequest, res: Response<ApiResponse<Task | null>>) {
    const { id } = req.params;
    const taskId = Array.isArray(id) ? id[0] : id;
    const userId = req.user!.userId;
    const isOwner = await checkTaskOwnership(taskId, userId);

    if (!isOwner) return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Forbidden' }
    });

    const { columnId, order } = req.body;
    const data = await moveTask(taskId, columnId, order);
    res.json({ success: true, data });
}