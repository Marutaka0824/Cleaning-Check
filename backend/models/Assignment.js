const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');
const Task = require('./Task');

const Assignment = sequelize.define('Assignment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    comment: '当番の日付'
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  taskId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Task,
      key: 'id'
    }
  },
  completed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: '完了フラグ'
  },
  completedAt: {
    type: DataTypes.DATE,
    comment: '完了日時'
  },
  notes: {
    type: DataTypes.TEXT,
    comment: '備考'
  }
}, {
  tableName: 'assignments',
  timestamps: true,
  indexes: [
    {
      fields: ['date']
    },
    {
      fields: ['userId']
    },
    {
      fields: ['date', 'userId', 'taskId'],
      unique: true
    }
  ]
});

// アソシエーション定義
Assignment.belongsTo(User, { foreignKey: 'userId' });
Assignment.belongsTo(Task, { foreignKey: 'taskId' });
User.hasMany(Assignment, { foreignKey: 'userId' });
Task.hasMany(Assignment, { foreignKey: 'taskId' });

module.exports = Assignment;
