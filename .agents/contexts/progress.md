# 現在の状態（2026-12-29 00:39 更新）

## 現状

- 土台は完了。Vite + React + shadcn/ui + Vitest をリポジトリのルート直下に導入済み
  - 画面はヘッダーのみ（`src/App.tsx`）
  - `pnpm dev` / `pnpm build` / `pnpm test` / `pnpm typecheck` が使える

## 未完了

- YAML の読み書き（型、検証、出力）を UI なしで作り、ArticulationMappingFiles の定義ファイルで往復テストする
- 編集画面（main ブランチの実装と同等の機能）
- ファイルの読み込みとダウンロード、未保存時の確認、Cloudflare Pages での公開

## 重要な判断・制約（なぜそうなっているか）

- YAML の読み書きは編集画面より先に作る。理由：既存データを壊さないことが最重要のため
- ESLint は未導入。理由：typescript-eslint が TypeScript 7 に対応していないため（対応は 6.1.0 未満）
