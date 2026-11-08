# 端末内 AI（ローカル動作版）の設計メモ

2026-09-15 に `sub` ブランチから分岐した **ローカル動作版**（ブランチ `local`）の説明。
画面解析・まとめレポート・日報の推論をすべて **Chrome 組み込みの Prompt API（Gemini Nano）** で行い、
スクリーンショットや画面由来のテキストを端末の外へ出さない。

## 何が変わったか（`sub@5b6c9b4` 比）

| 項目 | 旧（クラウド版） | ローカル動作版 |
|---|---|---|
| 画面解析 | 縮小 JPEG を `/api/analyze-screenshot` 経由でユーザーの Gemini API キーで Google へ送信 | `lib/local-ai.ts` → `LanguageModel.prompt([image, text])` をブラウザ内で実行 |
| まとめレポート・日報 | `/api/generate-*-report` で Gemma（無料枠）へ | `lib/local-reports.ts` で端末内生成。失敗時はログからの機械的レポート |
| 週次レポートの AI コメント | cron が `user_settings.gemini_api_key` で Gemma を呼ぶ | 廃止（`aiComment` は常に `null`。本文の内容は下の「端末外に出るデータ」を参照） |
| API キー | 設定画面で入力し `user_settings.gemini_api_key` に保存 | 不要。UI・型・SELECT から撤去（DB 列は旧版との共用のため残置） |
| モデル選択 | `gemini_model` を設定画面で選択 | 不要 |
| 設定タブ | 「Gemini API」 | 「端末内 AI」（`components/local-ai-settings.tsx`）: 利用可否・要件・モデルダウンロード |

削除したファイル: `app/api/analyze-screenshot/`, `app/api/generate-daily-report/`, `app/api/generate-summary-report/`,
`components/gemini-api-settings.tsx`, `scripts/create-storage-bucket.sql`。

## 端末外に出るデータ（プライバシーポリシーの根拠）

- 出ない: 画面の画像、画面上の文字・内容、解析プロンプト
- 出る（Supabase・本人のみアクセス可）: 解析結果のテキスト（activity / category / work_category / details 40字 / applications / focus_score）、
  予定作業名、ユーザー設定、Toggl 資格情報
- 週次配信（任意。利用者が設定でオンにした場合のみ）: 合計作業時間・平均集中度・生産的ログの割合・脱線回数・主な脱線先の活動名（上位 3 件。`lib/log-stats.ts` の `topDistractions`）・作業種類ごとの時間を、登録メールアドレス宛（Resend 経由）または利用者が登録した Slack Incoming Webhook へ送る。画像や作業ログの要約文（details）は載せない

## 動作要件（Chrome の仕様。`developer.chrome.com/docs/ai/prompt-api`）

- デスクトップ版 Chrome 138 以降（Windows 10/11・macOS 13+・Linux・Chromebook Plus）
- Chrome プロファイルのあるドライブに 22 GB 以上の空き
- GPU VRAM 4 GB 超、または RAM 16 GB 以上＋CPU 4 コア以上
- 初回のみモデルのダウンロード（従量制でない回線）

非対応環境では「解析開始」が無効になり、設定 > 端末内 AI に理由と要件を表示する。

## 主要モジュール

- `types/prompt-api.d.ts` — Prompt API の最小型定義（グローバル `LanguageModel`）
- `lib/local-ai.ts` — 利用可否の購読、ダウンロード、推論の直列化（同時に 1 推論）、JSON 抽出
- `hooks/use-local-ai.ts` — React から状態を購読
- `lib/analysis-prompt.ts` — 解析プロンプト・JSON Schema・応答の正規化（旧サーバールートの純関数化）。動画・SNS・買い物サイトのコード側確定（`detectLeisureSite`）
- `lib/report-builders.ts` — レポート/日報のプロンプト・スキーマ・フォールバック・正規化
- `lib/local-reports.ts` — レポート/日報の端末内生成
- `lib/local-analysis.ts` — 画面解析の 2 段目（予定作業との照合を文字だけで確認。1 段目で脱線ではないと出た回のみ）

## 既知の制約・今後

- Gemini Nano は小型モデルのため、Gemini 3.5 Flash-Lite より判定が粗い可能性がある。ドッグフーディングで旧ログと突き合わせる
- 実測（2026-10-06、Chrome 154・Gemini Nano、`/local-ai-check` に公開ページの画像を入力）:
  - 動画・SNS・買い物サイト（YouTube／Amazon／楽天）は予定作業の有無にかかわらず毎回脱線。モデルが誤っても `detectLeisureSite` がコード側で確定する（ユーザー定義ルールが無いとき）
  - 予定作業そのものが買い物・動画などのとき（例：予定「go back home, shopping」）は、そのサイトを脱線にしない。プロンプトの但し書きだけでは Nano が守らなかったため、コード側（`isPlannedLeisure`）で確定する（実画面テストで Amazon が 7 回とも誤アラートになった件への対策。修正後の実モデル確認 13/13）
  - 予定作業どおりの作業（コード・開発ドキュメント・FlowNudge 自身の画面）を脱線と誤る率は低い（MDN で 1/8 程度）
  - **別業務の見逃しは残る**：予定「経理の請求書処理」で開発ドキュメントを見ている画面は約半数、予定「flownudge の開発」で請求書ソフトの紹介ページは半数以上を見逃した。2 段目は「迷ったら脱線にしない」側に倒しているため（実画面テストで誤アラートが出たことへの対策）。1 段目の要約に「画面に見える内容だけを書く」指示を足す案は、24 回ずつの比較で差が出なかったため採用していない
- 1 回の判定は画像 1 枚で約 10 秒（2 段目を含む）
- 英語 UI：1 段目のプロンプトが日本語のため、末尾に英語で書く念押しを入れて英語で答えさせている。予定作業と別業務の見逃しは日本語 UI より多かった（予定「Accounting: invoice processing」でコード編集の画面を 4 回中 3 回見逃した。2026-10-06）。2 段目は 2026-11-08 に英語の指示文にしたが、実モデルでの再確認はまだ。まとめレポート・日報のプロンプトは日本語のまま（同じ対策が効く可能性がある）
- 2026-11-08 の徹底レビューでの変更（いずれも純関数の単体テストで確認。実モデルでの再確認はこのセッションの外で行う）:
  - 英語 UI の 2 段目（予定作業との照合）は、指示文も英語で書くようにした（`buildTaskMatchPrompt({ lang: "en" })`）。日英の材料が混ざって見逃しが多かった件への対策。**実モデル未確認**
  - 予定作業の「同じ種類の活動」の語を、買い物・動画・SNS・掲示板と言い切れるものだけに絞った（「資料まとめ」「ブログ投稿」「映像検査」「buyer」で 5ch・X・YouTube・Amazon が 「予定どおり」になっていた）
  - X (Twitter) は単独の語としてだけ見る（「Browsing X」は拾い、X線・X軸・Mac OS X・X Window は拾わない）。Facebook/Instagram の業務ツール（Ads Manager 等）は除く
  - 「FlowNudge のコード編集」は FlowNudge の画面とみなさない（活動名が「FlowNudge の画面」等のときだけ）
  - 脱線と判定した回の一致度（集中度）は 0.3 以下に揃える。サイトで確定した回は作業種類も「娯楽」「業務以外のSNS」に揃える
  - 雛形の書き写し判定は、プロンプト固有の言い回しだけで見る（「一覧から」「例：」を含む普通の要約を捨てていた）
  - JSON の取り出しは、最初の `{` から対応する `}` までを先に読む（後ろに余分な `}` が付くと最後の項目が落ちていた）
  - 作業ログの組み立てを `lib/log-entry.ts` に切り出し、脱線の重さ（`severity`）を一致度から付ける（以前は常に「低」表示だった）
- 推論はページのメインスレッド外（ブラウザ側）で走るが、1 回あたり数秒かかる。差分スキップ（2%）と再入ガードは旧版のまま
- `distraction_check` は旧版同様 DB に保存されない（`lib/supabase.ts` の insert で除外）。PMF 指標に必要なら列追加が要る
- `tesseract.js` は未使用のまま package.json に残る（pnpm 不在のためロックファイルを更新できない）

## 動かし方

### A. 端末内 AI だけ試す（ログイン不要・5 分）

1. 依存を入れる（初回のみ。ロックファイルは変更しない）

   ```bash
   npx -y pnpm@9 install --frozen-lockfile
   ```

2. 開発サーバーを起動（Supabase はダミー値でよい）

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder ./node_modules/.bin/next dev -p 3000
   ```

3. Chrome で `http://localhost:3000/local-ai-check` を開く
4. 「モデルをダウンロード」→ 完了後「画面を1回キャプチャして解析」。所要時間・判定・モデルの生出力が出る

`/local-ai-check` は DB に何も保存せず秘密情報も表示しないため、本番・プレビューでも公開してよい（テスターの機種確認に使える）。

### B. アプリ本体を動かす（ログインあり）

1. `focus-guardian/.env.local` を作る（`.gitignore` 済み）。値は Vercel のプロジェクト設定 > Environment Variables と同じもの

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
   ```

2. Supabase ダッシュボード > Authentication > URL Configuration の Redirect URLs に
   `http://localhost:3000/**` が入っていることを確認（無いとログイン後に本番 URL へ飛ばされる）
3. `./node_modules/.bin/next dev -p 3000` → `http://localhost:3000` で Google ログイン
4. 設定 > 端末内 AI が「利用できます」になっていれば、作業ログタブの「解析開始」が押せる

### C. Vercel プレビュー

`local` ブランチを origin に push すると、Vercel が `sub` と同様にプレビューを自動ビルドする。
ログインまで通すには、プレビュー URL を Supabase の Redirect URLs に追加する必要がある。

## 旧版（sub）との関係

- `sub` の更新は `git merge origin/sub` で取り込む。衝突しやすいのは翻訳ファイル・プライバシーポリシー・
  削除済みの `analyze-screenshot` / `gemini-api-settings.tsx`（ローカル版では削除を維持する）
- Supabase は共用。`user_settings.gemini_api_key` / `gemini_model` 列は旧版が使うため残置
