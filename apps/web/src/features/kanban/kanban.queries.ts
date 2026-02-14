import { useQuery, useQueryClient, useMutation, type QueryFilters } from '@tanstack/react-query';
import { fetchBoards, fetchBoard, moveTask, reorderColumns } from './kanban.api';
import type { MoveTaskPayload, ReorderColumnsPayload, Board, Task } from './kanban.types';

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

export function useMoveTask(errorHandler?: () => void, successHandler?: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, columnId, order }: MoveTaskPayload) =>
      moveTask(taskId, columnId, order),

    onMutate: async (payload) => {
      const filters: QueryFilters<string[]> = { queryKey: ['board', payload.boardId] };
      await queryClient.cancelQueries<string[]>(filters);

      const previousBoard = queryClient.getQueryData(['board', payload.boardId]);

      return { previousBoard };
    },

    onError: (err, payload, ctx) => {
      console.log('[ERROR]: ', err);
      if (ctx?.previousBoard) {
        queryClient.setQueryData(
          ['board', payload.boardId],
          ctx.previousBoard
        );
      }
      errorHandler?.();
    },

    onSuccess: (updatedTask, payload) => {
      const newTask = updatedTask as Task;
      queryClient.setQueryData(
        ['board', payload.boardId],
        (old: Board | undefined) => {
          if (!old || !old.columns) return old;

          return {
            ...old,
            columns: old.columns.map(col => ({
              ...col,
              tasks: col.tasks.map(task =>
                task.id === newTask.id
                  ? { ...task, order: newTask.order }
                  : task
              ),
            })),
          };
        }
      );
      successHandler?.();
    }
  });
}

export const useReorderColumns = (
  onError?: () => void,
  onSuccess?: () => void
) => {
  return useMutation({
    mutationFn: (payload: ReorderColumnsPayload) =>
      reorderColumns(payload),
    onError,
    onSuccess,
  });
};
