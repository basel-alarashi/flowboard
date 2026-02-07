import type { Task } from "../kanban.types";
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const dndOptions = (task: Task) => ({
    id: task.id,
    data: { type: 'TASK', ...task },
});

const TaskCard = ({ task }: { task: Task }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        isOver,
        transform,
        transition
    } = useSortable(dndOptions(task));

    return (
        <div className="task-card"
            style={{
                transform: CSS.Translate.toString(transform),
                transition,
                opacity: isOver ? .7 : 1
            }} ref={setNodeRef}
            {...attributes}
            {...listeners}>
            <h4>{task.title}</h4>
            <p>{task.description}</p>
        </div>
    );
};

export default TaskCard;