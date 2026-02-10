import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router';
import { useBoard } from '../../features/kanban/kanban.queries';
import BoardView from '../../features/kanban/components/BoardView';
import TaskCard from '../../features/kanban/components/TaskCard';
import type { Board, Task, MoveTaskPayload, Column } from '../../features/kanban/kanban.types';
import type { ApiResponse } from '@flowboard/shared';
import {
    DndContext,
    DragOverlay,
    closestCenter,
    type DragEndEvent,
    type DragStartEvent
} from '@dnd-kit/core';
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
    const [activeTask, setActiveTask] = useState<Task | null>(null);
    const [board, setBoard] = useState<Board>(initialData.data!);
    const boardSnapshotRef = useRef<Board | null>(null);
    const undoStack = useRef<Board[]>([]);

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

    const clearActiveTask = () => setActiveTask(null);

    useEffect(() => {
        async function changeBoard() {
            if (data?.data) {
                setBoard(data.data);
            }
        }

        changeBoard();
    }, [data]);

    const undo = () => {
        const prev = undoStack.current.pop();
        if (!prev) return;
        setBoard(prev);
    };

    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                e.preventDefault();
                undo();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    const dragStartHandler = (e: DragStartEvent) => {
        boardSnapshotRef.current = null;
        const data = e.active.data.current;

        if (data?.type === 'TASK') {
            setActiveTask(data as Task);
        }
    };

    const dragEndHandler = ({ active, over }: DragEndEvent) => {
        if (!over || active.id === over.id) return;

        if (active.data.current?.type === 'COLUMN') {
            const activeCol = active.data.current as Column;
            const overCol = over.data.current as Column;

            if (activeCol.id === overCol.id) return;

            undoStack.current.push(structuredClone(board));

            setBoard(prev => {
                const cols = [...prev.columns];
                const from = cols.findIndex(c => c.id === activeCol.id);
                const to = cols.findIndex(c => c.id === overCol.id);

                const [moved] = cols.splice(from, 1);
                cols.splice(to, 0, moved);

                cols.forEach((c, i) => (c.order = i * 1000));

                return { ...prev, columns: cols };
            });

            return;
        }

        const activeTask = active.data.current;
        const overTask = over.data.current;

        const srcColId = activeTask?.columnId as string;
        const dstColId = overTask?.columnId;

        const overIndex = overTask?.sortable.index;

        const isBelow =
            active.rect.current.translated &&
            active.rect.current.translated.top >
            over.rect.top + over.rect.height / 2;

        const targetIndex = isBelow ? overIndex + 1 : overIndex;

        if (!srcColId || !dstColId) return;

        let payload: MoveTaskPayload | null = null;

        setBoard(prev => {
            if (!prev) return prev;

            undoStack.current.push(structuredClone(prev));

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

            if (!moveTask) return prev;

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
                : <DndContext
                    onDragStart={dragStartHandler}
                    onDragCancel={clearActiveTask}
                    onDragEnd={(e) => {
                        dragEndHandler(e);
                        clearActiveTask();
                    }} collisionDetection={closestCenter}>
                    <BoardView board={board} undo={undo} />

                    <DragOverlay>
                        {activeTask
                            ? <TaskCard task={activeTask} isOverlay />
                            : null}
                    </DragOverlay>
                </DndContext>
    );
}

export default BoardPage;