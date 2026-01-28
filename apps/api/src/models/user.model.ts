import { DataTypes, Optional } from 'sequelize';
import {Model} from 'sequelize';
import { sequelize } from '../config/database';
import { UserRole } from '@flowboard/shared';

interface UserAttributes {
    id: string;
    email: string;
    name: string;
    passwordHash: string;
    role: UserRole;
    createdAt?: Date;
    updatedAt?: Date;
}

interface UserCreationAttributes
    extends Optional<UserAttributes, 'id' | 'role'> { }

export class User
    extends Model<UserAttributes, UserCreationAttributes>
    implements UserAttributes {
    public id!: string;
    public email!: string;
    public name!: string;
    public passwordHash!: string;
    public role!: UserRole;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

User.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        passwordHash: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        role: {
            type: DataTypes.ENUM(...Object.values(UserRole)),
            defaultValue: UserRole.MEMBER,
        },
    },
    {
        sequelize,
        tableName: 'users',
    }
);
