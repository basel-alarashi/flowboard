import { ColumnEmptyIcon } from "../../../assets/Icons";
import type { Column as ColumnType } from "../kanban.types";
import TaskCard from './TaskCard';

const Column = ({ column }: { column: ColumnType }) => {
    const tasks = (column.tasks || [])
        .slice()
        .sort((a, b) => a.order - b.order);

    return (
        <div className="column">
            <h3>{column.name}</h3>
            {tasks.length
                ? tasks.map(task => (
                    <TaskCard key={task.id} task={task} />
                )) : (
                    <div className="empty-content medium">
                        <ColumnEmptyIcon style={{ width: 32, height: 32 }} />
                        <span>No tasks here yet</span>
                    </div>
                )}
        </div>
    );
};

export default Column;