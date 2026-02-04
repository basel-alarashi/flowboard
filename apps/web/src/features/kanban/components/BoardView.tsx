import { BoardEmptyIcon } from '../../../assets/Icons';
import type { Board } from '../kanban.types';
import Column from './Column';
import { Fragment } from 'react/jsx-runtime';

const BoardView = ({ board }: { board: Board }) => {
    const columns = (board.columns || [])
        .slice()
        .sort((a, b) => a.order - b.order);

    return (
        <Fragment>
            <h2>Board {board.name}</h2>
            <div className={"board" + (columns.length ? '' : ' empty')}
                style={{ gridTemplateColumns: `repeat(${columns.length}, 1fr)` }}>
                {columns.length
                    ? columns.map(col => (
                        <Column key={col.id} column={col} />
                    )) : (
                        <div className="empty-content">
                            <BoardEmptyIcon />
                            <span>No columns here yet</span>
                        </div>
                    )}
            </div>
        </Fragment>
    );
};

export default BoardView;