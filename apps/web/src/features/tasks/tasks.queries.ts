import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getById, update, remove } from './tasks.api';
import type { UpdateTaskDTO } from './tasks.types';
import { useCallback } from 'react';

export function useTask(taskId: string | null) {
    return useQuery({
        queryKey: ['task', taskId],
        queryFn: () => getById(taskId!),
        enabled: !!taskId, // Only fetch if taskId exists
    });
}

export function useUpdateTask() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ taskId, data }: { taskId: string; data: UpdateTaskDTO }) =>
            update(taskId, data),

        // Optimistic update
        onMutate: async ({ taskId, data }) => {
            await queryClient.cancelQueries({ queryKey: ['task', taskId] });

            const previousTask = queryClient.getQueryData(['task', taskId]);

            queryClient.setQueryData(['task', taskId], (old: any) => ({
                ...old,
                ...data,
            }));

            return { previousTask };
        },

        // Rollback on error
        onError: (err, { taskId }, context) => {
            console.log(err);
            queryClient.setQueryData(['task', taskId], context?.previousTask);
        },

        // Refetch on success
        onSettled: (data, error, { taskId }) => {
            console.log('[DATA]: ', data);
            console.log('[ERROR]: ', error);
            queryClient.invalidateQueries({ queryKey: ['task', taskId] });
            queryClient.invalidateQueries({ queryKey: ['board'] }); // Refresh board view
        },
    });
}

export function useDeleteTask() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (taskId: string) => remove(taskId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['board'] });
        },
    });
}

// Debounced auto-save hook
export function useAutoSave(taskId: string, delay = 500) {
    const { mutate } = useUpdateTask();

    const autoSave = useCallback(
        (data: UpdateTaskDTO) => {
            const timeoutId = setTimeout(() => {
                mutate({ taskId, data });
            }, delay);

            return () => clearTimeout(timeoutId);
        },
        [taskId, mutate, delay]
    );

    return autoSave;
}