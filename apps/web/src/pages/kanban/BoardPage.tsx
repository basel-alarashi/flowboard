import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams } from 'react-router';
import { useBoard } from '../../features/kanban/kanban.queries';
import BoardView from '../../features/kanban/components/BoardView';
import TaskCard from '../../features/kanban/components/TaskCard';
import type { Board, Task, MoveTaskPayload } from '../../features/kanban/kanban.types';
import type { ApiResponse } from '@flowboard/shared';
import {
    DndContext,
    DragOverlay,
    closestCenter,
    type DragEndEvent,
    type DragStartEvent
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import Loader from '../../components/ui/Loader';
import { ErrorIcon } from '../../assets/Icons';
import { computeOrder } from '../../utils/computeOrder';
import { useMoveTask, useReorderColumns } from '../../features/kanban/kanban.queries';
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
    const redoStack = useRef<Board[]>([]);
    const isUndoRedoRef = useRef(false);

    const onError = (item: string = 'task') => {
        console.log('[ERROR]:');
        if (boardSnapshotRef.current) {
            setBoard(boardSnapshotRef.current);
            boardSnapshotRef.current = null;
        }
        alert?.error(`Error at moving ${item}! Try again.`);
    };

    const onSuccess = (item: string = 'Task') => {
        console.log('[SUCCESS]');
        boardSnapshotRef.current = null;
        alert?.success(`${item} moved successfully!`);
    };

    const moveTask = useMoveTask(() => onError('task'), () => onSuccess('Task'));
    const reorderColumns = useReorderColumns(() => onError('column'), () => onSuccess('Column'));

    const pushUndo = (state: Board) => {
        undoStack.current.push(structuredClone(state));
        redoStack.current = []; // clear redo on new action
    };

    const clearActiveTask = () => setActiveTask(null);

    useEffect(() => {
        async function changeBoard() {
            if (data?.data) {
                setBoard(data.data);
            }
        }

        changeBoard();
    }, [data]);

    useEffect(() => {
        isUndoRedoRef.current = false;
    }, [board]);

    const undo = useCallback(() => {
        const prev = undoStack.current.pop();
        if (!prev) return;

        redoStack.current.push(structuredClone(board));
        isUndoRedoRef.current = true;
        setBoard(prev);
    }, [board]);

    const redo = useCallback(() => {
        const next = redoStack.current.pop();
        if (!next) return;

        undoStack.current.push(structuredClone(board));
        isUndoRedoRef.current = true;
        setBoard(next);
    }, [board]);


    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
                e.preventDefault();
                undo();
            }

            if ((e.metaKey || e.ctrlKey) && (e.key === 'y')) {
                e.preventDefault();
                redo();
            }
        };

        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [undo, redo]);

    const dragStartHandler = (e: DragStartEvent) => {
        boardSnapshotRef.current = null;
        const data = e.active.data.current;

        if (data?.type === 'COLUMN') {
            pushUndo(board);
        }

        if (data?.type === 'TASK') {
            setActiveTask(data as Task);
        }
    };

    const dragEndHandler = ({ active, over }: DragEndEvent) => {
        if (!over || active.id === over.id) return;

        const activeId = active.id.toString().split('-')[1];
        const overId = over.id.toString().split('-')[1];

        if (
            active.data.current?.type === 'COLUMN' &&
            over.data.current?.type === 'COLUMN'
        ) {

            if (activeId === overId) return;

            setBoard(prev => {
                const columns = [...prev.columns];
                const from = columns.findIndex(c => c.id === activeId);
                const to = columns.findIndex(c => c.id === overId);

                const reordered = arrayMove(columns, from, to).map((c, i) => ({
                    ...c,
                    order: i,
                }));

                if (!isUndoRedoRef.current) {
                    reorderColumns.mutate({
                        boardId: boardId!,
                        columns: reordered.map(c => ({
                            id: c.id,
                            order: c.order,
                        })),
                    });
                }

                return { ...prev, columns: reordered };
            });

            return;
        }

        const activeTask = active.data.current;
        const overTask = over.data.current;

        const srcColId = activeTask?.columnId;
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
                    if (task.id === activeId) {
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
                    taskId: activeId,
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
                    <BoardView
                        board={board}
                        undo={undo}
                        redo={redo} />

                    <DragOverlay>
                        {activeTask
                            ? <TaskCard task={activeTask} isOverlay />
                            : null}
                    </DragOverlay>
                </DndContext>
    );
}

export default BoardPage;