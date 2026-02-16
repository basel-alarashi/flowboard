import { sequelize } from "../../config/database";
import { Board } from "../../models/board.model";
import { Column } from "../../models/column.model";
import { Task } from '../../models/task.model';
import { ForbiddenError, NotFoundError } from "../../types/errors";

export async function getBoards(ownerId: string) {
    return Board.findAll({ where: { ownerId } });
}

export async function getBoard(id: string) {
    return Board.findByPk(id, {
        include: [{
            model: Column,
            as: 'columns',
            include: [{
                model: Task,
                as: 'tasks'
            }]
        }],
        order: [
            ['columns', 'order', 'ASC'],
            ['columns', 'tasks', 'order', 'ASC'],
        ],
    });
}

export async function createBoard(name: string, ownerId: string) {
    return sequelize.transaction(async (transaction) => {
        const board = await Board.create({ name, ownerId }, { transaction });
        const defaultColumns = [
            { name: 'Todo', order: 1 },
            { name: 'In Progress', order: 2 },
            { name: 'Done', order: 3 },
        ];

        await Column.bulkCreate(
            defaultColumns.map(col => ({ ...col, boardId: board.id })),
            { transaction }
        );

        return board;
    });
}

export async function reorderColumns(boardId: string, columns: Column[], userId: string) {
    return await sequelize.transaction(async transaction => {
        const board = await Board.findByPk(boardId, { transaction });

        if (!board) {
            throw new NotFoundError('Board');
        }

        if (board.ownerId !== userId) {
            throw new ForbiddenError('You do not have permission to reorder this board');
        }

        for (const col of columns) {
            await Column.update(
                { order: col.order },
                { where: { id: col.id, boardId }, transaction }
            );
        }
    });
}