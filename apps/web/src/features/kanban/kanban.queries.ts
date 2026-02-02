import { useQuery } from '@tanstack/react-query';
import { fetchBoards, fetchBoard } from './kanban.api';

export function useBoards() {
    return useQuery({
        queryKey: ['boards'],
        queryFn: () => fetchBoards(),
    });
}

export function useBoard(boardId: string) {
  return useQuery({
    queryKey: ['board', boardId],
    queryFn: () => fetchBoard(boardId),
  });
}
