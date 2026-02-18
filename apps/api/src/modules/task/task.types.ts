export interface CreateTaskDTO {
    columnId: string;
    title: string;
    order: number;
    description?: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    dueDate?: Date;
    estimatedHours?: number;
    assigneeId?: string;
}

export interface UpdateTaskDTO {
    title?: string;
    description?: string;
    priority?: 'low' | 'medium' | 'high' | 'urgent';
    dueDate?: Date;
    estimatedHours?: number;
    tags?: string[];
}