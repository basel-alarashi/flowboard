import { api } from '../../services/http';

export const fetchBoards = () => api.get('/boards');

export const fetchBoard = (boardId: string) => api.get(`/boards/${boardId}`);

export const createBoard = (name: string) => api.post('/boards', { name });
