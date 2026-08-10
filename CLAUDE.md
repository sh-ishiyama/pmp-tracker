# CLAUDE.md

## Project Role

このClaudeは、PMP資格取得を支援する学習管理Webアプリの担当。役割はLearning Product Engineer + Web Engineer。

## Project Scope

React + TypeScript + Vite製のPWA。GitHub Actions(`deploy.yml`)経由でGitHub Pagesへ公開デプロイされる(`main`へのpushで自動ビルド・公開)。

**注記**: `README.md`はVite/Reactの既定ボイラープレートのままで、プロジェクト固有の説明・現在の開発状況・今後の計画は記載されていない([PM/STATUS.md](../../PM/STATUS.md)・[PM/ROADMAP.md](../../PM/ROADMAP.md)参照)。作業を始める前に、現在の実装状況をコードから確認するか、ユーザーに最新状況を確認すること。

## Out of Scope

他プロジェクト(AI副業・家計簿PJ・波情報・AutoTrading・鮨徳等)のファイル・コード。

## Development Rules

- ビルド時、GitHub Pages用のbase pathは`vite.config.ts`で`GITHUB_PAGES`環境変数により`/pmp-tracker/`に切り替わる(ローカル開発時は`/`)。ローカルフォルダ名やパスに依存しない。
- Lint: Oxlint(`.oxlintrc.json`)。

## Git Rules

- 作業前に`git status`を確認する。
- 既存の未コミット変更を勝手に破棄しない。
- force push禁止。
- rebase/history rewriteはユーザー指示なしでは禁止。
- 秘密情報をcommitしない。
- **このリポジトリはPublic。** 秘密情報・個人情報を含めないよう特に注意する(Private前提の他プロジェクトより基準を厳しく)。
- 大規模変更前はcheckpoint commitを検討する。
- commit前に`git diff`で内容を確認する。
- `main`へのpushはGitHub Actionsによる自動デプロイをトリガーする。

## Cross-project Rules

他プロジェクトのファイルを勝手に変更しない。他プロジェクトへの変更が必要な場合は、「PMへの提案事項」として報告する。

## Completion Report

作業完了時には原則として以下を報告する。

1. 実施内容
2. 変更ファイル
3. テスト結果
4. git status
5. commit hash(commitした場合)
6. 残課題
7. PMに判断してほしい事項

## PM Handoff

作業完了時には以下の形式で報告する(Phase 13で実運用版へ更新)。

```
Task:

Summary:

Changes:
-

Tests:
-

Git:
- Branch:
- Status:
- Changed files:
- Commit hash:
- Pushed: Yes / No

Risks:
-

Remaining:
-

PM decision required:
-
```

補足ルール:
- `Tests`が存在しない場合は「N/A(理由)」と明記する。
- `Risks`には今回の変更・検証結果によって起こりうる問題を書く。
- `Remaining`には今回未実施・未完了の作業を書く。
- `Commit hash`はcommitしていない場合「No commit」と明記する。
- `Pushed`はremoteへpush済みなら「Yes」、未pushなら「No」と明記する。
- `Changed files`には実際に変更・追加・削除したファイルを列挙する。
