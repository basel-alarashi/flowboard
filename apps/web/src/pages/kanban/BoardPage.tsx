import { useParams } from 'react-router';
import { useBoard } from '../../features/kanban/kanban.queries';
import BoardView from '../../features/kanban/components/BoardView';
import type { Board } from '../../features/kanban/kanban.types';
import type { ApiResponse } from '@flowboard/shared';

const initialData: ApiResponse<Board> = {
    data: { id: '', name: '', columns: [] },
    success: false
};

function BoardPage() {
    const { boardId } = useParams();
    const { data, error, isLoading } = useBoard(boardId!) as {
        data: ApiResponse<Board>,
        error: Error | null,
        isLoading: boolean
    };

    if (isLoading) return <div>Loading...</div>;

    if (error) {
        console.log(error);
    }

    return <BoardView board={(data ?? initialData).data!} />;
}

export default BoardPage;