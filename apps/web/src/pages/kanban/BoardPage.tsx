import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router';
import { useBoard } from '../../features/kanban/kanban.queries';
import BoardView from '../../features/kanban/components/BoardView';
import type { Board, Task, MoveTaskPayload } from '../../features/kanban/kanban.types';
import type { ApiResponse } from '@flowboard/shared';
import { DndContext, type DragEndEvent } from '@dnd-kit/core';
import Loader from '../../components/ui/Loader';
import { ErrorIcon } from '../../assets/Icons';
import { computeOrder } from '../../utils/computeOrder';
import { useMoveTask } from '../../features/kanban/kanban.queries';
import { useAlert } from '../../contexts/alert.context';

const initialData: ApiResponse<Board> = {
    data: { id: '', name: '', columns: [] },
    success: false
};

function BoardPage() {
    const alert = useAlert();
    const { boardId } = useParams();
    const { data, error, isLoading } = useBoard(boardId!) as {
        data: ApiResponse<Board>,
        error: Error | null,
        isLoading: boolean
    };
    const [board, setBoard] = useState<Board>(initialData.data!);
    const boardSnapshotRef = useRef<Board | null>(null);

    const onError = () => {
        console.log('[ERROR]:');
        if (boardSnapshotRef.current) {
            setBoard(boardSnapshotRef.current);
            boardSnapshotRef.current = null;
        }
        alert?.error("Error at moving task! Try again.");
    };

    const onSuccess = () => {
        console.log('[SUCCESS]');
        boardSnapshotRef.current = null;
        alert?.success("Task moved successfully!");
    };

    const moveTask = useMoveTask(onError, onSuccess);

    useEffect(() => {
        async function changeBoard() {
            if (data?.data) {
                setBoard(data.data);
            }
        }

        changeBoard();
    }, [data]);

    const dragEndHandler = (e: DragEndEvent) => {
        const { active, over } = e;

        if (!over || active.id === over.id) return;

        const srcColId = active.data.current?.columnId as string;
        const dstColId = over.data.current?.columnId as string;
        const targetIndex = over.data.current?.sortable?.index;

        if (!srcColId || !dstColId || targetIndex == null) return;

        let payload: MoveTaskPayload | null = null;

        setBoard(prev => {
            if (!prev) return prev;

            if (!boardSnapshotRef.current) {
                boardSnapshotRef.current = prev;
            }

            let movedTask: Task | null = null;

            const columnsWithoutTask = prev.columns.map(col => {
                if (col.id !== srcColId) return col;

                const tasks = col.tasks.filter(task => {
                    if (task.id === active.id) {
                        movedTask = task;
                        return false;
                    }
                    return true;
                });

                return { ...col, tasks };
            });

            const columnsWithTaskInserted = columnsWithoutTask.map(col => {
                if (col.id !== dstColId) return col;

                const tasks = [...col.tasks];

                const prevOrder = tasks[targetIndex - 1]?.order;
                const nextOrder = tasks[targetIndex]?.order;
                const newOrder = computeOrder(prevOrder, nextOrder);

                tasks.splice(
                    targetIndex,
                    0,
                    { ...movedTask!, columnId: dstColId, order: newOrder }
                );

                payload = {
                    boardId: boardId!,
                    taskId: active.id.toString(),
                    columnId: dstColId,
                    order: newOrder,
                };

                return { ...col, tasks };
            });

            return { ...prev, columns: columnsWithTaskInserted };
        });

        if (payload) {
            moveTask.mutate(payload);
        }
    };


    return (
        isLoading
            ? <div className="empty-content">
                <Loader color="var(--body-fg)" size={40} />
                Loading...
            </div>
            : error
                ? <div className="empty-content">
                    <ErrorIcon />
                    {error.message}
                </div>
                : <DndContext onDragEnd={dragEndHandler}>
                    <BoardView board={board} />
                </DndContext>
    );
}

export default BoardPage;