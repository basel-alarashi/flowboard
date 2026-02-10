import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { Column as ColumnType } from "../kanban.types";
import TaskCard from './TaskCard';
import { TaskStatus } from "@flowboard/shared";
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';


const Column = ({ column }: { column: ColumnType }) => {
    const {
        setNodeRef,
        attributes,
        listeners,
        isDragging,
        isOver,
        transform,
        transition,
    } = useSortable({
        id: column.id,
        data: { type: 'COLUMN', ...column },
    });
    const tasks = (column.tasks.length
        ? column.tasks
        : [{
            id: `placeholder-${column.id}`,
            title: '',
            description: '',
            columnId: column.id,
            order: 0,
            status: TaskStatus.IN_PROGRESS,
            isPlaceholder: true,
        }]).slice().sort((a, b) => a.order - b.order);
    const scale = isDragging ? 1.02 : 1;
    const style = {
        opacity: isOver ? .5 : 1,
        transform: `${transform ? CSS.Translate.toString(transform) : ''} scale(${scale})`,
        transition
    };

    return (
        <div className={`column${isDragging ? ' dragging' : ''}`}
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}>
            <h3>{column.name}</h3>
            <SortableContext id={column.id} items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                {tasks.map(task => (
                    <TaskCard key={task.id} task={task} isPlaceholder={task.isPlaceholder} />
                ))}
            </SortableContext>
        </div>
    );
};

export default Column;