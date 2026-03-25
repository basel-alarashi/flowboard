import { api } from '../../services/http';
import type { CreateTaskDTO, UpdateTaskDTO } from './tasks.types';

// Get single task with full details
export const getById = (taskId: string) => api.get(`/tasks/${taskId}`);

// Create task
export const create = (dto: CreateTaskDTO) => api.post('/tasks', dto);

// Update task
export const update = (taskId: string, dto: UpdateTaskDTO) => api.patch(`/tasks/${taskId}`, dto);

// Delete task
export const remove = (taskId: string) => api.delete(`/tasks/${taskId}`);
