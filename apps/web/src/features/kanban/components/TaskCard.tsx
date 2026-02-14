import type { Task } from "../kanban.types";
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ColumnEmptyIcon } from "../../../assets/Icons";

const dndOptions = (task: Task) => ({
    id: `task-${task.id}`,
    data: { type: 'TASK', ...task },
});

const TaskCard = ({ task, isOverlay = false, isPlaceholder = false }: { task: Task, isOverlay?: boolean, isPlaceholder?: boolean }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        isOver,
        isDragging,
        transform,
        transition
    } = useSortable(dndOptions(task));
    const scale = isDragging ? 1.02 : 1;
    const style = {
        opacity: isOver ? .5 : 1,
        transform: `${transform ? CSS.Translate.toString(transform) : ''} scale(${scale})`,
        transition,
    };

    return (
        isOverlay
            ? <div className="task-card overlay">
                <h4>{task.title}</h4>
                <p>{task.description}</p>
            </div>
            : isPlaceholder
                ? <div className="empty-content"
                    style={style}
                    ref={setNodeRef}
                    {...attributes}
                    {...listeners}>
                    <ColumnEmptyIcon style={{ width: 32, height: 32 }} />
                    <span>Drop Here</span>
                </div>
                : <div className={`task-card${isDragging ? ' dragging' : ''}`}
                    style={style}
                    ref={setNodeRef}
                    {...attributes}
                    {...listeners}>
                    <h4>{task.title}</h4>
                    <p>{task.description}</p>
                </div>
    );
};

export default TaskCard;