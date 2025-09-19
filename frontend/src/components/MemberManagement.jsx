import React, { useState } from 'react';

const MemberManagement = ({ members, setMembers, onClose }) => {
  const [editingMember, setEditingMember] = useState(null);
  const [newMember, setNewMember] = useState({
    name: '',
    group: '営業部',
    status: 'active'
  });

  // 部署の選択肢
  const groups = ['営業部', '総務部', '品質管理Gr', '開発部', '企画部'];
  
  // メンバーの追加
  const addMember = () => {
    if (newMember.name.trim()) {
      const newId = Math.max(...members.map(m => m.id)) + 1;
      setMembers([...members, { ...newMember, id: newId }]);
      setNewMember({ name: '', group: '営業部', status: 'active' });
    }
  };

  // メンバーの削除
  const deleteMember = (id) => {
    if (window.confirm('このメンバーを削除しますか？')) {
      setMembers(members.filter(m => m.id !== id));
    }
  };

  // メンバーの編集開始
  const startEdit = (member) => {
    setEditingMember({ ...member });
  };

  // 編集の保存
  const saveEdit = () => {
    setMembers(members.map(m => 
      m.id === editingMember.id ? editingMember : m
    ));
    setEditingMember(null);
  };

  // 編集のキャンセル
  const cancelEdit = () => {
    setEditingMember(null);
  };

  // ステータスの切り替え
  const toggleStatus = (id) => {
    setMembers(members.map(m => 
      m.id === id 
        ? { ...m, status: m.status === 'active' ? 'trip' : 'active' }
        : m
    ));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[80vh] overflow-hidden">
        {/* ヘッダー */}
        <div className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-bold">メンバー管理</h2>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 text-2xl"
          >
            ×
          </button>
        </div>

        {/* コンテンツ */}
        <div className="p-6 overflow-y-auto max-h-[calc(80vh-120px)]">
          
          {/* 新規追加フォーム */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold mb-3">新規メンバー追加</h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="名前"
                value={newMember.name}
                onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                className="flex-1 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={newMember.group}
                onChange={(e) => setNewMember({ ...newMember, group: e.target.value })}
                className="px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {groups.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              <button
                onClick={addMember}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                追加
              </button>
            </div>
          </div>

          {/* メンバーリスト */}
          <div className="space-y-2">
            <h3 className="font-semibold mb-3">登録メンバー一覧</h3>
            {members.map((member) => (
              <div key={member.id} className="flex items-center gap-2 p-3 bg-white border rounded">
                {editingMember?.id === member.id ? (
                  // 編集モード
                  <>
                    <input
                      type="text"
                      value={editingMember.name}
                      onChange={(e) => setEditingMember({ ...editingMember, name: e.target.value })}
                      className="flex-1 px-2 py-1 border rounded"
                    />
                    <select
                      value={editingMember.group}
                      onChange={(e) => setEditingMember({ ...editingMember, group: e.target.value })}
                      className="px-2 py-1 border rounded"
                    >
                      {groups.map(g => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                    <button
                      onClick={saveEdit}
                      className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                    >
                      保存
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700"
                    >
                      取消
                    </button>
                  </>
                ) : (
                  // 表示モード
                  <>
                    <span className="flex-1 font-medium">{member.name}</span>
                    <span className="text-sm text-gray-600">{member.group}</span>
                    <button
                      onClick={() => toggleStatus(member.id)}
                      className={`px-3 py-1 rounded text-sm font-medium ${
                        member.status === 'trip'
                          ? 'bg-orange-100 text-orange-800 hover:bg-orange-200'
                          : 'bg-green-100 text-green-800 hover:bg-green-200'
                      }`}
                    >
                      {member.status === 'trip' ? '出張中' : '出社中'}
                    </button>
                    <button
                      onClick={() => startEdit(member)}
                      className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                    >
                      編集
                    </button>
                    <button
                      onClick={() => deleteMember(member.id)}
                      className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                    >
                      削除
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* フッター */}
        <div className="px-6 py-4 bg-gray-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
};

export default MemberManagement;