import { DataTypes, Optional } from 'sequelize';
import { Model } from 'sequelize';
import { sequelize } from '../config/database';
import { Board } from './board.model';

interface ColumnAttributes {
  id: string;
  name: string;
  order: number;
  boardId: string;
}

interface ColumnCreationAttributes
  extends Optional<ColumnAttributes, 'id'> {}

export class Column
  extends Model<ColumnAttributes, ColumnCreationAttributes>
  implements ColumnAttributes
{
  public id!: string;
  public name!: string;
  public order!: number;
  public boardId!: string;
}

Column.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    boardId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'columns',
  }
);

// Associations
Column.belongsTo(Board, {
  as: 'board',
  foreignKey: 'boardId',
  onDelete: 'CASCADE',
});
Board.hasMany(Column, {
  foreignKey: 'boardId',
  as: 'columns'
});
