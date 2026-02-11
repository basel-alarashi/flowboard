import { sequelize } from "../../config/database";
import { Board } from '../../models/board.model';
import { Column } from '../../models/column.model';
import { Task } from '../../models/task.model';

export async function moveTask(
    taskId: string,
    columnId: string,
    order: number,
    userId: string
) {
    return await sequelize.transaction(async (transaction) => {
        const task = await Task.findByPk(taskId, { transaction });
        if (!task) throw new Error('TASK_NOT_FOUND');

        const column = await Column.findByPk(columnId, { transaction });
        if (!column) throw new Error('COLUMN_NOT_FOUND');

        const board = await Board.findByPk(column.boardId, { transaction });
        if (!board) throw new Error('BOARD_NOT_FOUND');

        if (board.ownerId !== userId) {
            throw new Error('FORBIDDEN');
        }

        task.columnId = columnId;
        task.order = order;

        await task.save({ transaction });

        return task;
    });
}