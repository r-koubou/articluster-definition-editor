# Articluster Definition Editor

[Articluster](https://github.com/r-koubou/articluster) の定義ファイル（YAML）を、ブラウザ上で編集する Web アプリケーションです。ファイルの読み込みと保存はブラウザ内で完結し、サーバーには送信しません。

## 使い方

- **New**：新しい定義を作る
- **Load**：手元の YAML ファイルを読み込む
- **Save**：編集した定義を YAML ファイルとしてダウンロードする

## 開発

Node.js と pnpm は [proto](https://moonrepo.dev/proto) で用意します。

```sh
proto install
pnpm install
pnpm dev
```

| コマンド | 内容 |
| --- | --- |
| `pnpm dev` | 開発サーバーを起動する |
| `pnpm build` | 型チェックとビルドを行い、`dist` に出力する |
| `pnpm preview` | ビルド結果を手元で表示する |
| `pnpm test` | テストを実行する |
| `pnpm lint` | 静的解析を実行する |
| `pnpm format` | コードを整形する |
