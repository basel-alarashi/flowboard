import { sequelize } from "../../config/database";
import { Board } from "../../models/board.model";
import { Column } from "../../models/column.model";


export async function createBoard(name:string, ownerId: string) {
    return sequelize.transaction(async (transaction) => {
        const board = await Board.create({ name, ownerId }, { transaction });
        const defaultColumns = [
            { name: 'Todo', order: 1 },
            { name: 'In Progress', order: 2 },
            { name: 'Done', order: 3 },
        ];

        await Column.bulkCreate(
            defaultColumns.map(col => ({ ...col, boardId: board.id })),
            { transaction }
        );

        return board;
    });
}