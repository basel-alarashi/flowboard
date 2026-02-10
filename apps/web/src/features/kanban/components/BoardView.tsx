import { BoardEmptyIcon, UndoIcon } from '../../../assets/Icons';
import type { Board } from '../kanban.types';
import Column from './Column';
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';

const BoardView = ({ board, undo }: { board: Board, undo: () => void }) => {
    const columns = (board.columns || [])
        .slice()
        .sort((a, b) => a.order - b.order);

    return (
        <div className='board-wrapper'>
            <div className='board-header'>
                <h2>Board {board.name}</h2>
                <button title='Click or press CTRL + Z' onClick={undo}>
                    <UndoIcon style={{ width: 24, height: 24 }} />
                    <span>Undo</span>
                </button>
            </div>
            <div className={"board" + (columns.length ? '' : ' empty')}
                style={{ gridTemplateColumns: `repeat(${columns.length}, 1fr)` }}>
                <SortableContext
                    items={columns.map(c => c.id)}
                    strategy={horizontalListSortingStrategy}
                >
                    {columns.length
                        ? columns.map(col => (
                            <Column key={col.id} column={col} />
                        )) : (
                            <div className="empty-content">
                                <BoardEmptyIcon />
                                <span>No columns here yet</span>
                            </div>
                        )}
                </SortableContext>
            </div>
        </div>
    );
};

export default BoardView;