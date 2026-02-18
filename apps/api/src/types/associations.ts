import { Board } from "../models/board.model";
import { Column } from "../models/column.model";
import { Task } from "../models/task.model";

export interface ColumnWithBoard extends Column {
    board: Board;
}

export interface TaskWithColumn extends Task {
    column: ColumnWithBoard;
}