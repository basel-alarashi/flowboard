import type { Task } from "../kanban.types";


const TaskCard = ({ task }: { task: Task }) => {
    return (
        <div className="task-crad">
            <h3>{task.title}</h3>
            <p>{task.description}</p>
        </div>
    );
};

export default TaskCard;