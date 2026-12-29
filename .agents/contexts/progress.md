# 現在の状態（2026-12-29 16:44 更新）

## 現状

- 再実装のステップ1（土台）が完了。Vite + React + TypeScript + Tailwind CSS + shadcn/ui、Vitest + Testing Library、Oxlint を導入済み
- ステップ2（データ層）が完了。`src/definition/` に実装済み（UI には依存しない）
  - `model.ts`: 型と新規作成 / `yaml.ts`: 読み込みと保存 / `validate.ts`: 保存前の検証 / `midi.ts`: メッセージの種類とノート名
- 画面はヘッダーのみ（`src/App.tsx`）。New / Load / Save ボタンは未実装のため無効にしてある
- コマンド: `pnpm dev` / `pnpm build`（出力先は `dist`） / `pnpm test` / `pnpm lint` / `pnpm format`

## 未完了

- ステップ3: 編集画面（基本情報、グループ、アーティキュレーション一覧、MIDIメッセージ、Extra）
- ステップ4: 現行版との動作比較、PWA 対応、Cloudflare Pages へのデプロイ

## 重要な判断・制約（なぜそうなっているか）

- 最初のゴールは main ブランチの現行版と同じ機能に揃えること。新機能はその後に扱う
- `FormatVersion` は `0` が正。理由：スキーマの仕様が確定しきっていないため（main の旧仕様書にある `1` は誤り）
- ArticulationMappingFiles の YAML はテストデータに使ってよいが、読み取り専用。同リポジトリは変更しない
- リンターは ESLint ではなく Oxlint。理由：typescript-eslint が TypeScript 7 に未対応で、Vite の公式テンプレートも Oxlint を採用しているため
- YAML の値はすべて文字列として読み、型はスキーマ側で決める。理由：読み込み側の YamlDotNet と解釈を揃え、`08` のような名前を壊さないため
- `Extra` はオブジェクトではなく配列で持つ。理由：数字のキーの並び順が変わるのを防ぐため
- 未知のキーや範囲外の値は読み込みエラーにする。理由：保存時に黙って失われるのを防ぐため。必須項目が空の場合は読み込み、保存前の検証で知らせる
- `Status` はファイルの値のまま持つ。理由：チャンネルを含む値（145 など）を保つため
