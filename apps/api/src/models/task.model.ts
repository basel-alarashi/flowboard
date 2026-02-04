import { DataTypes, Optional } from 'sequelize';
import { Model } from 'sequelize';
import { sequelize } from '../config/database';
import { Column } from './column.model';

interface TaskAttributes {
  id: string;
  title: string;
  description?: string;
  order: number;
  columnId: string;
}

interface TaskCreationAttributes
  extends Optional<TaskAttributes, 'id' | 'description'> {}

export class Task
  extends Model<TaskAttributes, TaskCreationAttributes>
  implements TaskAttributes
{
  public id!: string;
  public title!: string;
  public description?: string;
  public order!: number;
  public columnId!: string;
}

Task.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    columnId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'tasks',
  }
);

// Associations
Task.belongsTo(Column, {
  foreignKey: 'columnId',
  as: 'column',
  onDelete: 'CASCADE',
});
Column.hasMany(Task, {
  foreignKey: 'columnId',
  as: 'tasks',
});
