// import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { ColumnEmptyIcon } from "../../../assets/Icons";
import type { Column as ColumnType } from "../kanban.types";
import TaskCard from './TaskCard';

const Column = ({ column }: { column: ColumnType }) => {
    // const { isOver, setNodeRef } = useDroppable({
    //     id: column.id,
    //     data: { type: 'COLUMN', ...column },
    // });
    // const tasks = (column.tasks || [])
    //     .slice()
    //     .sort((a, b) => a.order - b.order);

    return (
        // <div className="column" ref={setNodeRef} style={{ opacity: isOver ? 0.5 : 1 }}>
        <SortableContext items={column.tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
        <div className="column">
            <h3>{column.name}</h3>
            {column.tasks.length
                ? column.tasks.map(task => (
                    <TaskCard key={task.id} task={task} />
                )) : (
                    <div className="empty-content medium">
                        <ColumnEmptyIcon style={{ width: 32, height: 32 }} />
                        <span>No tasks here yet</span>
                    </div>
                )}
        </div>
        </SortableContext>
    );
};

export default Column;