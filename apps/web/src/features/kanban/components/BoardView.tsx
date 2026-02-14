import { BoardEmptyIcon, UndoIcon, RedoIcon } from '../../../assets/Icons';
import type { Board } from '../kanban.types';
import Column from './Column';
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';

const BoardView = ({ board, undo, redo }: { board: Board, undo: () => void, redo: () => void }) => {
    const columns = (board.columns || [])
        .slice()
        .sort((a, b) => a.order - b.order);

    return (
        <div className='board-wrapper'>
            <div className='board-header'>
                <h2>Board {board.name}</h2>
                <div className='board-controls'>
                    <button title='Click or press CTRL + Z' onClick={undo}>
                        <UndoIcon style={{ width: 24, height: 24 }} />
                        <span>Undo</span>
                    </button>
                    <button title='Click or press CTRL + SHIFT + Z' onClick={redo}>
                        <RedoIcon style={{ width: 24, height: 24 }} />
                        <span>Redo</span>
                    </button>
                </div>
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