'use strict';

module.exports = {
  async up(queryInterface: any, Sequelize: any) {
    const tableDescription = await queryInterface.describeTable('tasks');

    if (!tableDescription.priority) {
      await queryInterface.addColumn('tasks', 'priority', {
        type: Sequelize.ENUM('low', 'medium', 'high', 'urgent'),
        allowNull: false,
        defaultValue: 'medium',
        comment: 'Task priority level'
      });

      await queryInterface.addIndex('tasks', ['priority'], {
        name: 'idx_tasks_priority'
      });
    }

    if (!tableDescription.dueDate) {
      await queryInterface.addColumn('tasks', 'dueDate', {
        type: Sequelize.DATE,
        allowNull: true,
        comment: 'Task due date'
      });

      await queryInterface.addIndex('tasks', ['due_date'], {
        name: 'idx_tasks_due_date'
      });
    }

    if (!tableDescription.estimatedHours) {
      await queryInterface.addColumn('tasks', 'estimatedHours', {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'Estimated hours to complete'
      });
    }

    if (!tableDescription.tags) {
      await queryInterface.addColumn('tasks', 'tags', {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: '[]',
        comment: 'Array of tag strings'
      });
    }

    if (!tableDescription.assigneeId) {
      await queryInterface.addColumn('tasks', 'assigneeId', {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL'
        },
        comment: 'User assigned to this task'
      });

      await queryInterface.addIndex('tasks', ['assigneeId'], {
        name: 'idx_tasks_assignee'
      });
    }

    if (!tableDescription.createdBy) {
      await queryInterface.addColumn('tasks', 'createdBy', {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
          onUpdate: 'CASCADE',
          onDelete: 'RESTRICT'
        },
        comment: 'User who created the task'
      });

      await queryInterface.addIndex('tasks', ['createdBy'], {
        name: 'idx_tasks_created_by'
      });
    }
  },

  async down(queryInterface: any, Sequelize: any) {
    // Rollback: Remove everything we added

    // Remove indexes first
    await queryInterface.removeIndex('tasks', 'idx_tasks_priority');
    await queryInterface.removeIndex('tasks', 'idx_tasks_due_date');
    await queryInterface.removeIndex('tasks', 'idx_tasks_assignee');
    await queryInterface.removeIndex('tasks', 'idx_tasks_created_by');
    await queryInterface.removeIndex('tasks', 'idx_tasks_column_position');

    // Remove columns
    await queryInterface.removeColumn('tasks', 'priority');
    await queryInterface.removeColumn('tasks', 'dueDate');
    await queryInterface.removeColumn('tasks', 'estimatedHours');
    await queryInterface.removeColumn('tasks', 'tags');
    await queryInterface.removeColumn('tasks', 'assigneeId');
    await queryInterface.removeColumn('tasks', 'createdBy');
  }
};