import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { useBoard } from '../../features/kanban/kanban.queries';
import BoardView from '../../features/kanban/components/BoardView';
import type { Board, Task } from '../../features/kanban/kanban.types';
import type { ApiResponse } from '@flowboard/shared';
import { DndContext, type DragEndEvent } from '@dnd-kit/core';
import Loader from '../../components/ui/Loader';
import { ErrorIcon } from '../../assets/Icons';
import { computeOrder } from '../../utils/computeOrder';

const initialData: ApiResponse<Board> = {
    data: { id: '', name: '', columns: [] },
    success: false
};

function BoardPage() {
    const { boardId } = useParams();
    const { data, error, isLoading } = useBoard(boardId!) as {
        data: ApiResponse<Board>,
        error: Error | null,
        isLoading: boolean
    };
    const [board, setBoard] = useState<Board>(initialData.data!);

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

        if (!over) return;
        if (active.id === over.id) return;

        const srcColId = active.data.current?.columnId;
        const dstColId = over.data.current?.columnId;
        const targetIndex = over.data.current?.sortable?.index;

        if (!srcColId || !dstColId || targetIndex == null) return;

        setBoard(prev => {
            if (!prev) return prev;

            let movedTask: Task | null = null;

            const columnsAfterRemoval = prev.columns.map(col => {
                if (col.id !== srcColId) return col;

                const remainingTasks = col.tasks.filter(task => {
                    if (task.id === active.id) {
                        movedTask = task;
                        return false;
                    }
                    return true;
                });

                return { ...col, tasks: remainingTasks };
            });

            if (!movedTask) return prev;

            const finalColumns = columnsAfterRemoval.map(col => {
                if (col.id !== dstColId) return col;

                const tasks = [...col.tasks];
                const prevOrder = tasks[targetIndex - 1]?.order;
                const nextOrder = tasks[targetIndex]?.order;

                const newTask: Task = {
                    ...movedTask!,
                    columnId: dstColId,
                    order: computeOrder(prevOrder, nextOrder),
                };

                tasks.splice(targetIndex, 0, newTask);

                return { ...col, tasks };
            });

            return { ...prev, columns: finalColumns };
        });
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