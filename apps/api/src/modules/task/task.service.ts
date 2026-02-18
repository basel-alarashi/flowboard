import { sequelize } from "../../config/database";
import { Board } from '../../models/board.model';
import { Column } from '../../models/column.model';
import { Task } from '../../models/task.model';
import { TaskWithColumn } from "../../types/associations";
import { NotFoundError, ForbiddenError } from "../../types/errors";
import { CreateTaskDTO, UpdateTaskDTO } from "./task.types";

const MSG = 'You do not have permission to move this task';

export async function getTask(taskId: string) {
    const task = await Task.findByPk(taskId);
    return task;
}

export async function createTask(taskData: CreateTaskDTO, createdBy: string) {
    return await sequelize.transaction(async (transaction) => {
        const {
            columnId,
            title,
            order,
            description,
            priority,
            dueDate,
            estimatedHours
        } = taskData;
        const task = await Task.create({
            columnId,
            title,
            description,
            priority,
            dueDate,
            estimatedHours,
            order,
            createdBy
        }, { transaction });
        return task;
    });
}

export async function updateTask(id: string, taskData: UpdateTaskDTO, userId: string) {
    return await sequelize.transaction(async (transaction) => {
        const task = await Task.findByPk(id, {
            transaction,
            include: [{
                model: Column,
                as: 'column',
                include: [{
                    model: Board,
                    as: 'board'
                }]
            }]
        }) as TaskWithColumn;
        if (!task) throw new NotFoundError('Task');

        if (task.column.board.ownerId !== userId)
            throw new ForbiddenError(
                'You do not have permission to update this task'
            );

        const {
            title,
            description,
            priority,
            dueDate,
            estimatedHours
        } = taskData;
        const tags = taskData.tags as unknown;

        if (title !== undefined) task.title = title;
        if (description !== undefined) task.description = description;
        if (priority !== undefined) task.priority = priority;
        if (dueDate !== undefined) task.dueDate = dueDate;
        if (estimatedHours !== undefined) task.estimatedHours = estimatedHours;
        if (tags !== undefined) task.tags = tags as JSON;

        return task;
    });
}

export async function moveTask(
    taskId: string,
    columnId: string,
    order: number,
    userId: string
) {
    return await sequelize.transaction(async (transaction) => {
        const task = await Task.findByPk(taskId, { transaction });
        if (!task) throw new NotFoundError('Task');

        const column = await Column.findByPk(columnId, { transaction });
        if (!column) throw new NotFoundError('Column');

        const board = await Board.findByPk(column.boardId, { transaction });
        if (!board) throw new NotFoundError('Board');

        if (board.ownerId !== userId) throw new ForbiddenError(MSG);

        task.columnId = columnId;
        task.order = order;

        await task.save({ transaction });

        return task;
    });
}

export async function deleteTask(id: string, userId: string) {
    return sequelize.transaction(async (transaction) => {
        const task = await Task.findByPk(id, {
            transaction,
            include: [{
                model: Column,
                as: 'column',
                include: [{
                    model: Board,
                    as: 'board'
                }]
            }]
        }) as TaskWithColumn;

        if (!task) throw new NotFoundError('Task');

        if (task.column.board.ownerId !== userId)
            throw new ForbiddenError(MSG);

        await task.destroy({ transaction });
    });
}