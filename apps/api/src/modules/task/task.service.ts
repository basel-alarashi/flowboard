import { Board } from '../../models/board.model';
import { Column } from '../../models/column.model';
import { Task } from '../../models/task.model';

export async function checkTaskOwnership(taskId: string, userId: string) {
    const task = await Task.findByPk(taskId);
    if (!task) return false;

    const column = await Column.findByPk(task.columnId);
    if (!column) return false;

    const board = await Board.findByPk(column.boardId);
    if (!board) return false;

    return board.ownerId === userId;
}

export async function moveTask(taskId: string, columnId: string, order: number) {
    const task = await Task.findByPk(taskId);

    if (!task) return null;

    task.columnId = columnId;
    task.order = order;

    await task.save();

    return task;
}