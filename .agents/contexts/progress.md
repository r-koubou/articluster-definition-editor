# 現在の状態（2026-12-29 13:55 更新）

## 現状

- 再実装のステップ1（土台）が完了。Vite + React + TypeScript + Tailwind CSS + shadcn/ui、Vitest + Testing Library、Oxlint を導入済み
- 画面はヘッダーのみ（`src/App.tsx`）。New / Load / Save ボタンは未実装のため無効にしてある
- コマンド: `pnpm dev` / `pnpm build`（出力先は `dist`） / `pnpm test` / `pnpm lint` / `pnpm format`

## 未完了

- ステップ2: データ層（スキーマに沿った型、検証、YAML の読み書き）
- ステップ3: 編集画面（基本情報、グループ、アーティキュレーション一覧、MIDIメッセージ、Extra）
- ステップ4: 現行版との動作比較、PWA 対応、Cloudflare Pages へのデプロイ

## 重要な判断・制約（なぜそうなっているか）

- 最初のゴールは main ブランチの現行版と同じ機能に揃えること。新機能はその後に扱う
- `FormatVersion` は `0` が正。理由：スキーマの仕様が確定しきっていないため（main の旧仕様書にある `1` は誤り）
- ArticulationMappingFiles の YAML はテストデータに使ってよいが、読み取り専用。同リポジトリは変更しない
- リンターは ESLint ではなく Oxlint。理由：typescript-eslint が TypeScript 7 に未対応で、Vite の公式テンプレートも Oxlint を採用しているため
