import { TaskStatus } from '@flowboard/shared';

export interface Task {
    id: string;
    title: string;
    description?: string;
    status: TaskStatus;
    columnId: string;
    order: number;
    isPlaceholder?: boolean;
};

export interface Column {
    id: string;
    name: string;
    order: number;
    tasks: Task[];
};

export interface Board {
    id: string;
    name: string;
    columns: Column[];
};

export type MoveTaskPayload = {
    boardId: string;
    taskId: string;
    columnId: string;
    order: number;
};

export type UndoAction =
    | {
        type: 'MOVE_TASK';
        before: Board;
        after: Board
    } | {
        type: 'MOVE_COLUMN';
        before: Board;
        after: Board
    };

export type ReorderColumnsPayload = {
    boardId: string;
    columns: {
        id: string;
        order: number;
    }[];
};
