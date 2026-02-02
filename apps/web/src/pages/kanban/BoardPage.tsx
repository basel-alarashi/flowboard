import { useParams } from 'react-router';
import { useBoard } from '../../features/kanban/kanban.queries';
import BoardView from '../../features/kanban/components/BoardView';
import type { Board } from '../../features/kanban/kanban.types';
import type { ApiResponse } from '@flowboard/shared';

function BoardPage() {
    const { boardId } = useParams();
    const { data, isLoading } = useBoard(boardId!) as { data: ApiResponse<Board>, isLoading: boolean };

    if (isLoading) return <div>Loading...</div>;

    return <BoardView board={data.data!} />;
}

export default BoardPage;