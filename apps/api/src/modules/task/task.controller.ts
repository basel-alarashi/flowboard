import { ApiResponse } from "@flowboard/shared";
import { Task } from '../../models/task.model';
import { Response } from 'express';
import { AuthenticatedRequest } from '../../middlewares/auth.middleware';
import { moveTask } from './task.service';

export async function move(req: AuthenticatedRequest, res: Response<ApiResponse<Task | null>>) {
    try {
        const { id } = req.params;
        const taskId = Array.isArray(id) ? id[0] : id;
        const userId = req.user!.userId;
        const { columnId, order } = req.body;

        if (!columnId || typeof order !== 'number') {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_INPUT',
                    message: 'columnId and order are required',
                },
            });
        }

        const data = await moveTask(taskId, columnId, order, userId);
        res.json({ success: true, data });
    } catch (error) {
        const err = error as Error;
        switch (err.message) {
            case 'TASK_NOT_FOUND':
                return res.status(404).json({
                    success: false,
                    error: { code: 'TASK_NOT_FOUND', message: 'Task not found' }
                });
            case 'COLUMN_NOT_FOUND':
                return res.status(404).json({
                    success: false,
                    error: { code: 'COLUMN_NOT_FOUND', message: 'Column not found' }
                });
            case 'BOARD_NOT_FOUND':
                return res.status(404).json({
                    success: false,
                    error: { code: 'BOARD_NOT_FOUND', message: 'Board not found' }
                });
            case 'FORBIDDEN':
                return res.status(403).json({
                    success: false,
                    error: { code: 'FORBIDDEN', message: 'Forbidden' }
                });
            default:
                return res.status(500).json({
                    success: false,
                    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' }
                });
        }
    }
}