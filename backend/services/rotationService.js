const Assignment = require('../models/Assignment');
const User = require('../models/User');
const Task = require('../models/Task');
const { Op } = require('sequelize');

class RotationService {
  constructor() {
    // 日本の祝日（2025年版）
    this.holidays2025 = [
      '2025-01-01', // 元日
      '2025-01-13', // 成人の日
      '2025-02-11', // 建国記念の日
      '2025-02-23', // 天皇誕生日
      '2025-02-24', // 振替休日
      '2025-03-20', // 春分の日
      '2025-04-29', // 昭和の日
      '2025-05-03', // 憲法記念日
      '2025-05-04', // みどりの日
      '2025-05-05', // こどもの日
      '2025-05-06', // 振替休日
      '2025-07-21', // 海の日
      '2025-08-11', // 山の日
      '2025-09-15', // 敬老の日
      '2025-09-23', // 秋分の日
      '2025-10-13', // スポーツの日
      '2025-11-03', // 文化の日
      '2025-11-23', // 勤労感謝の日
      '2025-11-24'  // 振替休日
    ];
  }

  /**
   * 指定日が営業日かどうかチェック
   */
  isBusinessDay(date) {
    const d = new Date(date);
    const dayOfWeek = d.getDay();
    
    // 土日チェック（0:日曜, 6:土曜）
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return false;
    }
    
    // 祝日チェック
    const dateStr = d.toISOString().split('T')[0];
    if (this.holidays2025.includes(dateStr)) {
      return false;
    }
    
    return true;
  }

  /**
   * 次の営業日を取得
   */
  getNextBusinessDay(date) {
    let nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);
    
    while (!this.isBusinessDay(nextDate)) {
      nextDate.setDate(nextDate.getDate() + 1);
    }
    
    return nextDate;
  }

  /**
   * ローテーション順序を計算
   */
  async calculateRotation(date) {
    try {
      // アクティブなユーザーとタスクを取得
      const users = await User.findAll({
        where: { isActive: true },
        order: [['id', 'ASC']]
      });
      
      const tasks = await Task.findAll({
        where: { isActive: true },
        order: [['priority', 'ASC'], ['id', 'ASC']]
      });
      
      if (users.length === 0 || tasks.length === 0) {
        throw new Error('No active users or tasks found');
      }
      
      // 基準日からの営業日数を計算
      const baseDate = new Date('2025-01-01');
      let businessDayCount = 0;
      let currentDate = new Date(baseDate);
      
      while (currentDate < date) {
        if (this.isBusinessDay(currentDate)) {
          businessDayCount++;
        }
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      // ローテーションインデックスを計算
      const assignments = [];
      
      for (let i = 0; i < tasks.length; i++) {
        const task = tasks[i];
        const userIndex = (businessDayCount + i) % users.length;
        const user = users[userIndex];
        
        assignments.push({
          date: date.toISOString().split('T')[0],
          userId: user.id,
          taskId: task.id,
          userName: user.name,
          taskName: task.name
        });
      }
      
      return assignments;
    } catch (error) {
      console.error('Error calculating rotation:', error);
      throw error;
    }
  }

  /**
   * 指定日の当番を生成（存在しない場合）
   */
  async generateAssignmentsForDate(date) {
    const dateStr = date.toISOString().split('T')[0];
    
    // すでに割り当てが存在するかチェック
    const existingCount = await Assignment.count({
      where: { date: dateStr }
    });
    
    if (existingCount > 0) {
      return await this.getAssignmentsForDate(date);
    }
    
    // 営業日でない場合は生成しない
    if (!this.isBusinessDay(date)) {
      return [];
    }
    
    // 新規生成
    const rotationData = await this.calculateRotation(date);
    const assignments = [];
    
    for (const data of rotationData) {
      const assignment = await Assignment.create({
        date: data.date,
        userId: data.userId,
        taskId: data.taskId,
        completed: false
      });
      
      assignments.push({
        ...assignment.toJSON(),
        userName: data.userName,
        taskName: data.taskName
      });
    }
    
    return assignments;
  }

  /**
   * 指定日の当番を取得
   */
  async getAssignmentsForDate(date) {
    const dateStr = date.toISOString().split('T')[0];
    
    const assignments = await Assignment.findAll({
      where: { date: dateStr },
      include: [
        { model: User, attributes: ['name', 'email'] },
        { model: Task, attributes: ['name', 'description', 'estimatedMinutes'] }
      ],
      order: [['taskId', 'ASC']]
    });
    
    return assignments.map(a => ({
      id: a.id,
      date: a.date,
      userId: a.userId,
      taskId: a.taskId,
      completed: a.completed,
      completedAt: a.completedAt,
      userName: a.User.name,
      userEmail: a.User.email,
      taskName: a.Task.name,
      taskDescription: a.Task.description,
      estimatedMinutes: a.Task.estimatedMinutes
    }));
  }

  /**
   * 期間内の履歴を取得
   */
  async getHistory(startDate, endDate, userId = null) {
    const where = {
      date: {
        [Op.between]: [startDate, endDate]
      }
    };
    
    if (userId) {
      where.userId = userId;
    }
    
    const assignments = await Assignment.findAll({
      where,
      include: [
        { model: User, attributes: ['name'] },
        { model: Task, attributes: ['name'] }
      ],
      order: [['date', 'DESC'], ['taskId', 'ASC']]
    });
    
    // 日付ごとにグループ化
    const historyMap = {};
    
    assignments.forEach(a => {
      const dateKey = a.date;
      if (!historyMap[dateKey]) {
        historyMap[dateKey] = {
          date: dateKey,
          assignments: []
        };
      }
      
      historyMap[dateKey].assignments.push({
        id: a.id,
        userId: a.userId,
        userName: a.User.name,
        taskId: a.taskId,
        taskName: a.Task.name,
        completed: a.completed,
        completedAt: a.completedAt
      });
    });
    
    return Object.values(historyMap);
  }

  /**
   * 完了マーク
   */
  async markAsComplete(assignmentId, completed = true) {
    const assignment = await Assignment.findByPk(assignmentId);
    
    if (!assignment) {
      throw new Error('Assignment not found');
    }
    
    assignment.completed = completed;
    assignment.completedAt = completed ? new Date() : null;
    
    await assignment.save();
    
    return assignment;
  }
}

module.exports = new RotationService();
