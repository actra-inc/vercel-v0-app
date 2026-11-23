// lib/analysis-prompt.ts の純関数テスト。
// 依存追加禁止のため Node 組み込みの node:test + node:assert/strict を使う。
// 実行: node --experimental-strip-types --test lib/analysis-prompt.test.ts
import { test } from "node:test"
import assert from "node:assert/strict"
import {
  buildAnalysisPrompt,
  normalizeAnalysis,
  DEFAULT_CATEGORY_NAMES,
  type NormalizeContext,
  needsTaskMatchCheck,
  buildTaskMatchPrompt,
  parseTaskMatchAnswer,
  applyTaskMismatch,
  detectLeisureSite,
  isUnusableAnalysis,
  isFlowNudgeScreen,
} from "./analysis-prompt.ts"

function baseCtx(overrides: Partial<NormalizeContext> = {}): NormalizeContext {
  return {
    currentTask: "資料作成",
    categories: DEFAULT_CATEGORY_NAMES,
    fallbackDetails: "FALLBACK_DETAILS",
    fallbackActivity: "FALLBACK_ACTIVITY",
    reasonLowAlignment: "REASON_LOW_ALIGNMENT",
    reasonUnknown: "REASON_UNKNOWN",
    ...overrides,
  }
}

// ---- task_alignment / confidence の数値解釈（H-4） ----

test("task_alignment: 0 は 0.5 に化けない", () => {
  const r = normalizeAnalysis({ distraction_check: { task_alignment: 0, is_distracted: false } }, baseCtx())
  assert.equal(r.distraction_check.task_alignment, 0)
  assert.equal(r.focus_score, 0)
})

test('task_alignment: 文字列 "0.1" を数値として解釈する', () => {
  const r = normalizeAnalysis({ distraction_check: { task_alignment: "0.1", is_distracted: false } }, baseCtx())
  assert.equal(r.distraction_check.task_alignment, 0.1)
})

test("task_alignment: 10 は 0〜100 スケールとみなして /100 する", () => {
  const r = normalizeAnalysis({ distraction_check: { task_alignment: 10, is_distracted: false } }, baseCtx())
  assert.equal(r.distraction_check.task_alignment, 0.1)
})

test("task_alignment: 80 は 0.8 になる", () => {
  const r = normalizeAnalysis({ distraction_check: { task_alignment: 80, is_distracted: false } }, baseCtx())
  assert.equal(r.distraction_check.task_alignment, 0.8)
})

test('task_alignment: "80%" は 0.8 になる', () => {
  const r = normalizeAnalysis({ distraction_check: { task_alignment: "80%", is_distracted: false } }, baseCtx())
  assert.equal(r.distraction_check.task_alignment, 0.8)
})

test("task_alignment: -1 は 0 にクランプされる", () => {
  const r = normalizeAnalysis({ distraction_check: { task_alignment: -1, is_distracted: false } }, baseCtx())
  assert.equal(r.distraction_check.task_alignment, 0)
})

test("task_alignment: 2 は 1 より大きいので /100 され 0〜1 に収まる", () => {
  const r = normalizeAnalysis({ distraction_check: { task_alignment: 2, is_distracted: false } }, baseCtx())
  assert.ok(r.distraction_check.task_alignment >= 0 && r.distraction_check.task_alignment <= 1)
  assert.equal(r.distraction_check.task_alignment, 0.02)
})

test("task_alignment: NaN は既定値 0.5 になる", () => {
  const r = normalizeAnalysis({ distraction_check: { task_alignment: NaN, is_distracted: false } }, baseCtx())
  assert.equal(r.distraction_check.task_alignment, 0.5)
})

test("task_alignment: 欠落時は既定値 0.5 になる", () => {
  const r = normalizeAnalysis({ distraction_check: { is_distracted: false } }, baseCtx())
  assert.equal(r.distraction_check.task_alignment, 0.5)
})

test("confidence: 0 は 0.5 に化けない", () => {
  const r = normalizeAnalysis({ confidence: 0, distraction_check: { is_distracted: false, task_alignment: 0.9 } }, baseCtx())
  assert.equal(r.confidence, 0)
})

test('confidence: 文字列 "0.1" を数値として解釈する', () => {
  const r = normalizeAnalysis({ confidence: "0.1", distraction_check: { is_distracted: false, task_alignment: 0.9 } }, baseCtx())
  assert.equal(r.confidence, 10)
})

test("confidence: 80 は 0〜100 スケールとみなして 80 になる（0.8 * 100）", () => {
  const r = normalizeAnalysis({ confidence: 80, distraction_check: { is_distracted: false, task_alignment: 0.9 } }, baseCtx())
  assert.equal(r.confidence, 80)
})

test('confidence: "80%" は 80 になる', () => {
  const r = normalizeAnalysis({ confidence: "80%", distraction_check: { is_distracted: false, task_alignment: 0.9 } }, baseCtx())
  assert.equal(r.confidence, 80)
})

test("confidence: -1 は 0 にクランプされる", () => {
  const r = normalizeAnalysis({ confidence: -1, distraction_check: { is_distracted: false, task_alignment: 0.9 } }, baseCtx())
  assert.equal(r.confidence, 0)
})

test("confidence: NaN・欠落は既定値 0.5(=50) になる", () => {
  const r1 = normalizeAnalysis({ confidence: NaN, distraction_check: { is_distracted: false, task_alignment: 0.9 } }, baseCtx())
  const r2 = normalizeAnalysis({ distraction_check: { is_distracted: false, task_alignment: 0.9 } }, baseCtx())
  assert.equal(r1.confidence, 50)
  assert.equal(r2.confidence, 50)
})

// ---- work_category のフォールバック（H-3） ----

test("work_category: 一覧外なら「未分類」に落ちる", () => {
  const r = normalizeAnalysis(
    { work_category: "フォト編集", distraction_check: { is_distracted: false, task_alignment: 0.9 } },
    baseCtx(),
  )
  assert.equal(r.work_category, "未分類")
})

test("work_category: 前後に空白があってもマッチする", () => {
  const r = normalizeAnalysis(
    { work_category: " リサーチ ", distraction_check: { is_distracted: false, task_alignment: 0.9 } },
    baseCtx(),
  )
  assert.equal(r.work_category, "リサーチ")
})

test("work_category: 大文字小文字の違いを無視してマッチし、一覧の表記で返す", () => {
  const r = normalizeAnalysis(
    { work_category: "research", distraction_check: { is_distracted: false, task_alignment: 0.9 } },
    baseCtx({ categories: ["Research", "Other"] }),
  )
  assert.equal(r.work_category, "Research")
})

test("work_category: ctx.categories が空配列でも「未分類」に落ちる（末尾を拾わない）", () => {
  const r = normalizeAnalysis(
    { work_category: "リサーチ", distraction_check: { is_distracted: false, task_alignment: 0.9 } },
    baseCtx({ categories: [] }),
  )
  assert.equal(r.work_category, "未分類")
})

test("work_category: 一覧の末尾（ユーザー追加カテゴリ）を無条件に拾わない", () => {
  const r = normalizeAnalysis(
    { work_category: "存在しないカテゴリ", distraction_check: { is_distracted: false, task_alignment: 0.9 } },
    baseCtx({ categories: ["リサーチ", "ユーザーが追加した新カテゴリ"] }),
  )
  assert.equal(r.work_category, "未分類")
})

// ---- 判定の優先順位（H-5 / H-6） ----

test("(a) hasUserRules: true + is_distracted: false + task_alignment: 0.1 → distracted にならない", () => {
  const r = normalizeAnalysis(
    { category: "productive", distraction_check: { is_distracted: false, task_alignment: 0.1, reason: "" } },
    baseCtx({ hasUserRules: true }),
  )
  assert.equal(r.distraction_check.is_distracted, false)
  assert.equal(r.category, "productive")
})

test("(b) hasUserRules なし + is_distracted: true → distracted になる", () => {
  const r = normalizeAnalysis(
    { category: "neutral", distraction_check: { is_distracted: true, task_alignment: 0.9, reason: "SNS" } },
    baseCtx(),
  )
  assert.equal(r.distraction_check.is_distracted, true)
  assert.equal(r.category, "distracted")
})

test("(c) is_distracted を返さない + currentTask あり + task_alignment: 0.1 → distracted になる（閾値補完）", () => {
  const r = normalizeAnalysis({ distraction_check: { task_alignment: 0.1, reason: "" } }, baseCtx({ currentTask: "資料作成" }))
  assert.equal(r.distraction_check.is_distracted, true)
  assert.equal(r.category, "distracted")
})

test("(d) currentTask が空文字なら、is_distracted 欠落 + task_alignment 低くても強制 distracted が立たない", () => {
  const r = normalizeAnalysis({ distraction_check: { task_alignment: 0.1, reason: "" } }, baseCtx({ currentTask: "" }))
  assert.equal(r.distraction_check.is_distracted, false)
})

test("is_distracted が \"true\" / \"false\" の文字列なら真偽値として読み、それ以外の文字列は閾値補完の扱いになる", () => {
  // 2026-10-22: Nano が "true" を文字列で返す回があり、以前は無視して閾値補完していた（SNS 等が脱線にならない一因）
  const asTrue = normalizeAnalysis({ distraction_check: { is_distracted: "true", task_alignment: 0.9 } }, baseCtx({ currentTask: "資料作成" }))
  assert.equal(asTrue.distraction_check.is_distracted, true)
  const asFalse = normalizeAnalysis({ distraction_check: { is_distracted: " FALSE ", task_alignment: 0.1 } }, baseCtx({ currentTask: "資料作成" }))
  assert.equal(asFalse.distraction_check.is_distracted, false)
  const other = normalizeAnalysis({ distraction_check: { is_distracted: "不明", task_alignment: 0.9 } }, baseCtx({ currentTask: "資料作成" }))
  // task_alignment が高いので閾値補完では distracted にならない
  assert.equal(other.distraction_check.is_distracted, false)
})

// ---- category と is_distracted の整合、reason の空文字フォールバック ----

test("強制 distracted のとき category も distracted になる", () => {
  const r = normalizeAnalysis(
    { category: "productive", distraction_check: { task_alignment: 0.1 } },
    baseCtx({ currentTask: "資料作成" }),
  )
  assert.equal(r.distraction_check.is_distracted, true)
  assert.equal(r.category, "distracted")
})

test("強制 distracted のとき reason が空文字のままにならない（reasonLowAlignment にフォールバック）", () => {
  const r = normalizeAnalysis(
    { distraction_check: { task_alignment: 0.1, reason: "" } },
    baseCtx({ currentTask: "資料作成", reasonLowAlignment: "REASON_LOW_ALIGNMENT" }),
  )
  assert.equal(r.distraction_check.reason, "REASON_LOW_ALIGNMENT")
})

test("distraction_check 自体が無いときも reason が reasonUnknown にフォールバックする", () => {
  const r = normalizeAnalysis({}, baseCtx({ currentTask: "", reasonUnknown: "REASON_UNKNOWN" }))
  assert.equal(r.distraction_check.reason, "REASON_UNKNOWN")
  assert.equal(r.distraction_check.is_distracted, false)
})

// ---- buildAnalysisPrompt ----

test("buildAnalysisPrompt: 優先順位が番号付きで入っている", () => {
  const prompt = buildAnalysisPrompt({ currentTask: "資料作成", categories: DEFAULT_CATEGORY_NAMES, userRules: [], multiScreen: false, lang: "ja" })
  assert.ok(prompt.includes("1. "))
  assert.ok(prompt.includes("2. "))
  assert.ok(prompt.includes("3. "))
})

test("buildAnalysisPrompt: 閾値 0.35 の文字列が含まれない", () => {
  const prompt = buildAnalysisPrompt({ currentTask: "資料作成", categories: DEFAULT_CATEGORY_NAMES, userRules: [], multiScreen: false, lang: "ja" })
  assert.ok(!prompt.includes("0.35"))
})

test("buildAnalysisPrompt: currentTask が空なら「未設定」が入る", () => {
  const prompt = buildAnalysisPrompt({ currentTask: "", categories: DEFAULT_CATEGORY_NAMES, userRules: [], multiScreen: false, lang: "ja" })
  assert.ok(prompt.includes('"未設定"'))
})

test("buildAnalysisPrompt: userRules が0件でもルールの行が追加されない（プロンプトが膨らまない）", () => {
  const withRules = buildAnalysisPrompt({
    currentTask: "資料作成",
    categories: DEFAULT_CATEGORY_NAMES,
    userRules: ["Amazonは出品作業なので作業中扱い"],
    multiScreen: false,
    lang: "ja",
  })
  const withoutRules = buildAnalysisPrompt({
    currentTask: "資料作成",
    categories: DEFAULT_CATEGORY_NAMES,
    userRules: [],
    multiScreen: false,
    lang: "ja",
  })
  assert.ok(withRules.includes("Amazonは出品作業なので作業中扱い"))
  assert.ok(!withoutRules.includes("Amazonは出品作業なので作業中扱い"))
  assert.ok(withoutRules.length < withRules.length)
})

// ---- 2026-10-05 実画面テストで見つかった不具合の回帰防止 ----

test("reason: モデルが is_distracted:false を明示して理由が空なら、「判定できませんでした」を入れない", () => {
  const r = normalizeAnalysis({ distraction_check: { is_distracted: false, reason: "", task_alignment: 0.9 } }, baseCtx())
  assert.equal(r.distraction_check.is_distracted, false)
  assert.equal(r.distraction_check.reason, "")
})

test("reason: モデルが is_distracted:true で理由が空なら、既定文（一致度が低い）を入れる", () => {
  const r = normalizeAnalysis({ distraction_check: { is_distracted: true, reason: "" } }, baseCtx())
  assert.equal(r.distraction_check.reason, "REASON_LOW_ALIGNMENT")
})

test("details: 既定の上限（40文字）を超えたら切り詰めて末尾に … を付ける", () => {
  const long = "あ".repeat(60)
  const r = normalizeAnalysis({ details: long }, baseCtx())
  assert.equal(Array.from(r.details).length, 40)
  assert.ok(r.details.endsWith("…"))
})

test("details: detailsMaxLength を指定するとその文字数まで許す（英語 UI 用）", () => {
  const s = "a".repeat(70)
  assert.equal(normalizeAnalysis({ details: s }, baseCtx({ detailsMaxLength: 80 })).details, s)
})

test("details: 絵文字（サロゲートペア）を途中で壊さない", () => {
  const r = normalizeAnalysis({ details: "😀".repeat(50) }, baseCtx())
  assert.equal(Array.from(r.details).length, 40)
  assert.ok(!r.details.includes("�"))
})

test("apps: 前後空白を除き、重複を落とし、最大5件にする", () => {
  const r = normalizeAnalysis({ apps: [" Chrome ", "Chrome", "YouTube", "", 3, "A", "B", "C", "D"] }, baseCtx())
  assert.deepEqual(r.applications, ["Chrome", "YouTube", "A", "B", "C"])
})

test("buildAnalysisPrompt: 予定作業と別の業務なら仕事でも脱線、という照合ルールが入っている", () => {
  const p = buildAnalysisPrompt({ currentTask: "経理の請求書処理", categories: DEFAULT_CATEGORY_NAMES, userRules: [], multiScreen: false, lang: "ja" })
  assert.match(p, /別の業務・別のテーマなら is_distracted は true/)
})

test("buildAnalysisPrompt: apps の例示に特定のアプリ名（VS Code など）を入れない（モデルが引きずられて捏造するため）", () => {
  const p = buildAnalysisPrompt({ currentTask: "", categories: DEFAULT_CATEGORY_NAMES, userRules: [], multiScreen: false, lang: "ja" })
  assert.ok(!/VS Code/.test(p))
  assert.match(p, /見えないものを推測で書かない/)
})

// ---- 2 段目：予定作業との照合 ----

const notDistracted = () =>
  normalizeAnalysis(
    { activity: "コード編集", category: "productive", details: "コードを閲覧", apps: ["GitHub"], distraction_check: { is_distracted: false, task_alignment: 1 } },
    baseCtx({ currentTask: "経理の請求書処理" }),
  )

test("needsTaskMatchCheck: 予定作業あり・脱線ではない、のときに確認する（ルールの有無では止めない）", () => {
  const r = notDistracted()
  assert.equal(needsTaskMatchCheck(r, "経理の請求書処理"), true)
  assert.equal(needsTaskMatchCheck(r, ""), false)
  assert.equal(needsTaskMatchCheck(r, "   "), false)
  assert.equal(needsTaskMatchCheck(applyTaskMismatch(r, "X"), "経理の請求書処理"), false)
})

test("buildTaskMatchPrompt: 予定作業・活動・要約・アプリ名と yes/no の指示が入る。ルール 0 件ならルール欄は出ない", () => {
  const p = buildTaskMatchPrompt({ currentTask: "経理の請求書処理", activity: "コード編集", details: "コードを閲覧", applications: ["GitHub"] })
  assert.match(p, /予定作業: "経理の請求書処理"/)
  assert.match(p, /画面の作業: コード編集（コードを閲覧）／使用アプリ: GitHub/)
  assert.match(p, /yes か no の1語だけ/)
  assert.ok(!/ユーザー定義の判定ルール/.test(p))
  const p2 = buildTaskMatchPrompt({ currentTask: "x", activity: "a", details: "d", applications: [], userRules: ["  ", ""] })
  assert.ok(!/ユーザー定義の判定ルール/.test(p2))
})

test("buildTaskMatchPrompt: ユーザー定義ルールがあれば本文が入り、ルール優先で yes と答える指示になる", () => {
  const p = buildTaskMatchPrompt({
    currentTask: "経理の請求書処理",
    activity: "コード編集",
    details: "コードを閲覧",
    applications: [],
    userRules: ["GitHub を見るのは仕事", " Slack の確認も仕事 "],
  })
  assert.match(p, /【ユーザー定義の判定ルール】次のルールに当てはまる場合は、ルールを優先して yes/)
  assert.match(p, /- GitHub を見るのは仕事\n- Slack の確認も仕事/)
})

test("parseTaskMatchAnswer: yes/no/はい/いいえ を読み、それ以外は null", () => {
  assert.equal(parseTaskMatchAnswer("yes"), true)
  assert.equal(parseTaskMatchAnswer(" Yes."), true)
  assert.equal(parseTaskMatchAnswer("はい"), true)
  assert.equal(parseTaskMatchAnswer("no"), false)
  assert.equal(parseTaskMatchAnswer("No, it is different"), false)
  assert.equal(parseTaskMatchAnswer("「いいえ」"), false)
  assert.equal(parseTaskMatchAnswer("わかりません"), null)
  assert.equal(parseTaskMatchAnswer(""), null)
})

test("applyTaskMismatch: 脱線に書き換え、一致度は 0.3 以下、理由は指定文", () => {
  const r = applyTaskMismatch(notDistracted(), "OFF_TASK")
  assert.equal(r.category, "distracted")
  assert.equal(r.distraction_check.is_distracted, true)
  assert.equal(r.distraction_check.task_alignment, 0.3)
  assert.equal(r.focus_score, 30)
  assert.equal(r.distraction_check.reason, "OFF_TASK")
  assert.equal(r.activity, "コード編集")
})

// ---- 2026-10-05 実画面テストの誤アラート（要約が一般的なだけで no）への対策 ----

test("buildTaskMatchPrompt: 迷ったら脱線にしない指示と、実データに基づく例 2 つが入る", () => {
  const p = buildTaskMatchPrompt({ currentTask: "x", activity: "a", details: "d", applications: [] })
  assert.match(p, /no と答えるのは、画面の作業が予定作業と明らかに別の業務・別のテーマだと分かる場合だけ/)
  assert.match(p, /予定作業と矛盾すると断定できない場合は yes/)
  assert.match(p, /例1: 予定作業「ac\)flownudgeのシステム調整」[\s\S]*→ 予定作業と矛盾しないので yes/)
  assert.match(p, /例2: 予定作業「経理の請求書処理」[\s\S]*→ 明らかに別の業務なので no/)
})

// 2026-10-06 実モデル確認：1 段目の誤った理由（「予定作業に関連」）に 2 段目が引きずられたため渡さない
test("buildTaskMatchPrompt: 1 段目の判断理由は入れない", () => {
  const p = buildTaskMatchPrompt({ currentTask: "x", activity: "a", details: "d", applications: [] })
  assert.ok(!/1 段目の判断理由/.test(p))
})

// ---- FlowNudge 自身の画面が「作業効率モニタリングシステム」と言い換えられる問題（2026-10-05） ----

test("buildAnalysisPrompt: 冒頭でシステム自身を名乗らず、FlowNudge の画面は脱線扱いにしないルールが入る", () => {
  const p = buildAnalysisPrompt({ currentTask: "x", categories: DEFAULT_CATEGORY_NAMES, userRules: [], multiScreen: false, lang: "ja" })
  assert.ok(!/作業効率モニタリングシステム/.test(p))
  assert.match(p, /FlowNudge（この集中支援アプリ[^）]*）が表示されているときは[\s\S]*それ自体は脱線扱いにしない/)
  assert.match(p, /^1\. /m); assert.match(p, /^2\. /m); assert.match(p, /^3\. /m); assert.match(p, /^4\. /m)
})

test("buildTaskMatchPrompt: FlowNudge の画面の確認は yes のルールが入る", () => {
  const p = buildTaskMatchPrompt({ currentTask: "x", activity: "a", details: "d", applications: [] })
  assert.match(p, /FlowNudge（この集中支援アプリ）の画面の確認であれば yes/)
})

// ---- 予定作業に関わらず脱線のサイトをコード側で確定する（2026-10-06 実モデル確認：Amazon を「関連」と誤答） ----

test("detectLeisureSite: apps・activity に動画・SNS・買い物サイトがあれば名前を返す", () => {
  assert.equal(detectLeisureSite({ apps: ["Chrome", "Amazon"], activity: "商品閲覧" }), "Amazon")
  assert.equal(detectLeisureSite({ apps: [], activity: "YouTubeで動画視聴" }), "YouTube")
  assert.equal(detectLeisureSite({ apps: ["楽天市場"] }), "楽天")
  assert.equal(detectLeisureSite({ apps: ["X (旧Twitter)"] }), "X (Twitter)")
})

test("detectLeisureSite: 業務でも使う名前（AWS・YouTube Studio・楽天銀行）や details だけの言及では反応しない", () => {
  assert.equal(detectLeisureSite({ apps: ["Amazon Web Services"], activity: "EC2 設定" }), null)
  assert.equal(detectLeisureSite({ apps: ["AWS Console (Amazon)"] }), null)
  assert.equal(detectLeisureSite({ apps: ["YouTube Studio"] }), null)
  assert.equal(detectLeisureSite({ apps: ["楽天銀行"] }), null)
  assert.equal(detectLeisureSite({ apps: ["VS Code"], activity: "コード編集", details: "YouTube API の実装" }), null)
  assert.equal(detectLeisureSite({}), null)
})

test("normalizeAnalysis: モデルが脱線ではないと答えても、Amazon の画面なら脱線・低い集中度・専用の理由になる", () => {
  const r = normalizeAnalysis(
    { activity: "商品閲覧", apps: ["Amazon"], distraction_check: { is_distracted: false, task_alignment: 0.7, reason: "予定作業に関連する可能性" } },
    baseCtx({ currentTask: "flownudgeのシステム調整", reasonLeisureSite: "REASON_LEISURE" }),
  )
  assert.equal(r.distraction_check.is_distracted, true)
  assert.ok(r.distraction_check.task_alignment <= 0.2)
  assert.ok(r.focus_score <= 20)
  assert.equal(r.distraction_check.reason, "REASON_LEISURE")
})

test("normalizeAnalysis: モデルも脱線と答えていればモデルの理由を残す。予定作業が未設定でも脱線になる", () => {
  const r = normalizeAnalysis(
    { activity: "動画視聴", apps: ["YouTube"], distraction_check: { is_distracted: true, task_alignment: 0.1, reason: "動画を視聴" } },
    baseCtx({ currentTask: "", reasonLeisureSite: "REASON_LEISURE" }),
  )
  assert.equal(r.distraction_check.is_distracted, true)
  assert.equal(r.distraction_check.reason, "動画を視聴")
})

test("normalizeAnalysis: ユーザー定義ルールがあるときはサイト判定を適用せず、モデルの判断（ルール込み）に従う", () => {
  const r = normalizeAnalysis(
    { activity: "講義動画", apps: ["YouTube"], distraction_check: { is_distracted: false, task_alignment: 0.8, reason: "ルールにより業務" } },
    baseCtx({ hasUserRules: true }),
  )
  assert.equal(r.distraction_check.is_distracted, false)
  assert.equal(r.distraction_check.reason, "ルールにより業務")
})

// ---- サイト判定の誤検知・見逃し（2026-10-06 レビュー指摘） ----

test("detectLeisureSite: x.com・5ch は語の境界で判定し、dropbox.com 等に反応しない", () => {
  for (const app of ["dropbox.com", "box.com", "fedex.com", "linux.com", "abc5ch"]) {
    assert.equal(detectLeisureSite({ apps: [app] }), null, app)
  }
  assert.equal(detectLeisureSite({ apps: ["x.com"] }), "X (Twitter)")
  assert.equal(detectLeisureSite({ apps: ["5ch"] }), "5ch")
})

test("detectLeisureSite: activity は閲覧・視聴・買い物の語と一緒のときだけ見る（業務の文脈は脱線にしない）", () => {
  assert.equal(detectLeisureSite({ apps: ["VS Code"], activity: "YouTube Data API の実装" }), null)
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "Amazon の請求書ダウンロード" }), null)
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "YouTubeで動画視聴" }), "YouTube")
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "Amazonで商品閲覧" }), "Amazon")
})

test("detectLeisureSite: FlowNudge の画面（過去ログに YouTube 等が並ぶ）では判定しない", () => {
  assert.equal(detectLeisureSite({ apps: ["FlowNudge", "YouTube"], activity: "FlowNudge の画面" }), null)
})

test("detectLeisureSite: 除外は要素ごと。AWS Console と Amazon.co.jp が並べば買い物として検出する", () => {
  assert.equal(detectLeisureSite({ apps: ["AWS Console", "Amazon.co.jp"] }), "Amazon")
  assert.equal(detectLeisureSite({ apps: ["Amazon Seller Central"] }), null)
})

test("normalizeAnalysis: モデルが脱線と答えて理由が空なら、一致度の文言ではなくサイト用の理由にする", () => {
  const r = normalizeAnalysis(
    { activity: "動画視聴", apps: ["YouTube"], distraction_check: { is_distracted: true, task_alignment: 0.1, reason: "" } },
    baseCtx({ currentTask: "", reasonLeisureSite: "REASON_LEISURE" }),
  )
  assert.equal(r.distraction_check.reason, "REASON_LEISURE")
})

test("buildAnalysisPrompt: FlowNudge の画面の書き方は出力言語に合わせる（英語 UI に日本語が混ざらない）", () => {
  const en = buildAnalysisPrompt({ currentTask: "x", categories: DEFAULT_CATEGORY_NAMES, userRules: [], lang: "en" } as any)
  assert.match(en, /「FlowNudge screen」/)
  assert.ok(!/「FlowNudge の画面」/.test(en))
  const ja = buildAnalysisPrompt({ currentTask: "x", categories: DEFAULT_CATEGORY_NAMES, userRules: [], lang: "ja" } as any)
  assert.match(ja, /「FlowNudge の画面」/)
})


// ---- 英語 UI（2026-10-06 実モデル確認：日本語で答える・作業種類の一覧を読めない） ----

test("buildAnalysisPrompt: 英語のときだけ末尾に英語で書く念押しが入る", () => {
  const en = buildAnalysisPrompt({ currentTask: "x", categories: DEFAULT_CATEGORY_NAMES, userRules: [], lang: "en" } as any)
  assert.match(en, /IMPORTANT: Write "activity", "details" and "reason" in English/)
  const ja = buildAnalysisPrompt({ currentTask: "x", categories: DEFAULT_CATEGORY_NAMES, userRules: [], lang: "ja" } as any)
  assert.ok(!/IMPORTANT/.test(ja))
})

test("normalizeAnalysis: 脱線ではない回に「娯楽」「業務以外のSNS」が付いたら未分類に戻す。脱線の回はそのまま", () => {
  const notDistracted = normalizeAnalysis(
    { activity: "Code editing", work_category: "業務以外のSNS", distraction_check: { is_distracted: false, task_alignment: 0.9 } },
    baseCtx(),
  )
  assert.equal(notDistracted.work_category, "未分類")
  const distracted = normalizeAnalysis(
    { activity: "動画視聴", apps: ["YouTube"], work_category: "娯楽", distraction_check: { is_distracted: true, task_alignment: 0.1 } },
    baseCtx(),
  )
  assert.equal(distracted.work_category, "娯楽")
  const research = normalizeAnalysis({ work_category: "リサーチ", distraction_check: { is_distracted: false, task_alignment: 0.9 } }, baseCtx())
  assert.equal(research.work_category, "リサーチ")
})

// ---- 予定作業そのものが買い物・動画などのとき（2026-10-06 実画面テスト：予定「go back home, shopping」で Amazon が 7 回とも脱線） ----

test("detectLeisureSite: 予定作業が同じ種類の活動・同じサイト名を指すときは脱線と確定しない", () => {
  const amazon = { apps: ["Amazon"], activity: "商品閲覧" }
  assert.equal(detectLeisureSite(amazon, "go back home, shopping"), null)
  assert.equal(detectLeisureSite(amazon, "日用品の買い物"), null)
  assert.equal(detectLeisureSite(amazon, "Amazonで備品を探す"), null)
  assert.equal(detectLeisureSite({ apps: ["YouTube"] }, "研修動画の視聴"), null)
  assert.equal(detectLeisureSite({ apps: ["Instagram"] }, "SNS 投稿の作成"), null)
})

test("detectLeisureSite: 種類が違う予定作業や仕事の予定作業では、従来どおり脱線と確定する", () => {
  assert.equal(detectLeisureSite({ apps: ["Amazon"] }, "ac)flownudgeのシステム調整"), "Amazon")
  assert.equal(detectLeisureSite({ apps: ["YouTube"] }, "go back home, shopping"), "YouTube")
  assert.equal(detectLeisureSite({ apps: ["YouTube"] }, "メール配信の設定"), "YouTube")
  assert.equal(detectLeisureSite({ apps: ["Amazon"] }, ""), "Amazon")
})

test("normalizeAnalysis: 予定作業が買い物なら、Amazon でもモデルの判断（脱線ではない）を残す", () => {
  const r = normalizeAnalysis(
    { activity: "商品閲覧", apps: ["Amazon"], distraction_check: { is_distracted: false, task_alignment: 0.9, reason: "予定どおりの買い物" } },
    baseCtx({ currentTask: "go back home, shopping", reasonLeisureSite: "REASON_LEISURE" }),
  )
  assert.equal(r.distraction_check.is_distracted, false)
  assert.equal(r.focus_score, 90)
})

test("buildAnalysisPrompt: 予定作業そのものが買い物などなら優先順位 2 を適用しない但し書きが入る", () => {
  const p = buildAnalysisPrompt({ currentTask: "x", categories: DEFAULT_CATEGORY_NAMES, userRules: [], lang: "ja" } as any)
  assert.match(p, /予定作業そのものがその種類の活動（例：予定作業が「買い物」で画面がショッピングサイト）なら2は適用せず/)
})

test("normalizeAnalysis: 予定作業が買い物なら、モデルが Amazon を脱線と答えても脱線にせず、矛盾する理由は残さない。2 段目も行わない", () => {
  const r = normalizeAnalysis(
    { activity: "商品閲覧", apps: ["楽天モバイル"], distraction_check: { is_distracted: true, task_alignment: 0.2, reason: "買い物サイトのため" } },
    baseCtx({ currentTask: "go back home, shopping" }),
  )
  assert.equal(r.distraction_check.is_distracted, false)
  assert.equal(r.distraction_check.reason, "")
  assert.ok(r.focus_score >= 80)
  assert.equal(needsTaskMatchCheck(r, "go back home, shopping"), false)
})

test("normalizeAnalysis: ユーザー定義ルールがあるときは、予定作業が買い物でもモデルの判断に従う", () => {
  const r = normalizeAnalysis(
    { activity: "商品閲覧", apps: ["Amazon"], distraction_check: { is_distracted: true, task_alignment: 0.2, reason: "R" } },
    baseCtx({ currentTask: "shopping", hasUserRules: true }),
  )
  assert.equal(r.distraction_check.is_distracted, true)
})

test("normalizeAnalysis: 脱線ではないのに category が distracted なら戻す（予定どおりの買い物は productive、他は neutral）", () => {
  const planned = normalizeAnalysis(
    { activity: "商品閲覧", apps: ["Amazon"], category: "distracted", distraction_check: { is_distracted: true, task_alignment: 0.2 } },
    baseCtx({ currentTask: "shopping" }),
  )
  assert.equal(planned.category, "productive")
  const other = normalizeAnalysis(
    { activity: "資料閲覧", apps: ["Chrome"], category: "distracted", distraction_check: { is_distracted: false, task_alignment: 0.6 } },
    baseCtx(),
  )
  assert.equal(other.category, "neutral")
})

// ---- 雛形の書き写し（2026-10-22 実画面：25 件中 23 件が「画面で行われている主な活動（20文字以内。例：…）」） ----

const GOOD = { activity: "SNS閲覧", apps: ["X"], details: "投稿を見ている", distraction_check: { is_distracted: true, reason: "SNS", task_alignment: 0.1 } }

test("isUnusableAnalysis: まともな応答は使える（is_distracted が文字列の true/false でもよい）", () => {
  assert.equal(isUnusableAnalysis(GOOD), false)
  assert.equal(isUnusableAnalysis({ ...GOOD, distraction_check: { ...GOOD.distraction_check, is_distracted: "false" } }), false)
})

test("isUnusableAnalysis: 説明文の書き写し・雛形の null・真偽値でない・活動名なしは使えない", () => {
  assert.equal(isUnusableAnalysis({ ...GOOD, activity: "画面で行われている主な活動（20文字以内。例：「コード編集」）" }), true)
  assert.equal(isUnusableAnalysis({ ...GOOD, details: "画面の内容を自分の言葉で簡潔に説明（40文字以内。…）" }), true)
  assert.equal(isUnusableAnalysis({ ...GOOD, distraction_check: { ...GOOD.distraction_check, is_distracted: "true/false" } }), true)
  assert.equal(isUnusableAnalysis({ ...GOOD, distraction_check: { ...GOOD.distraction_check, is_distracted: null } }), true)
  assert.equal(isUnusableAnalysis({ ...GOOD, activity: null }), true)
  assert.equal(isUnusableAnalysis({ ...GOOD, activity: "  " }), true)
  assert.equal(isUnusableAnalysis(null), true)
})

test("buildAnalysisPrompt: 回答の雛形は値が null で、各項目の説明は雛形の外に書く", () => {
  const p = buildAnalysisPrompt({ currentTask: "x", categories: DEFAULT_CATEGORY_NAMES, userRules: [], lang: "ja" } as any)
  assert.match(p, /\{"activity": null, "category": null/)
  assert.match(p, /"is_distracted": null/)
  assert.match(p, /各項目の書き方：/)
  assert.ok(!/"activity": "画面で行われている/.test(p))
})

test("detectLeisureSite: apps が「X」だけ、activity が「Xのタイムライン閲覧」でも X と判定する。Xcode・XD は除く", () => {
  assert.equal(detectLeisureSite({ apps: ["X"] }), "X (Twitter)")
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "Xのタイムライン閲覧" }), "X (Twitter)")
  assert.equal(detectLeisureSite({ apps: ["Xcode"] }), null)
  assert.equal(detectLeisureSite({ apps: ["Adobe XD"] }), null)
  assert.equal(detectLeisureSite({ apps: ["XD"] }), null)
})

// ---- X の画面をサイト名なしで書く回（2026-11-04 実モデル確認：NHKニュースの X アカウント） ----

test("detectLeisureSite: activity「SNS閲覧」や、details の「公式Twitterページを閲覧」を拾う", () => {
  assert.equal(detectLeisureSite({ apps: ["NHKニュース"], activity: "SNS閲覧" }), "SNS")
  assert.equal(detectLeisureSite({ apps: ["NHKニュース"], activity: "ニュース閲覧", details: "NHKニュースの公式Twitterページを閲覧している。" }), "X (Twitter)")
  assert.equal(detectLeisureSite({ apps: ["NHK"], activity: "情報収集", details: "NHKニュースのSNSアカウントの投稿を見ている。" }), "SNS")
})

test("detectLeisureSite: details の業務の文脈（API・実装・運用・広告など）や、閲覧の語が無い文は拾わない", () => {
  assert.equal(detectLeisureSite({ apps: ["VS Code"], activity: "コード編集", details: "YouTube Data API を見ながら実装している。" }), null)
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "資料作成", details: "SNS運用の報告資料を見て修正している。" }), null)
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "資料作成", details: "Instagram のキャンペーン案を作っている。" }), null)
  assert.equal(detectLeisureSite({ apps: ["Slack"], activity: "チャット", details: "チームと SNS の話をしている。" }), null)
})

// 「X のロゴ」等の見分け方をプロンプトに足すと、FlowNudge の画面を「X の投稿を閲覧」と読み違えた（2026-11-04、2 回中 1 回）。
// 足さない版では X の画面 4/4・読み違い 0 だったため、見分け方は入れない
test("buildAnalysisPrompt: SNS の見分け方（X のロゴ等）は入れない（読み違いを招くため）", () => {
  const p = buildAnalysisPrompt({ currentTask: "x", categories: DEFAULT_CATEGORY_NAMES, userRules: [], lang: "ja" } as any)
  assert.ok(!/X のロゴ/.test(p))
})

// ---- FlowNudge 自身の画面と、タブの見出しへの写り込み（2026-11-04 実モデル確認） ----

test("isFlowNudgeScreen: 活動名に FlowNudge、またはアプリが FlowNudge だけのとき。X と並ぶだけなら違う", () => {
  assert.equal(isFlowNudgeScreen({ apps: ["FlowNudge"], activity: "画面閲覧" }), true)
  assert.equal(isFlowNudgeScreen({ apps: ["Chrome"], activity: "FlowNudge の画面" }), true)
  assert.equal(isFlowNudgeScreen({ apps: ["FlowNudge", "X"], activity: "SNS閲覧" }), false)
  assert.equal(isFlowNudgeScreen({ apps: [], activity: "画面閲覧" }), false)
})

test("detectLeisureSite: タブの見出しに FlowNudge が写り込んでいても、X が並んでいれば X と判定する", () => {
  assert.equal(detectLeisureSite({ apps: ["FlowNudge", "X"], activity: "SNS閲覧" }), "X (Twitter)")
})

test("normalizeAnalysis: FlowNudge だけの画面はモデルが脱線と答えても脱線にせず、2 段目も行わない", () => {
  const r = normalizeAnalysis(
    { activity: "画面閲覧", apps: ["FlowNudge"], distraction_check: { is_distracted: true, task_alignment: 0.2, reason: "別の作業" } },
    baseCtx({ currentTask: "unb)work" }),
  )
  assert.equal(r.distraction_check.is_distracted, false)
  assert.equal(r.distraction_check.reason, "")
  assert.equal(needsTaskMatchCheck(r, "unb)work"), false)
})

// ---- 2026-11-08 徹底レビューでの修正 ----

test("detectLeisureSite: 「X線画像を閲覧」「X-ray」は X (Twitter) ではない（医療の文脈）。「Xのタイムライン閲覧」は従来どおり", () => {
  assert.equal(detectLeisureSite({ apps: ["PACS"], activity: "X線画像を閲覧" }), null)
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "X-ray images viewing" }), null)
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "Xのタイムライン閲覧" }), "X (Twitter)")
})

test("detectLeisureSite: 予定作業「video call」「video meeting」は動画視聴の予定ではないので、YouTube は脱線のまま", () => {
  assert.equal(detectLeisureSite({ apps: ["YouTube"] }, "video call with client"), "YouTube")
  assert.equal(detectLeisureSite({ apps: ["YouTube"] }, "weekly video meeting"), "YouTube")
  assert.equal(detectLeisureSite({ apps: ["YouTube"] }, "video editing"), null)
  assert.equal(detectLeisureSite({ apps: ["YouTube"] }, "研修動画の視聴"), null)
})

test("parseTaskMatchAnswer: Markdown の強調や箇条書き（**Yes**・- no・# No.・> はい。）も読む", () => {
  assert.equal(parseTaskMatchAnswer("**Yes**"), true)
  assert.equal(parseTaskMatchAnswer("- no"), false)
  assert.equal(parseTaskMatchAnswer("# No."), false)
  assert.equal(parseTaskMatchAnswer("> はい。"), true)
})

test("normalizeAnalysis: apps が 1 本の文字列やオブジェクトで返っても配列にそろえ、サイト判定にも効く", () => {
  const s = normalizeAnalysis(
    { activity: "コード編集", apps: "VS Code, GitHub、Slack", distraction_check: { is_distracted: false, task_alignment: 0.9 } },
    baseCtx(),
  )
  assert.deepEqual(s.applications, ["VS Code", "GitHub", "Slack"])
  const o = normalizeAnalysis(
    { activity: "コード編集", apps: [{ name: "VS Code" }, "GitHub", 3, " "], distraction_check: { is_distracted: false, task_alignment: 0.9 } },
    baseCtx(),
  )
  assert.deepEqual(o.applications, ["VS Code", "GitHub"])
  assert.equal(detectLeisureSite({ apps: "Chrome, YouTube" }), "YouTube")
})

test("normalizeAnalysis: activity も details と同じ上限で切り詰める（画面の文章が丸ごと入るのを防ぐ）", () => {
  const r = normalizeAnalysis({ activity: "あ".repeat(60), distraction_check: { is_distracted: false, task_alignment: 0.9 } }, baseCtx())
  assert.equal(Array.from(r.activity).length, 40)
  assert.ok(r.activity.endsWith("…"))
  const en = normalizeAnalysis(
    { activity: "a".repeat(100), distraction_check: { is_distracted: false, task_alignment: 0.9 } },
    baseCtx({ detailsMaxLength: 80 }),
  )
  assert.equal(en.activity.length, 80)
  const short = normalizeAnalysis({ activity: "コード編集", distraction_check: { is_distracted: false, task_alignment: 0.9 } }, baseCtx())
  assert.equal(short.activity, "コード編集")
})

test("normalizeAnalysis: サイトで脱線を確定した回は、作業種類を「娯楽」「業務以外のSNS」に揃える（一覧にあるとき）", () => {
  const yt = normalizeAnalysis(
    { activity: "動画視聴", apps: ["YouTube"], work_category: "リサーチ", distraction_check: { is_distracted: false, task_alignment: 0.8 } },
    baseCtx(),
  )
  assert.equal(yt.distraction_check.is_distracted, true)
  assert.equal(yt.work_category, "娯楽")
  const x = normalizeAnalysis(
    { activity: "SNS閲覧", apps: ["X"], work_category: "未分類", distraction_check: { is_distracted: true, task_alignment: 0.1 } },
    baseCtx(),
  )
  assert.equal(x.work_category, "業務以外のSNS")
  // 一覧にその表記が無ければ触らない
  const custom = normalizeAnalysis(
    { activity: "動画視聴", apps: ["YouTube"], work_category: "調査", distraction_check: { is_distracted: true, task_alignment: 0.1 } },
    baseCtx({ categories: ["開発", "調査", "未分類"] }),
  )
  assert.equal(custom.work_category, "調査")
  // モデルが既に脱線系の種類を付けていればそれを残す
  const keep = normalizeAnalysis(
    { activity: "SNS閲覧", apps: ["X"], work_category: "娯楽", distraction_check: { is_distracted: true, task_alignment: 0.1 } },
    baseCtx(),
  )
  assert.equal(keep.work_category, "娯楽")
  // 予定どおりの買い物（脱線ではない）は変えない
  const planned = normalizeAnalysis(
    { activity: "商品閲覧", apps: ["Amazon"], work_category: "リサーチ", distraction_check: { is_distracted: false, task_alignment: 0.9 } },
    baseCtx({ currentTask: "日用品の買い物" }),
  )
  assert.equal(planned.work_category, "リサーチ")
})

test("buildTaskMatchPrompt: 英語のときは指示文が英語になり、例 2 つ・迷ったら yes・FlowNudge の規則・ルール欄が入る", () => {
  const p = buildTaskMatchPrompt({
    lang: "en",
    currentTask: "Accounting: invoice processing",
    activity: "Code editing",
    details: "reading next.js code",
    applications: ["VS Code"],
    userRules: ["GitHub is work"],
  })
  assert.match(p, /Planned task: "Accounting: invoice processing"/)
  assert.match(p, /Work on screen: Code editing \(reading next\.js code\) \/ Apps in use: VS Code/)
  assert.match(p, /Answer no only when the work on screen is clearly a different job/)
  assert.match(p, /cannot be sure it contradicts the planned task, answer yes/)
  assert.match(p, /Example 1: planned task "ac\)flownudge system tuning"[\s\S]*so yes/)
  assert.match(p, /Example 2: planned task "Accounting: invoice processing"[\s\S]*so no/)
  assert.match(p, /FlowNudge screen \(this focus-support app\), answer yes/)
  assert.match(p, /\[User-defined rules\][\s\S]*- GitHub is work/)
  assert.match(p, /Answer with a single word: yes or no\.$/)
  // 埋め込んだ予定作業・要約・ルール本文を除くと日本語が含まれない
  const stripped = ["Accounting: invoice processing", "Code editing", "reading next.js code", "VS Code", "GitHub is work"].reduce(
    (acc, v) => acc.split(v).join(""),
    p,
  )
  assert.ok(!/[぀-ヿ一-鿿]/.test(stripped), "English prompt must not contain Japanese")
  // ルール 0 件なら欄が出ない
  assert.ok(!/User-defined rules/.test(buildTaskMatchPrompt({ lang: "en", currentTask: "x", activity: "a", details: "d", applications: [] })))
  // 日本語版は lang 省略時と同じ文面
  assert.equal(
    buildTaskMatchPrompt({ lang: "ja", currentTask: "x", activity: "a", details: "d", applications: [] }),
    buildTaskMatchPrompt({ currentTask: "x", activity: "a", details: "d", applications: [] }),
  )
})

test("needsTaskMatchCheck: details だけで予定どおりの買い物と分かる回も 2 段目で覆さない（1 段目と同じ材料で判断する）", () => {
  const r = normalizeAnalysis(
    { activity: "商品閲覧", apps: ["Chrome"], details: "Amazonで日用品を見ている", distraction_check: { is_distracted: false, task_alignment: 0.9 } },
    baseCtx({ currentTask: "日用品の買い物" }),
  )
  assert.equal(r.distraction_check.is_distracted, false)
  assert.equal(needsTaskMatchCheck(r, "日用品の買い物"), false)
})

// ---- 予定作業の語が広すぎて、5ch・X・YouTube の脱線が「予定どおり」になっていた（2026-11-08 レビュー） ----

test("detectLeisureSite: 「資料まとめ」「ブログ投稿」「映像検査」「buyer」のような予定では、娯楽サイトは脱線のまま", () => {
  assert.equal(detectLeisureSite({ apps: ["5ch"], activity: "掲示板閲覧" }, "資料まとめ"), "5ch")
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "まとめサイト閲覧" }, "週報まとめ"), "まとめサイト")
  assert.equal(detectLeisureSite({ apps: ["X"], activity: "Xのタイムライン閲覧" }, "ブログ投稿の執筆"), "X (Twitter)")
  assert.equal(detectLeisureSite({ apps: ["Instagram"] }, "Social insurance paperwork"), "Instagram")
  assert.equal(detectLeisureSite({ apps: ["TikTok"] }, "ソーシャルワーカー面談記録"), "TikTok")
  assert.equal(detectLeisureSite({ apps: ["YouTube"] }, "映像検査レポート作成"), "YouTube")
  assert.equal(detectLeisureSite({ apps: ["Amazon"], activity: "商品閲覧" }, "buyer persona research"), "Amazon")
  // 言い切れる語はこれまでどおり予定どおりの活動になる
  assert.equal(detectLeisureSite({ apps: ["5ch"] }, "掲示板の運用確認"), null)
  assert.equal(detectLeisureSite({ apps: ["Instagram"] }, "SNS 投稿の作成"), null)
  assert.equal(detectLeisureSite({ apps: ["Instagram"] }, "social media campaign"), null)
  assert.equal(detectLeisureSite({ apps: ["YouTube"] }, "映像編集"), null)
  assert.equal(detectLeisureSite({ apps: ["Amazon"], activity: "商品閲覧" }, "buy office supplies"), null)
})

test("normalizeAnalysis: 予定「資料まとめ」で 5ch を見ている回は、モデルの脱線判定が残り 2 段目も省かない", () => {
  const r = normalizeAnalysis(
    { activity: "掲示板閲覧", apps: ["5ch"], category: "distracted", distraction_check: { is_distracted: true, task_alignment: 0.1, reason: "掲示板" } },
    baseCtx({ currentTask: "資料まとめ" }),
  )
  assert.equal(r.distraction_check.is_distracted, true)
  assert.equal(r.category, "distracted")
  assert.ok(r.focus_score <= 20)
})

test("detectLeisureSite: X は単独の語として見る（Browsing X・X feed は拾い、Mac OS X・X Window・X線は拾わない）", () => {
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "Browsing X" }), "X (Twitter)")
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "Scrolling the X feed" }), "X (Twitter)")
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "Viewing X timeline" }), "X (Twitter)")
  assert.equal(detectLeisureSite({ apps: ["Mac OS X"] }), null)
  assert.equal(detectLeisureSite({ apps: ["X Window System"] }), null)
  assert.equal(detectLeisureSite({ apps: ["X.Org"] }), null)
  assert.equal(detectLeisureSite({ apps: ["X-Plane 12"] }), null)
  assert.equal(detectLeisureSite({ apps: ["Final Cut Pro X"] }), null)
  // apps に「X」とだけ書かれても、活動名・要約が X 線なら X (Twitter) ではない
  assert.equal(detectLeisureSite({ apps: ["X"], activity: "X線画像の閲覧" }), null)
  assert.equal(detectLeisureSite({ apps: ["X"], activity: "画像閲覧", details: "胸部 X 線の画像を見ている" }), null)
})

test("detectLeisureSite: Facebook/Instagram の業務ツール（Ads Manager 等）や英語の業務文脈（ad campaign）は脱線にしない", () => {
  assert.equal(detectLeisureSite({ apps: ["Facebook Ads Manager"] }), null)
  assert.equal(detectLeisureSite({ apps: ["Meta Business Suite"] }), null)
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "Report review", details: "Overview of Facebook ad campaign results." }), null)
  assert.equal(detectLeisureSite({ apps: ["Photoshop"], activity: "Editing Instagram post in Photoshop" }), null)
  assert.equal(detectLeisureSite({ apps: ["Facebook"], activity: "Scrolling the feed" }), "Facebook")
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "Viewing Instagram" }), "Instagram")
})

test("isFlowNudgeScreen: 「FlowNudge のコード編集」は FlowNudge の画面ではない（予定が別業務なら脱線にできる）", () => {
  assert.equal(isFlowNudgeScreen({ apps: ["VS Code"], activity: "FlowNudge のコード編集" }), false)
  assert.equal(isFlowNudgeScreen({ apps: ["Chrome"], activity: "FlowNudge screen" }), true)
  assert.equal(isFlowNudgeScreen({ apps: ["Chrome"], activity: "FlowNudge の画面" }), true)
  assert.equal(isFlowNudgeScreen({ apps: ["Chrome"], activity: "FlowNudge の作業ログ確認" }), true)
  const r = normalizeAnalysis(
    { activity: "FlowNudge のコード編集", apps: ["VS Code"], distraction_check: { is_distracted: true, task_alignment: 0.2, reason: "別業務" } },
    baseCtx({ currentTask: "経理の請求書処理" }),
  )
  assert.equal(r.distraction_check.is_distracted, true)
})

test("isUnusableAnalysis: 「一覧から」「例：」を含む普通の要約は使える（雛形の語はプロンプト固有の言い回しだけ）", () => {
  assert.equal(isUnusableAnalysis({ ...GOOD, details: "受信トレイの一覧から未読メールを確認" }), false)
  assert.equal(isUnusableAnalysis({ ...GOOD, details: "ファイル一覧からPDFを開いている" }), false)
  assert.equal(isUnusableAnalysis({ ...GOOD, distraction_check: { ...GOOD.distraction_check, reason: "予定作業（例：資料作成）に関連" } }), false)
  assert.equal(isUnusableAnalysis({ ...GOOD, activity: "次の一覧から最も近いものを1つ選び" }), true)
  assert.equal(isUnusableAnalysis({ ...GOOD, details: "画面の内容を自分の言葉で簡潔に説明" }), true)
})

test("normalizeAnalysis: モデルが脱線と答えた回の集中度は 30 以下に揃える（脱線なのに 90 は矛盾）", () => {
  const r = normalizeAnalysis({ activity: "資料閲覧", apps: ["Chrome"], distraction_check: { is_distracted: true, task_alignment: 0.9, reason: "別の資料" } }, baseCtx())
  assert.equal(r.distraction_check.is_distracted, true)
  assert.equal(r.focus_score, 30)
  const ok = normalizeAnalysis({ activity: "資料閲覧", apps: ["Chrome"], distraction_check: { is_distracted: false, task_alignment: 0.9 } }, baseCtx())
  assert.equal(ok.focus_score, 90)
})

test("parseTaskMatchAnswer: 語の境界で読み（Yesterday は不明）、前置き付きの短い回答（Answer: no）も読む", () => {
  assert.equal(parseTaskMatchAnswer("Yesterday it was different"), null)
  assert.equal(parseTaskMatchAnswer("None"), null)
  assert.equal(parseTaskMatchAnswer("Answer: no"), false)
  assert.equal(parseTaskMatchAnswer("Yes/No: yes"), true)
  assert.equal(parseTaskMatchAnswer("判定: いいえ"), false)
  assert.equal(parseTaskMatchAnswer("The planned task and the screen do not match, so the answer here is no, I think they differ."), null)
})

// ---- 中国語（簡体字。デスクトップ版の中国語の画面。2026-11-23） ----

test("中国語: プロンプトは簡体字の中国語で書かせ、作業種類は一覧のまま。FlowNudge の画面の書き方も中国語", () => {
  const prompt = buildAnalysisPrompt({ currentTask: "资料制作", categories: DEFAULT_CATEGORY_NAMES, userRules: [], multiScreen: false, lang: "zh" })
  assert.ok(prompt.includes("簡体字の中国語"))
  assert.ok(prompt.includes("请用简体中文"))
  assert.ok(prompt.includes("FlowNudge 界面"))
  // 日本語・英語は今まで通り
  assert.ok(!buildAnalysisPrompt({ currentTask: "資料作成", categories: DEFAULT_CATEGORY_NAMES, userRules: [], multiScreen: false, lang: "ja" }).includes("简体中文"))
})

test("中国語: 中国語で書かれた閲覧・視聴も娯楽サイトとして拾う。仕事の文脈・管理画面は拾わない", () => {
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "浏览 YouTube 视频" }), "YouTube")
  assert.equal(detectLeisureSite({ apps: ["Safari"], activity: "观看哔哩哔哩" }), "bilibili")
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "浏览小红书" }), "小红书")
  assert.equal(detectLeisureSite({ apps: ["淘宝"] }), "淘宝")
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "资料制作", details: "在淘宝卖家后台查看订单" }), null)
  assert.equal(detectLeisureSite({ apps: ["bilibili 创作中心"] }), null)
  assert.equal(detectLeisureSite({ apps: ["Chrome"], activity: "刷新页面", details: "调试 YouTube API 的代码" }), null)
})

test("中国語: FlowNudge 自身の画面の中国語の書き方を認める（開発の文脈は除く）", () => {
  assert.equal(isFlowNudgeScreen({ apps: ["Chrome"], activity: "查看 FlowNudge 界面" }), true)
  assert.equal(isFlowNudgeScreen({ apps: ["Chrome"], activity: "FlowNudge 的工作记录" }), true)
  assert.equal(isFlowNudgeScreen({ apps: ["VS Code"], activity: "编辑 FlowNudge 界面的代码" }), false)
})
