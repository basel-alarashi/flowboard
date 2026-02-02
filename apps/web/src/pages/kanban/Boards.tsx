import type { ApiResponse } from "@flowboard/shared";
import { useBoards } from "../../features/kanban/kanban.queries";
import type { Board } from "../../features/kanban/kanban.types";
import { useNavigate } from "react-router";


const Boards = () => {
    const { data , isLoading } = useBoards() as { data: ApiResponse<Board[]>, isLoading: boolean };
    const navigate = useNavigate();

    return (
        isLoading
        ? <div>Loading...</div>
        : <div>
            {(data.data ?? []).map(board => <div style={{
                backgroundColor: 'var(--link-hover)',
                color: 'var(--secondary-blue-a)',
                padding: 'var(--padding-1)',
                cursor: 'pointer'
            }} key={board.id} onClick={() => navigate(`/boards/${board.id}`)}>{board.id} )- {board.name}</div>)}
        </div>
    );
};

export default Boards;