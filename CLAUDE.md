# CLAUDE.md — FlowNudge ローカル動作版（`local` ブランチ）

このリポジトリで作業する人（チームメイト・AI エージェント）が最初に読む前提。
内容は `focus-guardian/docs/local-ai.md`・git log・コードから確認できる事実に限る。詳しい設計は `focus-guardian/docs/local-ai.md` を参照。

## プロダクト概要

- アプリ本体は `focus-guardian/`（Next.js 15 / React 19 / Supabase / Vercel）。
- `local` ブランチは、画面解析・まとめレポート・日報の推論を **Chrome 内蔵の Gemini Nano（Prompt API）でブラウザ内だけで行う版**。
  `sub` から分岐（分岐点 `5b6c9b4`）し、`856f129` で外部 LLM 送信と API キーを撤去した。`sub` の更新は `git merge origin/sub` で取り込む（直近の取り込みは `385d885`、`d05fa8e` まで）。
- **最重要の不変条件：画像・画面内容を端末の外に出さない。** スクリーンショットも、画面から読み取った文字も、解析プロンプトも、サーバー・外部サービスへ送らない。
  端末外（Supabase）に保存するのは解析結果のテキスト（activity / category / work_category / details / applications / focus_score）と、予定作業名・ユーザー設定など。
- Supabase は旧版（クラウド版）と**共用**。`user_settings.gemini_api_key` / `gemini_model` 列は旧版が使うため残置しているが、このブランチのコードは読み書きしない。

## 主要ファイルの役割（`focus-guardian/` 配下）

| ファイル | 役割 |
|---|---|
| `lib/local-ai.ts` | Prompt API の薄いラッパー。利用可否の判定と購読、モデルのダウンロード、推論の直列化（同時に 1 件）、JSON 抽出。`runLocalPrompt` の `timeoutMs` は**実行開始時点から**数える（順番待ちは含めない）。失敗時（中断以外）はベースセッションを作り直し、JSON Schema 無しで 1 回だけ再試行する |
| `types/prompt-api.d.ts` | Prompt API（グローバル `LanguageModel`）の最小型定義 |
| `hooks/use-local-ai.ts` | `lib/local-ai.ts` の状態を React から購読 |
| `lib/analysis-prompt.ts` | 画面解析のプロンプト・JSON Schema・応答の正規化（純関数）。ユーザー定義ルールが無いときは、動画・SNS・買い物サイト（`detectLeisureSite`。apps と、閲覧・視聴等の語を伴う activity・details の文を要素ごとに判定。サイト名なしの「SNS閲覧」も拾う。X は単独の語としてだけ見て、X線・OS X 等は除く。タブの見出しに写り込んだ FlowNudge は判定から外す）をコード側でも脱線と確定し、作業種類も「娯楽」「業務以外のSNS」に揃える（一覧にあるとき）。FlowNudge 自身の画面（`isFlowNudgeScreen`：活動名が「FlowNudge の画面」等、またはアプリが FlowNudge だけ。「FlowNudge のコード編集」は該当しない）は脱線にしない。予定作業そのものが同じ種類の活動（例：予定「買い物」で Amazon）なら逆に脱線にせず、2 段目も行わない（`isPlannedLeisure`。語は買い物・動画・SNS・掲示板と言い切れるものだけ。「資料まとめ」「ブログ投稿」では効かない）。ルールが 1 件でもあればこの確定は行わず、モデルの判断（ルール込み）に任せる（「YouTube の講義は仕事」等のルールを潰さないための割り切り）。脱線の回は一致度（集中度）を 0.3 以下に揃える。予定作業が空なら「未設定」と書く。作業種類は一覧の表記のまま（翻訳しない）返させる。2 段目のプロンプト（`buildTaskMatchPrompt`）は `lang` で日英を切り替える。`lang: "zh"`（簡体字の中国語）はデスクトップ版の中国語の画面のためのもので、文章を中国語で書かせ、娯楽サイト・FlowNudge の画面・開発の文脈の見分けに中国語の語と中国のサイト（bilibili・抖音・微博・小红书・淘宝 等）を足した（2026-11-23。Web 版の画面からは使わない） |
| `lib/report-builders.ts` | まとめレポート／日報のプロンプト・スキーマ・AI 不使用時のフォールバック・正規化・日報 Markdown（純関数・日英対応。デスクトップ版のために中国語〈zh〉も持つ） |
| `lib/local-reports.ts` | まとめレポート／日報を端末内 AI で生成。失敗時はログからの機械的レポート |
| `lib/log-entry.ts` | 判定結果から作業ログ 1 件を組み立てる純関数（撮影時刻・判定に使った予定作業・脱線の重さ `severity`：一致度 0.2 以下は高、0.35 以下は中）。`distraction_check` と `screenshot_url` は DB には保存されない（`lib/supabase.ts` が除く） |
| `lib/local-analysis.ts` | 画面解析の 1 段目の実行（`runAnalysisLocal`：雛形の書き写しなど使えない応答は 1 回だけやり直し、駄目なら記録しない）と 2 段目。1 段目で「脱線ではない」と出た回だけ、予定作業と同じ業務かを文字だけで確かめる（予定作業ありのとき。ユーザー定義ルールはプロンプトに渡して優先させる）。失敗時は 1 段目の判定のまま |
| `components/work-log-panel.tsx` | キャプチャ → 差分スキップ（2%）→ 縮小（768px、2 画面合成時 1536px）→ 端末内推論 → 正規化 → `buildLogEntry` → `work_logs` へ保存（保存は 30 秒で打ち切り、次回に任せる）。判定呼び出しには JSON Schema を付けない。親（`app/page.tsx`）はログアウト前に `ref` の `stopCapture` で共有を止める |
| `hooks/use-screen-capture.ts`・`lib/capture-watchdog.ts` | 画面共有。共有が切れたら警告音・通知・「共有を再開」。見張り（15 秒ごと）が、見張りの時計が 3 分以上飛んだら（スリープ明け）共有の状態を確かめて 1 枚撮り、解析中なのにキャプチャ間隔 3 回分（最低 90 秒）フレームを取れなければ通知する。映像の供給が止まっている間（全トラック muted＝ディスプレイのスリープ等）は 10 分を超えたときだけ通知し、戻ったら改めて 90 秒の窓で見る。共有中に画面ごと消えた（ログイン切れ等）ときも通知する |
| `components/local-ai-settings.tsx` | 設定タブ「端末内 AI」：利用可否・動作要件・モデルダウンロード |
| `app/local-ai-check/page.tsx` | ログイン不要の動作確認ページ。DB に保存しない。機種チェックと 1 枚解析（所要時間・判定・生出力） |
| `app/privacy/page.tsx`・`app/privacy/en/page.tsx` | プライバシーポリシー（日・英） |
| `app/terms/page.tsx`・`app/terms/en/page.tsx` | 利用規約（日・英） |
| `lib/weekly-report.ts`・`app/api/weekly-report/{cron,test}/route.ts` | 週次レポート配信（Resend メール / Slack Webhook）。AI コメントは廃止（`aiComment` は常に `null`）。本文には集計値に加え、脱線先の活動名上位 3 件（`lib/log-stats.ts` の `topDistractions`）が載る |
| `lib/translations/ja.ts`・`en.ts` | UI 文言。`en.ts` は `Record<TranslationKey, string>` で型拘束されており、片方だけの追加・削除はビルドエラー |
| `hooks/use-supabase-data.ts`・`lib/supabase.ts` | Supabase の読み書き。`user_settings` は列を明示して読む（`gemini_*` は読まない）。設定の取得に失敗したまま（`settingsLoadFailed`）の間は `updateSettings` が保存を拒む（JSON 列を既定値で上書きしないため。`failureCause: "settings_unknown"`）。`auto_sync_toggl` 列は共用 DB に無いので送らない |
| `lib/login-providers.ts` | ログインの方法（Google・Apple）の決まり（純関数。2026-12-12）。「Appleでサインイン」のボタンは、Supabase の側で Apple のログインが有効なときだけ出す（公開の設定 `GET /auth/v1/settings` を公開用のキーで読む。読めないときは出さない。デスクトップ版と同じ決まり）。Google カレンダーに使うのは、Google で入ったセッションの `provider_token` だけ（Apple で入ったセッションのものは Apple のトークンなので、Google に送らない。最後に押した方法を、このブラウザの `localStorage` の `flownudge:login-with` に覚える）。Apple だけで入った人には「Google でログインし直す」と案内しない（結び付けるまで別のアカウントになる）。Apple から受け取ったお名前は画面に出さない（プライバシーポリシー 1-1-2）。結び付けは Web 版には無い（デスクトップ版の設定でする） |

削除済み（復活させない）：`app/api/analyze-screenshot/`、`app/api/generate-daily-report/`、`app/api/generate-summary-report/`、`components/gemini-api-settings.tsx`、`scripts/create-storage-bucket.sql`、`components/capture-settings.tsx`（未使用・文言ハードコード）。

## セットアップ

pnpm はインストールされていない。依存は `focus-guardian/` で次のコマンドで入れる（ロックファイルは変更しない）。

```bash
npx -y pnpm@9 install --frozen-lockfile
```

- `node_modules/.bin/*` はシェルスクリプトなので、`node node_modules/.bin/tsc` ではなく `./node_modules/.bin/tsc` のように直接実行する。
- `package.json` / `pnpm-lock.yaml` は変更しない。

開発サーバー（ログイン不要の確認なら Supabase はダミー値でよい）：

```bash
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder ./node_modules/.bin/next dev -p 3000
```

## 検証コマンド（`focus-guardian/` で実行。変更後は全部通すこと）

1. 型チェック

   ```bash
   ./node_modules/.bin/tsc --noEmit -p tsconfig.json
   ```

   既知のエラーは **27 件で、すべてデバッグ系ファイル**（`app/debug/page.tsx` 24 件、`app/api/debug/supabase-test/route.ts` 1 件、`hooks/use-screen-capture.ts` 1 件、`lib/debug-utils.ts` 1 件）。
   **これ以外のファイルでエラーが出たら失敗。** `next.config.mjs` が `ignoreBuildErrors: true` なので、ビルドが通っても型エラーは見逃される。

2. 本番ビルド

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder ./node_modules/.bin/next build
   ```

   `tsc` と `next build` は `tsconfig.tsbuildinfo` を共有するので並列に走らせない。

3. 秘密情報スキャン（出力が空であること）

   ```bash
   grep -rl "SERVICE_ROLE\|CRON_SECRET" .next/static/
   ```

4. 翻訳キーの件数一致（ja と en が同数であること。現在 609）

   ```bash
   grep -cE "^  [A-Za-z0-9_]+:" lib/translations/ja.ts lib/translations/en.ts
   ```

5. 単体テスト（Node 組み込みの node:test。偽の LanguageModel・偽の Supabase で動き、実モデル・実 DB には触らない）

   ```bash
   node --test lib/*.test.ts
   ```

6. 外部 LLM の呼び出しが無いこと（出力が空であること）

   ```bash
   grep -rnE "generativelanguage|api\.openai|api\.anthropic|aiplatform" app components hooks lib --include='*.ts' --include='*.tsx' | grep -v '\.test\.ts'
   ```

DB の列が実在するかは、anon キーでの `GET <SUPABASE_URL>/rest/v1/user_settings?select=<列名>&limit=0`（読み取りのみ。200 なら有り、400 なら無し）で確かめられる。

## 禁止事項

- **`git push` しない。**
- **Supabase へ書き込む操作・マイグレーションをしない**（本番と共用。SQL の実行、テーブル・列の変更、データの書き換えを含む）。
- **削除済みの `analyze-screenshot` と `gemini-api-settings.tsx` を復活させない**（`sub` を取り込むときの衝突でも削除を維持する）。
- **外部 LLM API を呼ぶコードを足さない**（Gemini / Gemma / OpenAI / Anthropic などをサーバー・クライアントのどちらからも呼ばない。推論は `lib/local-ai.ts` 経由の端末内のみ）。
- **プライバシーポリシー・利用規約の記述は実装と一致させる。** 端末外に出るデータ・委託先・保存内容に関わるコードを変えたら、日英の `app/privacy/` と `app/terms/` を同じ変更で直す。

## その他の規約

- UI 文言は `lib/translations/ja.ts` と `en.ts` の両方に追加する（ハードコード禁止）。
- 解析ループ（`components/work-log-panel.tsx`）に `alert()` / `confirm()` を入れない（メインスレッドを止めてキャプチャが止まる）。
- コミットメッセージは日本語で、症状 → 根因 → 修正の順に書く。
