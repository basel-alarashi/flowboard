import { TaskStatus } from '@flowboard/shared';

export interface Task {
    id: string;
    title: string;
    description?: string;
    status: TaskStatus;
    columnId: string;
    order: number;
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
