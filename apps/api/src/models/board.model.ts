import { DataTypes, Optional } from 'sequelize';
import { Model } from 'sequelize';
import { sequelize } from '../config/database';
import { User } from './user.model';

interface BoardAttributes {
  id: string;
  name: string;
  ownerId: string;
}

interface BoardCreationAttributes
  extends Optional<BoardAttributes, 'id'> {}

export class Board
  extends Model<BoardAttributes, BoardCreationAttributes>
  implements BoardAttributes
{
  public id!: string;
  public name!: string;
  public ownerId!: string;
}

Board.init(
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
    ownerId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'boards',
  }
);

// Associations
Board.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });
User.hasMany(Board, { foreignKey: 'ownerId', as: 'boards' });
