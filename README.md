# Chemi-Story 化学共通テスト演習

高3 化学共通テスト演習用プリント（序章〜第16章・全242問）を、テンポよく解いて即座に正誤判定・解説を確認できる静的クイズアプリです。APIキーやバックエンド設定は不要で、GitHub にコミットしてそのまま利用・公開できます。

## 主な機能

- **即座に正誤判定・解説**: 選択肢をクリック（または数字キー `1`〜`9` / `0`）すると、その場で正誤と解説を表示し、`Enter` キーやボタンで次の問題へ進めます。
- **柔軟な出題設定**: 単元（章・分野プリセット）選択、順番通り／ランダム出題、全問／未解答／誤答のみの絞り込み、出題数制限に対応しています。
- **図表・参考データ対応**: 79枚の図版・グラフ・構造式、数値表、原子量・物理定数モーダル、学習履歴の自動保存（`localStorage`）を備えています。

## ローカルでの起動・ビルド

Node.js（推奨 v20 以上）があればすぐに動かせます。

```bash
npm install
npm run dev
```

ブラウザで `http://localhost:3000` を開きます。

```bash
npm run lint   # 型チェック
npm test       # ロジック・全242問データの整合性テスト
npm run build  # dist/ に静的ファイルを生成
```

## GitHub への手動コミットと GitHub Pages 公開手順

`.gitignore` で不要な一時ファイルや大容量の元PDFは除外済みのため、そのままリポジトリへコミットできます。

```bash
git init
git add .
git commit -m "Initial commit: Chemi-Story chemistry quiz app"
git branch -M main
git remote add origin https://github.com/<あなたのユーザー名>/<リポジトリ名>.git
git push -u origin main
```

### GitHub Pages でそのまま公開する場合

同梱の `.github/workflows/deploy.yml` により、push だけで自動ビルド・公開されます。

1. GitHub リポジトリの **Settings** → **Pages** を開く
2. **Build and deployment** の **Source** を **GitHub Actions** に変更する
3. `main` ブランチへの push 完了後、表示される URL からすぐに利用できます（Vercel / Netlify / Cloudflare Pages でもそのまま `npm run build` / 出力先 `dist` で公開可能です）。
