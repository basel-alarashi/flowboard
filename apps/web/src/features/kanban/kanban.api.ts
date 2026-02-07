import { api } from '../../services/http';

export const fetchBoards = () => api.get('/boards');

export const fetchBoard = (boardId: string) => api.get(`/boards/${boardId}`);

export const createBoard = (name: string) => api.post('/boards', { name });

export const moveTask = (
    taskId: string,
    columnId: string,
    order: number
) => api.patch(`/tasks/${taskId}/move`, { columnId, order });
