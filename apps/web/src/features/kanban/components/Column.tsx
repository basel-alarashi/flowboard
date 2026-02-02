import type { Column as ColumnType } from "../kanban.types";
import TaskCard from './TaskCard';

const Column = ({ column }: { column: ColumnType }) => {
    return (
        <div className="column">
            {column.tasks?.length
                ? column.tasks.map(task => (
                    <TaskCard key={task.id} task={task} />
                )) : (
                    <div className="no-tasks">No tasks</div>
                )}
        </div>
    );
};

export default Column;