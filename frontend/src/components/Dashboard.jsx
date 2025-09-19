import React, { useState } from 'react';
import MemberManagement from './MemberManagement';

const Dashboard = () => {
  const [currentDate] = useState(new Date());
  const [loading] = useState(false);
  const [showMemberManagement, setShowMemberManagement] = useState(false);
  
  // 掃除場所の定義（横軸）
  const cleaningAreas = [
    '会議室A', '会議室B', '応接室', 'オフィス', 
    'キッチン', 'トイレ', '検査室', 'エントランス'
  ];
  
  // 担当者とグループの定義（縦軸）
  const [members, setMembers] = useState([
    { id: 1, name: '田中太郎', group: '営業部', status: 'active' },
    { id: 2, name: '鈴木花子', group: '総務部', status: 'active' },
    { id: 3, name: '佐藤次郎', group: '品質管理Gr', status: 'active' },
    { id: 4, name: '山田三郎', group: '営業部', status: 'active' },
    { id: 5, name: '高橋美咲', group: '品質管理Gr', status: 'active' },
    { id: 6, name: '伊藤健一', group: '総務部', status: 'trip' }, // 出張中
    { id: 7, name: '渡辺あゆみ', group: '営業部', status: 'active' },
    { id: 8, name: '中村健太', group: '品質管理Gr', status: 'active' },
  ]);
  
  // エリアごとの担当可能グループ（×を表示するための制限）
  const areaRestrictions = {
    '検査室': ['品質管理Gr'], // 品質管理Grのみ
    '会議室A': ['営業部', '総務部'],
    '会議室B': ['営業部', '総務部'], 
    '応接室': ['営業部', '総務部'],
    'オフィス': ['全員'],
    'キッチン': ['全員'],
    'トイレ': ['全員'],
    'エントランス': ['営業部', '総務部']
  };
  
  // 本日の当番（応接室：山田三郎、エントランス：渡辺あゆみ）
  const [todayAssignments] = useState({
    '会議室A': '田中太郎',
    '会議室B': '鈴木花子',
    '応接室': '山田三郎',
    'オフィス': '佐藤次郎',
    'キッチン': '山田三郎',
    'トイレ': '高橋美咲',
    '検査室': '中村健太',
    'エントランス': '渡辺あゆみ'
  });
  
  // 完了状態の管理
  const [completedTasks, setCompletedTasks] = useState({});
  
  // メンバーが担当可能かチェック
  const canMemberCleanArea = (member, area) => {
    if (member.status === 'trip') return false; // 出張中は全て×
    const restrictions = areaRestrictions[area];
    if (!restrictions) return true;
    if (restrictions[0] === '全員') return true;
    return restrictions.includes(member.group);
  };
  
  // セルの表示内容を決定
  const getCellDisplay = (member, area) => {
    // 出張中の場合
    if (member.status === 'trip') {
      return { symbol: '×', className: 'text-gray-400', isAssigned: false };
    }
    
    // 担当不可エリアの場合
    if (!canMemberCleanArea(member, area)) {
      return { symbol: '×', className: 'text-gray-400', isAssigned: false };
    }
    
    // 本日の担当者の場合
    if (todayAssignments[area] === member.name) {
      return { symbol: '○', className: 'text-red-500 font-bold text-xl', isAssigned: true };
    }
    
    // 担当可能だが本日は担当でない
    return { symbol: '', className: '', isAssigned: false };
  };
  
  // 完了状態の切り替え
  const toggleComplete = (area, memberName) => {
    const key = `${area}-${memberName}`;
    setCompletedTasks(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };
  
  // 次回のローテーション計算（簡易版）
  const getNextRotation = () => {
    const tomorrow = new Date(currentDate);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // 土日をスキップ
    while (tomorrow.getDay() === 0 || tomorrow.getDay() === 6) {
      tomorrow.setDate(tomorrow.getDate() + 1);
    }
    
    return tomorrow.toLocaleDateString('ja-JP', {
      month: 'numeric',
      day: 'numeric',
      weekday: 'short'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">読み込み中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              🧹 掃除当番管理システム
            </h1>
            <div className="flex items-center space-x-4">
              <div className="text-lg font-medium text-blue-600">
                {currentDate.toLocaleDateString('ja-JP', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  weekday: 'long'
                })}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* メイン掃除当番表（マトリックス） */}
        <div className="bg-white rounded-lg shadow-lg overflow-x-auto mb-6">
          <div className="bg-blue-600 text-white px-4 py-2">
            <h2 className="text-lg font-semibold">本日の掃除当番表</h2>
          </div>
          
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="border-2 border-gray-300 bg-gray-100 p-3 text-sm font-bold text-gray-700 sticky left-0 z-10 min-w-[120px]">
                  担当者
                </th>
                <th className="border-2 border-gray-300 bg-gray-100 p-3 text-sm font-medium text-gray-700 min-w-[80px]">
                  所属
                </th>
                {cleaningAreas.map((area) => (
                  <th key={area} className="border-2 border-gray-300 bg-gray-100 p-3 text-sm font-medium text-gray-700 min-w-[100px]">
                    {area}
                  </th>
                ))}
                <th className="border-2 border-gray-300 bg-gray-100 p-3 text-sm font-medium text-gray-700 min-w-[80px]">
                  状態
                </th>
              </tr>
            </thead>
            <tbody>
              {members.map((member, index) => (
                <tr key={member.id} className={`${member.status === 'trip' ? 'bg-gray-50' : ''} ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                  <td className="border border-gray-300 p-3 font-medium sticky left-0 z-10 bg-white">
                    {member.name}
                  </td>
                  <td className="border border-gray-300 p-3 text-sm text-gray-600">
                    {member.group}
                  </td>
                  {cleaningAreas.map((area) => {
                    const cellDisplay = getCellDisplay(member, area);
                    const isCompleted = completedTasks[`${area}-${member.name}`];
                    
                    return (
                      <td 
                        key={area} 
                        className={`border border-gray-300 p-3 text-center ${
                          isCompleted ? 'bg-green-100' : ''
                        } ${cellDisplay.isAssigned ? 'bg-yellow-50' : ''}`}
                      >
                        <div className="flex flex-col items-center">
                          <span className={cellDisplay.className}>
                            {cellDisplay.symbol}
                          </span>
                          {cellDisplay.isAssigned && (
                            <button
                              onClick={() => toggleComplete(area, member.name)}
                              className={`mt-1 px-2 py-1 text-xs rounded ${
                                isCompleted
                                  ? 'bg-green-500 text-white'
                                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                              }`}
                            >
                              {isCompleted ? '完了' : '未'}
                            </button>
                          )}
                        </div>
                      </td>
                    );
                  })}
                  <td className="border border-gray-300 p-3 text-center">
                    {member.status === 'trip' ? (
                      <span className="px-2 py-1 text-xs rounded-full bg-orange-100 text-orange-800 font-medium">
                        出張
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800 font-medium">
                        出社
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* サブ情報 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* 凡例 */}
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2">凡例</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center">
                <span className="text-red-500 font-bold text-xl mr-3 w-6">○</span>
                <span>本日の担当者</span>
              </div>
              <div className="flex items-center">
                <span className="text-gray-400 mr-3 w-6">×</span>
                <span>担当対象外</span>
              </div>
              <div className="flex items-center">
                <span className="inline-block px-2 py-1 bg-green-100 text-xs rounded mr-3">完了</span>
                <span>清掃完了</span>
              </div>
              <div className="flex items-center">
                <span className="inline-block px-2 py-1 bg-yellow-50 text-xs rounded mr-3">　</span>
                <span>本日担当</span>
              </div>
            </div>
          </div>

          {/* 本日の進捗 */}
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2">本日の進捗</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">完了率</span>
                <span className="text-2xl font-bold text-blue-600">
                  {Math.round((Object.keys(completedTasks).filter(key => completedTasks[key]).length / 
                    Object.values(todayAssignments).filter(v => v).length) * 100) || 0}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">完了数</span>
                <span className="text-lg font-medium">
                  {Object.keys(completedTasks).filter(key => completedTasks[key]).length} / {Object.values(todayAssignments).filter(v => v).length}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full transition-all"
                  style={{
                    width: `${(Object.keys(completedTasks).filter(key => completedTasks[key]).length / 
                      Object.values(todayAssignments).filter(v => v).length) * 100 || 0}%`
                  }}
                />
              </div>
            </div>
          </div>

          {/* 次回予定 */}
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2">次回予定</h3>
            <div className="space-y-2">
              <div className="text-sm text-gray-600">
                次の営業日
              </div>
              <div className="text-lg font-medium text-blue-600">
                {getNextRotation()}
              </div>
              <div className="text-xs text-gray-500 mt-2">
                ※ローテーションは自動計算されます
              </div>
            </div>
          </div>
        </div>

        {/* 管理機能ボタン */}
        <div className="mt-6 flex gap-4">
          <button 
            onClick={() => setShowMemberManagement(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            メンバー管理
          </button>
          <button className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors">
            エリア設定
          </button>
          <button className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors">
            履歴確認
          </button>
          <button className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors">
            CSV出力
          </button>
        </div>
      </main>

      {/* メンバー管理モーダル */}
      {showMemberManagement && (
        <MemberManagement
          members={members}
          setMembers={setMembers}
          onClose={() => setShowMemberManagement(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;