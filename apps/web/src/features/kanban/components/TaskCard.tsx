import type { Task } from "../kanban.types";


const TaskCard = ({ task }: { task: Task }) => {
    return (
        <div className="task-card">
            <h4>{task.title}</h4>
            <p>{task.description}</p>
        </div>
    );
};

export default TaskCard;