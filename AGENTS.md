<project>

# Articluster Definition file Editor

<overview>

## Articluster とは

- [Github リポジトリ](https://github.com/r-koubou/articluster)
- [READNE](https://github.com/r-koubou/articluster/blob/develop/README.md)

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

### YAML の出力形式

ArticulationMappingFiles の既存ファイルとの差分を最小限にするため、既存ファイルの書式に合わせる。

- 文字コードは UTF-8（BOM なし）、改行は LF とする
- 配列の要素は、親のキーからスペース 2 つでインデントする
- 長い行を折り返さない
- `Description` は、空なら `""`、それ以外は改行の有無に関わらず `|-` のブロック形式にする
- ほかの文字列は、必要な場合だけシングルクォートで囲む
    - YAML 1.1 で真偽値や数値などに見える文字列（`yes`、`on`、`y`、`n`、`8.12` など）は囲む
- `FormatVersion` はクォートしない

```yaml
FormatVersion: 0
Id: 8edf8e3b-2f5c-4e83-9273-f4b0ec299098
Author: R-Koubou
ManufacturerName: Acme Corp
ProductName: My Synth
PatchName: Lead
ArticulationGroups:
  - Name: Lead
    Articulations:
      - Name: Idle
        MidiMessages: []
      - Name: Sustain
        MidiMessages:
          - Status: 144
            Data1: 96
            Data2: 120
```

### YAML の読み込み

- すべてのスカラーを文字列として読む。`5.10` のような値が数値の `5.1` に変わるのを防ぐため
- 必須項目の欠落や未知の項目があるファイルは、読み込まずにエラーを表示する。読み落とした値が保存時に失われるのを防ぐため
- YAML 内のコメントは保持しない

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

- シンボルの一覧表示
- 定義の編集
- ローカルのYAMLファイルを読み込む
- 編集内容をローカルのYAMLファイルとして保存する

#### 読み込みと保存

- 保存はブラウザのダウンロードで行い、元のファイルは直接上書きしない
- ファイル名は読み込んだファイルと同じにする。新規の場合は「ファイルの構造」の表に従う
- 未保存の変更がある状態で、別のファイルを読み込むときやページを閉じるときは、確認を表示する
- ページを切り替えても編集内容を保持する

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

Cloudflare Pages でデプロイする。Pages の設定は次のとおり。

- Root directory：`""`
- Build command：`pnpm build`
- Build output directory：`dist`

依存関係は Pages が自動でインストールする。Node.js は `.nvmrc`、pnpm は `packageManager` に書かれたバージョンが使われる。

</web-application-overview>

</project>
