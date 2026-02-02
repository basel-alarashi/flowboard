import type { Board } from '../kanban.types';
import Column from './Column';

const BoardView = ({ board }: { board: Board }) => {
    return (
        <div className="board">
            {board.columns?.length
                ? board.columns.map(col => (
                    <Column key={col.id} column={col} />
                )) : (
                    <div className="board-empty">Board is empty</div>
                )}
        </div>
    );
};

export default BoardView;