<project>

# Articluster Definition file Editor

<overview>

## このプロジェクトの目的

このプロジェクトは、Articluster の定義ファイルを管理、編集するための Web アプリケーションを提供することを目的とする。

## 関連プロジェクト

### Articluster

[Github リポジトリ](https://github.com/r-koubou/articluster)

定義ファイルから各種DAWのアーティキュレーション設定ファイルに変換するツール。

### ArticulationMappingFiles

[Github リポジトリ](https://github.com/r-koubou/ArticulationMappingFiles)

Articluster の定義ファイルを管理するためのリポジトリ。


## Articluster の定義ファイル

YAML 形式で管理する。

スキーマは Articluster リポジトリの下記URLで確認できる。
https://github.com/r-koubou/articluster/blob/develop/docs/universal-definition/v1-draft/universal-definition-schema.json

</overview>

<web-application-overview>

## Web アプリケーションの概要

### ゴール

ブラウザ上で Articluster の定義ファイルを管理、編集できるようにする。

### 構成

- RDBMSなどバックエンドは用いず、ローカルのYAMLファイルをデータソースとして利用し、ブラウザ上で完結
- Vite + React + Shadcn UI を用いてフロントエンドを構築する。
- 既存の main ブランチの実装は、外部ライブラリやフレームワークに依存せず、純粋な HTML+CSS+JavaScript で構築されている。
    - これらの実装は参考に留め、ライブラリやフレームワークの作法に従って再実装する

### アプリケーションの振る舞い

- 定義データの編集
- ローカルのYAMLファイルを読み込む
- 編集内容をローカルのYAMLファイルとして保存する

## 開発環境

moonrepo proto を用いて開発環境を構築する。

Node.js と pnpm のバージョンは、ローカル環境と Cloudflare Pages で共有できるよう、次のファイルで指定する。

- Node.js：`.nvmrc`
- pnpm：`package.json` の `packageManager`

proto は、同じ階層では `.prototools` の指定をこれらのファイルより優先する。バージョンの指定が重複しないよう、`.prototools` には proto 自体のバージョンだけを記述する。

### pnpm の使用

npm ではなく、pnpm を用いる。

### 開発環境のセットアップ

```sh
proto install
```

## デプロイ

Cloudflare Pages でデプロイする。

- ビルドコマンド：`pnpm build`
- 出力先：`dist`

### 依存関係のインストールについて

依存関係は Pages が自動でインストールする。Node.js は `.nvmrc`、pnpm は `packageManager` に書かれたバージョンが使われることをデプロイの動作にて確認済み。

</web-application-overview>

</project>
