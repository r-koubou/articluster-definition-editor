# 現在の状態（2026-12-29 00:55 更新）

## 現状

- 土台は完了。Vite + React + shadcn/ui + Vitest をリポジトリのルート直下に導入済み
  - 画面はヘッダーのみ（`src/App.tsx`）
  - `pnpm dev` / `pnpm build` / `pnpm test` / `pnpm typecheck` が使える
- YAML の読み書きは完了（`src/definition/`）。画面からはまだ使っていない
  - `model.ts`：型、`parse.ts`：読み込みと検証、`serialize.ts`：出力
  - `ARTICULATION_MAPPING_FILES_DIR` に ArticulationMappingFiles のクローン先を指定して `pnpm test` を実行すると、全定義ファイルの往復テストも行う

## 未完了

- 編集画面（main ブランチの実装と同等の機能）
- ファイルの読み込みとダウンロード、未保存時の確認、Cloudflare Pages での公開

## 重要な判断・制約（なぜそうなっているか）

- YAML の読み書きは編集画面より先に作る。理由：既存データを壊さないことが最重要のため
- ESLint は未導入。理由：typescript-eslint が TypeScript 7 に対応していないため（対応は 6.1.0 未満）
- ファイル名は読み込んだファイルと同じにし、新規は `PatchName.yaml` とする
- `Description` が元のファイルになければ、保存時も出力しない。理由：既存ファイルにはこの項目がなく、不要な差分になるため
- 必要のないクォートは保存時に外れる。理由：AGENTS.md の「必要な場合だけ囲む」に従うため
- `Extra` はオブジェクトではなく配列で保持する。理由：JavaScript のオブジェクトは数字だけのキーの順序を入れ替えるため
