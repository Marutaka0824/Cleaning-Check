const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// 環境変数の読み込み
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ミドルウェア
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ルート
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// 今日の当番を取得
app.get('/api/assignments/today', (req, res) => {
  // モックデータ（後でDB接続）
  const today = new Date().toISOString().split('T')[0];
  res.json({
    date: today,
    assignments: [
      { id: 1, userId: 1, name: '田中太郎', taskId: 1, task: '会議室A', completed: false },
      { id: 2, userId: 2, name: '鈴木花子', taskId: 2, task: 'オフィスエリア', completed: true },
      { id: 3, userId: 3, name: '佐藤次郎', taskId: 3, task: 'キッチン', completed: false }
    ]
  });
});

// 明日の当番を取得
app.get('/api/assignments/tomorrow', (req, res) => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];
  
  res.json({
    date: tomorrowStr,
    assignments: [
      { id: 4, userId: 4, name: '山田三郎', taskId: 1, task: '会議室A', completed: false },
      { id: 5, userId: 5, name: '高橋美咲', taskId: 2, task: 'オフィスエリア', completed: false },
      { id: 6, userId: 6, name: '伊藤健一', taskId: 3, task: 'キッチン', completed: false }
    ]
  });
});

// 完了状態を更新
app.post('/api/assignments/:id/complete', (req, res) => {
  const { id } = req.params;
  const { completed } = req.body;
  
  // 実際にはDBを更新
  console.log(`Assignment ${id} marked as ${completed ? 'completed' : 'incomplete'}`);
  
  res.json({
    success: true,
    assignmentId: parseInt(id),
    completed: completed,
    updatedAt: new Date().toISOString()
  });
});

// 履歴を取得
app.get('/api/history', (req, res) => {
  const { startDate, endDate, userId } = req.query;
  
  // モックデータ
  res.json({
    startDate: startDate || '2025-01-01',
    endDate: endDate || new Date().toISOString().split('T')[0],
    history: [
      {
        date: '2025-01-15',
        assignments: [
          { userId: 1, name: '田中太郎', task: '会議室A', completed: true },
          { userId: 2, name: '鈴木花子', task: 'オフィスエリア', completed: true }
        ]
      },
      {
        date: '2025-01-16',
        assignments: [
          { userId: 3, name: '佐藤次郎', task: 'キッチン', completed: false },
          { userId: 4, name: '山田三郎', task: '会議室A', completed: true }
        ]
      }
    ]
  });
});

// エラーハンドリング
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// サーバー起動
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
});
