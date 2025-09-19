# 掃除当番管理アプリ

## 概要
ホワイトボード運用の掃除当番表をデジタル化し、自動化・見える化・記録性を向上させるWebアプリケーション

## 技術スタック
- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express + PostgreSQL
- **Infrastructure**: AWS (Amplify/S3, EC2, RDS, Cognito)
- **Authentication**: AWS Cognito + JWT

## 主な機能
- 📅 当番表の自動ローテーション（土日祝除外）
- ✅ 完了報告機能
- 📊 履歴管理・統計表示
- 👥 ユーザー/管理者権限管理
- 📱 レスポンシブ対応

## プロジェクト構成
```
cleaning-duty-app/
├── frontend/          # Reactフロントエンド
├── backend/           # Node.js APIサーバー
├── docs/              # ドキュメント
└── infrastructure/   # AWS設定ファイル
```

## 開発環境セットアップ

### 必要なツール
- Node.js (v18以上)
- PostgreSQL
- Git
- VSCode (推奨)

### インストール手順
```bash
# リポジトリのクローン
git clone https://github.com/002san/cleaning-duty-app.git
cd cleaning-duty-app

# フロントエンドの起動
cd frontend
npm install
npm run dev

# バックエンドの起動（別ターミナル）
cd backend
npm install
npm run dev
```

## 環境変数
`.env.example`を参考に、各環境の`.env`ファイルを作成してください。

## ライセンス
MIT
