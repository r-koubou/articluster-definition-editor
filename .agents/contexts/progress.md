# 現在の状態（2027-01-02 00:18 更新）

## 現状

- 再実装のステップ1（土台）が完了。Vite + React + TypeScript + Tailwind CSS + shadcn/ui、Vitest + Testing Library、Oxlint を導入済み
- ステップ2（データ層）が完了。`src/definition/` に実装済み（UI には依存しない）
  - `model.ts`: 型と新規作成 / `yaml.ts`: 読み込みと保存 / `validate.ts`: 保存前の検証 / `midi.ts`: メッセージの種類とノート名
- ステップ3（編集画面）が完了。`src/editor/` に実装済み
  - `state.ts`: 画面の状態と更新処理（reducer） / `file.ts`: 保存 / ほかは画面の部品
  - `src/App.tsx` が状態を持ち、各部品へ渡す
- ステップ4の実装が完了。PWA のマニフェスト（`public/app.webmanifest`）と README を追加し、ビルドコマンドを決定
  - ArticulationMappingFiles の354件すべてで、現行版と新版の保存結果が同じ内容になることを確認済み
- 配色は shadcn/ui の Base Color が Mist、Theme が Cyan。追加や編集のボタンはプライマリーカラーで、New と Load だけ枠線のみ
- 画面は General、Articulations、Articulation Edit の3つのペインで、見出しは共通の `src/editor/Pane.tsx` を使う
- コマンド: `pnpm dev` / `pnpm build`（出力先は `dist`） / `pnpm test` / `pnpm lint` / `pnpm format`

## 未完了

- UI などの調整（人間からの依頼に応じて対応中）
- `refactor/refine` を `main` へマージして公開する（人間の指示があるまで PR は作らない）

## 重要な判断・制約（なぜそうなっているか）

- 最初のゴールは main ブランチの現行版と同じ機能に揃えること。新機能はその後に扱う
- `FormatVersion` は `0` が正。理由：スキーマの仕様が確定しきっていないため（main の旧仕様書にある `1` は誤り）
- ArticulationMappingFiles の YAML はテストデータに使ってよいが、読み取り専用。同リポジトリは変更しない
- リンターは ESLint ではなく Oxlint。理由：typescript-eslint が TypeScript 7 に未対応で、Vite の公式テンプレートも Oxlint を採用しているため
- YAML の値はすべて文字列として読み、型はスキーマ側で決める。理由：読み込み側の YamlDotNet と解釈を揃え、`08` のような名前を壊さないため
- `Extra` はオブジェクトではなく配列で持つ。理由：数字のキーの並び順が変わるのを防ぐため
- 未知のキーや範囲外の値は読み込みエラーにする。理由：保存時に黙って失われるのを防ぐため。必須項目が空の場合は読み込み、保存前の検証で知らせる
- `Status` はファイルの値のまま持つ。理由：チャンネルを含む値（145 など）を保つため
- MIDI メッセージの Channel / Data1 / Data2 は、空欄が「指定なし」。`-1` と入力しても空欄になる。理由：スキーマで `-1` と省略が同じ意味のため
- コンポーネントテストでは、クリックではなくフォーカスして文字を入力する。理由：jsdom では要素の位置がすべて 0 になり、リサイズ用のハンドルがクリックを横取りするため
- PWA はマニフェストだけで、Service Worker は持たない。理由：現行版と同じ範囲に揃えるため。オフラインでの利用は新機能として扱う
- マニフェストの `id` は `/index.html`。理由：現行版をインストール済みの環境で、同じアプリとして更新されるようにするため
