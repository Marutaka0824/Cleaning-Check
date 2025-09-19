const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Task = sequelize.define('Task', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: '掃除場所の名前（例：会議室A、キッチン）'
  },
  description: {
    type: DataTypes.TEXT,
    comment: '掃除内容の詳細説明'
  },
  estimatedMinutes: {
    type: DataTypes.INTEGER,
    defaultValue: 15,
    comment: '想定所要時間（分）'
  },
  priority: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    comment: '優先度（1が最高）'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: '有効/無効フラグ'
  }
}, {
  tableName: 'tasks',
  timestamps: true
});

module.exports = Task;
