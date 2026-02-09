import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { Column as ColumnType } from "../kanban.types";
import TaskCard from './TaskCard';
import { TaskStatus } from "@flowboard/shared";

const Column = ({ column }: { column: ColumnType }) => {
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

    return (
        <div className="column">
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