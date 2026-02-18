import { User } from "./user.model";
import { Board } from "./board.model";
import { Column } from "./column.model";
import { Task } from "./task.model";

export function defineAssociations(): void {
    // ========================================
    // USER <-> BOARD
    // ========================================
    User.hasMany(Board, {
        foreignKey: 'ownerId',
        as: 'boards',
        onDelete: 'CASCADE', // Delete boards when user is deleted
    });

    Board.belongsTo(User, {
        foreignKey: 'ownerId',
        as: 'owner',
    });

    // ========================================
    // BOARD <-> COLUMN
    // ========================================
    Board.hasMany(Column, {
        foreignKey: 'boardId',
        as: 'columns',
        onDelete: 'CASCADE', // Delete columns when board is deleted
    });

    Column.belongsTo(Board, {
        foreignKey: 'boardId',
        as: 'board',
    });

    // ========================================
    // COLUMN <-> TASK
    // ========================================
    Column.hasMany(Task, {
        foreignKey: 'columnId',
        as: 'tasks',
        onDelete: 'CASCADE', // Delete tasks when column is deleted
    });

    Task.belongsTo(Column, {
        foreignKey: 'columnId',
        as: 'column',
    });

    // ========================================
    // USER <-> TASK (Assignee)
    // ========================================
    User.hasMany(Task, {
        foreignKey: 'assigneeId',
        as: 'assignedTasks',
        onDelete: 'SET NULL', // Unassign tasks when user is deleted
    });

    Task.belongsTo(User, {
        foreignKey: 'assigneeId',
        as: 'assignee',
    });

    // ========================================
    // USER <-> TASK (Creator)
    // ========================================
    User.hasMany(Task, {
        foreignKey: 'createdBy',
        as: 'createdTasks',
        onDelete: 'RESTRICT', // Prevent deleting user who created tasks
    });

    Task.belongsTo(User, {
        foreignKey: 'createdBy',
        as: 'creator',
    });


    // TASK <-> COMMENT
    //   Task.hasMany(Comment, {
    //     foreignKey: 'taskId',
    //     as: 'comments',
    //     onDelete: 'CASCADE',
    //   });

    //   Comment.belongsTo(Task, {
    //     foreignKey: 'taskId',
    //     as: 'task',
    //   });

    //   Comment.belongsTo(User, {
    //     foreignKey: 'userId',
    //     as: 'author',
    //   });

    // TASK <-> ATTACHMENT
    //   Task.hasMany(Attachment, {
    //     foreignKey: 'taskId',
    //     as: 'attachments',
    //     onDelete: 'CASCADE',
    //   });

    //   Attachment.belongsTo(Task, {
    //     foreignKey: 'taskId',
    //     as: 'task',
    //   });

    //   Attachment.belongsTo(User, {
    //     foreignKey: 'uploadedBy',
    //     as: 'uploader',
    //   });

    console.log('✅ Model associations defined');
}