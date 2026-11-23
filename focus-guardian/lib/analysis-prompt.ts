// 画面解析のプロンプト・出力スキーマ・応答の正規化（純関数）。
// 旧 /api/analyze-screenshot のサーバー側ロジックを、端末内 AI で使うために切り出したもの。
// 推論の呼び出し自体は lib/local-ai.ts、UI からの利用は components/work-log-panel.tsx。

export const DEFAULT_CATEGORY_NAMES = ["メールチェック", "娯楽", "チャット", "リサーチ", "ミーティング", "業務以外のSNS", "未分類"]

// 脱線を表す既定の作業種類。判定が「脱線ではない」の回にこれが付くのは矛盾なので「未分類」に戻す
// （英語で答えさせると、コード編集に「業務以外のSNS」を付ける回があった。2026-10-06 実モデル確認）
const DISTRACTION_CATEGORY_NAMES = ["娯楽", "業務以外のSNS"]

// work_category が一覧に無いときのフォールバック先として扱う表記（大小・前後空白を無視して突き合わせる）
const UNCATEGORIZED_ALIASES = ["未分類", "その他", "other", "uncategorized"]
const UNCATEGORIZED_FALLBACK = "未分類"

// apps の上限（プロンプトの「最大5件」と揃える）と、details の既定の最大文字数
const MAX_APPS = 5
const DEFAULT_DETAILS_MAX = 40

export interface AnalysisPromptOptions {
  currentTask: string
  categories: string[]
  userRules: string[]
  multiScreen: boolean
  /** 文章（activity・details・reason）の言語。zh は簡体字の中国語（デスクトップ版の中国語の画面。2026-11-23） */
  lang: "ja" | "en" | "zh"
}

// 出力の JSON Schema。Prompt API の responseConstraint に渡す
// （小型モデルは自由記述だと形式が崩れやすいため、スキーマで拘束する）
export const ANALYSIS_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    activity: { type: "string" },
    category: { type: "string", enum: ["productive", "distracted", "neutral"] },
    work_category: { type: "string" },
    confidence: { type: "number" },
    apps: { type: "array", items: { type: "string" } },
    distraction_check: {
      type: "object",
      properties: {
        is_distracted: { type: "boolean" },
        reason: { type: "string" },
        task_alignment: { type: "number" },
      },
      required: ["is_distracted", "reason", "task_alignment"],
    },
    details: { type: "string" },
  },
  required: ["activity", "category", "work_category", "confidence", "apps", "distraction_check", "details"],
}

export function buildAnalysisPrompt(opts: AnalysisPromptOptions): string {
  const categoriesList = opts.categories.join("、")
  const multiScreenNote = opts.multiScreen
    ? `\n\n【画像について】\nこの画像は複数のディスプレイを横に並べて合成したものです。左が画面1、右が画面2です。両方の画面を見たうえで、ユーザーの主たる作業を判定してください。`
    : ""
  const userRulesNote =
    opts.userRules.length > 0 ? `\n${opts.userRules.map((r) => `- ${r}`).join("\n")}` : ""
  const outputLang = opts.lang === "en" ? "英語" : opts.lang === "zh" ? "簡体字の中国語" : "日本語"
  // 指示文が日本語のため、途中の「英語で書く」だけでは Nano が日本語で答えた（2026-10-06 実モデル確認）。
  // 英語・中国語のときは末尾にその言語で念押しする。work_category は一覧の表記のまま（翻訳しない）
  const englishNote =
    opts.lang === "en"
      ? `\n\nIMPORTANT: Write "activity", "details" and "reason" in English, not Japanese. Keep "work_category" exactly as written in the list.`
      : opts.lang === "zh"
        ? `\n\n重要：请用简体中文填写 "activity"、"details" 和 "reason"，不要用日语。"work_category" 必须与列表中的写法完全一致（不要翻译）。`
        : ""

  // 冒頭でシステム自身を名乗らせない（「作業効率モニタリングシステム」と名乗ると、FlowNudge 自身の画面を
  // モデルがその名で言い換え、2 段目で予定作業「flownudge」と結び付かなくなった。2026-10-05 実画面テスト）
  return `あなたはユーザーのスクリーンショットから作業内容を判定するアシスタントです。このスクリーンショットを分析し、ユーザーが何をしているかを判定してください。

現在の予定作業: "${opts.currentTask || "未設定"}"${multiScreenNote}

【脱線判定の優先順位】（数字が小さいほど優先。上位の条件に当てはまればそこで判定を確定し、下位は見ない）
1. ユーザー定義の判定ルールが示されていれば、それを最優先で適用する。${userRulesNote}
2. 1に当てはまらない場合、以下は予定作業に関わらず distracted 扱いとする:
   ショッピングサイト(Amazon/楽天/Yahoo!ショッピング等)、SNS(Twitter/X/Instagram/TikTok/Facebook等)、
   動画サービス(YouTube/Netflix/Hulu等)、ゲーム、まとめサイト、掲示板(5ch等)
   ただし、予定作業そのものがその種類の活動（例：予定作業が「買い物」で画面がショッピングサイト）なら2は適用せず、4で判定する。
3. 画面に FlowNudge（この集中支援アプリ。作業ログ・画面解析の状況・レポート・設定画面など）が表示されているときは、
   activity と details に「${opts.lang === "en" ? "FlowNudge screen" : opts.lang === "zh" ? "FlowNudge 界面" : "FlowNudge の画面"}」と書き、それ自体は脱線扱いにしない（is_distracted: false）。
4. 1〜3のいずれにも当てはまらない場合は、画面の作業が予定作業そのもの（または予定作業に直接必要な作業）かを確かめる。
   仕事であっても、予定作業とは明らかに別の業務・別のテーマなら is_distracted は true、task_alignment は 0.3 以下にする。
   （例：予定作業が「経理の請求書処理」で、画面がプログラミングなら、別の業務なので is_distracted: true）
   ニュースサイトや技術ブログは内容次第で neutral や productive にもなり得る。
   予定作業が「未設定」のときは予定作業との比較はせず、2のような明らかな娯楽系のみ distracted とし、
   それ以外で判断がつかない場合は neutral とする。

回答は次の形の JSON を1つだけ返す（余計な説明は不要。文章は${outputLang}で書く）。null の所に、画像を見て判断した値を入れる。下の「各項目の書き方」の説明文は書き写さない。
{"activity": null, "category": null, "work_category": null, "confidence": null, "apps": [], "distraction_check": {"is_distracted": null, "reason": null, "task_alignment": null}, "details": null}

各項目の書き方：
- activity: 画面で行われている主な活動を20文字以内で（例：コード編集、資料作成、ブラウザ閲覧、SNS閲覧）
- category: productive、distracted、neutral のどれか1語
- work_category: 次の一覧から最も近いものを1つ選び、一覧の表記をそのまま書く。翻訳しない: ${categoriesList}
- confidence: 0.0〜1.0の数値
- apps: 画面に実際に表示されていて名前が読み取れるアプリ・サービス名のみ（最大5件。見えないものを推測で書かない）
- distraction_check.is_distracted: true か false
- distraction_check.reason: 判定の理由を30文字以内で
- distraction_check.task_alignment: 予定作業とどれくらい関係があるかを表す0.0〜1.0の数値
- details: 画面の内容を自分の言葉で簡潔に説明（40文字以内。人名・メールアドレス・件名などの固有名詞は含めない）

判定基準：productive=予定作業に関連、distracted=明らかに無関係(ショッピング/SNS/動画等)、neutral=判断が難しい活動${englishNote}`
}

export interface AnalysisResult {
  activity: string
  category: "productive" | "distracted" | "neutral"
  work_category: string
  details: string
  confidence: number
  applications: string[]
  focus_score: number
  distraction_check: {
    is_distracted: boolean
    reason: string
    task_alignment: number
    [key: string]: unknown
  }
}

export interface NormalizeContext {
  currentTask: string
  categories: string[]
  /** details が空だったときの既定文（i18n 済みの文字列を渡す） */
  fallbackDetails: string
  fallbackActivity: string
  /** 判定理由が返らなかったときの文言（i18n 済み）: 一致度が低くて脱線扱いにした場合 / 判定できなかった場合 */
  reasonLowAlignment: string
  reasonUnknown: string
  /** 動画・SNS・買い物などのサイトをコード側で脱線と確定したときの理由（省略時は reasonLowAlignment） */
  reasonLeisureSite?: string
  /** details の最大文字数（省略時 40）。英語 UI では長めにしてよい */
  detailsMaxLength?: number
  /**
   * 有効なユーザー定義ルールが1件以上あるかどうか（省略可。既存呼び出し元との互換のため）。
   * 省略時は「ルール無し」と同じ扱いになるが、下の isDistracted 判定で説明する通り、
   * それでも「モデルが明示した is_distracted」は尊重される（安全側＝誤検知を増やさない方向）。
   */
  hasUserRules?: boolean
}

/**
 * モデルが返した apps を文字列の配列にそろえる。配列が基本だが、スキーマ無しで投げているため
 * "Chrome, VS Code" のような 1 本の文字列や [{"name": "Chrome"}] のようなオブジェクトで返る回に備える
 */
export function toAppList(raw: unknown): string[] {
  const items: unknown[] = Array.isArray(raw)
    ? raw
    : typeof raw === "string"
      ? raw.split(/[,、，;；／/\n]+/)
      : []
  return items
    .map((a) => (typeof a === "string" ? a : a && typeof a === "object" && typeof (a as any).name === "string" ? (a as any).name : ""))
    .map((a) => a.trim())
    .filter((a) => a.length > 0)
}

/** 文字単位（サロゲートペア・絵文字を壊さない）で max 文字に切り詰め、切った印に … を付ける */
function truncateChars(text: string, max: number): string {
  const chars = Array.from(text)
  return chars.length > max ? chars.slice(0, max - 1).join("") + "…" : text
}

function normalizeForCompare(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : ""
}

function resolveFallbackWorkCategory(categories: string[]): string {
  const found = categories.find((c) => UNCATEGORIZED_ALIASES.includes(normalizeForCompare(c)))
  return found ?? UNCATEGORIZED_FALLBACK
}

/** work_category をカテゴリ一覧に正規化する（完全一致が無ければ trim・大小無視で突き合わせ、一覧の表記で返す） */
function resolveWorkCategory(raw: unknown, categories: string[]): string {
  const target = normalizeForCompare(raw)
  if (target) {
    const match = categories.find((c) => normalizeForCompare(c) === target)
    if (match) return match
  }
  return resolveFallbackWorkCategory(categories)
}

/**
 * task_alignment / confidence 用の共通正規化ヘルパー。
 * - 数値以外（"0.1" のような数字文字列、"80%" のようなパーセント表記）も Number() 相当で解釈する。
 * - 1 より大きい値のときだけ 0〜100 スケールとみなして 100 で割る（1 はそのまま 1.0 として扱う）。
 * - 0 は falsy だが有効な値なので、`value || default` ではなく解釈失敗時だけ default を使う。
 * - 最後に 0〜1 にクランプする。
 */
function toRatio(raw: unknown, fallback: number): number {
  let n: number
  if (typeof raw === "number") {
    n = raw
  } else if (typeof raw === "string") {
    n = Number(raw.trim().replace(/%\s*$/, ""))
  } else {
    return fallback
  }
  if (!Number.isFinite(n)) return fallback
  const ratio = n > 1 ? n / 100 : n
  return Math.min(1, Math.max(0, ratio))
}

// 予定作業に関わらず脱線とみなすサイト（プロンプトの優先順位 2 と同じ範囲）。
// モデルが挙げたアプリ名・活動名だけを見る（要約文は「YouTube の解説を参考に実装」のように
// 仕事中にも名前が出やすいので見ない）。誤検知を避けるため、業務でも使う名前は除外条件を付ける
// [表示名, 種類, 該当パターン, 除外パターン（当てはまれば業務利用とみなす）]
type LeisureKind = "video" | "sns" | "shopping" | "forum"
const LEISURE_SITE_PATTERNS: Array<[string, LeisureKind, RegExp, RegExp?]> = [
  ["YouTube", "video", /youtube/i, /studio|\bapi\b|data\s*api/i],
  ["Netflix", "video", /netflix/i],
  ["Hulu", "video", /hulu/i],
  ["Prime Video", "video", /prime\s*video|プライム\s*ビデオ/i],
  ["ABEMA", "video", /abema/i],
  ["TikTok", "sns", /tiktok/i],
  ["Instagram", "sns", /instagram|インスタグラム/i, /ads?\s*manager|business\s*suite|meta\s*business|creator\s*studio|広告マネージャ/i],
  ["Facebook", "sns", /facebook|フェイスブック|脸书/i, /ads?\s*manager|business\s*suite|meta\s*business|creator\s*studio|広告マネージャ/i],
  // 中国のサイト（デスクトップ版の中国語の画面の利用者向け。2026-11-23）。投稿の管理画面は業務とみなす
  ["bilibili", "video", /bilibili|哔哩哔哩|(?<![a-z])b站/i, /创作中心|创作者|后台|studio|creator/i],
  ["抖音", "sns", /抖音|douyin/i, /创作者|后台|巨量|creator/i],
  ["爱奇艺", "video", /爱奇艺|iqiyi/i],
  ["优酷", "video", /优酷|youku/i],
  ["腾讯视频", "video", /腾讯视频/],
  ["微博", "sns", /微博|weibo/i],
  ["小红书", "sns", /小红书|xiaohongshu|rednote/i, /专业号|商家|后台|蒲公英|creator/i],
  // apps に「X」だけ、activity が「Xのタイムライン閲覧」「Browsing X」のように出る（2026-10-22 実モデル確認）。
  // 単独の語としての X だけを見る（Xcode・XD・dropbox.com 等は語の途中なので当たらない）。
  // 「Mac OS X」「X Window」のような製品名と、「X線」「X軸」のような医療・グラフの文脈は除外する
  [
    "X (Twitter)",
    "sns",
    /twitter|ツイッター|推特|(?<![\w.-])x\.com\b|(?<![\w.-])x(?![\w.-])/i,
    /os\s*x\b|final\s*cut|pro\s*x\b|iphone\s*x|model\s*x|x\s*window|x\s*server|x11|x\s*線|x-?ray|レントゲン|x\s*軸|x\s*axis/i,
  ],
  ["ニコニコ", "video", /niconico|ニコニコ/i],
  ["Twitch", "video", /twitch/i],
  ["5ch", "forum", /(?<![\w.])5ch\b|５ちゃんねる|2ちゃんねる|2ch\.net/i],
  ["まとめサイト", "forum", /まとめサイト/],
  // サイト名を挙げず「SNS閲覧」「SNSアカウントの投稿を見ている」とだけ書く回がある（2026-11-04 実モデル確認、X の画面）
  ["SNS", "sns", /(?<![a-z])sns(?![a-z])|ソーシャルメディア|social\s*media|社交媒体/i],
  ["Amazon", "shopping", /amazon|アマゾン|亚马逊/i, /\baws\b|web\s*services|seller\s*central|セラーセントラル|amazon\s*business|amazon\s*ビジネス|請求書|invoice|\bapi\b/i],
  ["楽天", "shopping", /楽天|rakuten/i, /銀行|証券|カード|bank|rms|api/i],
  ["Yahoo!ショッピング", "shopping", /yahoo!?\s*ショッピング|ヤフーショッピング|yahoo\s*shopping/i],
  ["メルカリ", "shopping", /メルカリ|mercari/i],
  ["ZOZOTOWN", "shopping", /zozotown/i],
  ["淘宝", "shopping", /淘宝|taobao|天猫|tmall/i, /千牛|卖家|商家|后台|seller/i],
  ["京东", "shopping", /京东|jd\.com/i, /商家|后台|seller/i],
  ["拼多多", "shopping", /拼多多|pinduoduo|temu/i, /商家|后台|seller/i],
]

// activity にサイト名が出ても、閲覧・視聴・買い物を表す語と一緒のときだけ判定に使う
// （「YouTube Data API の実装」「Amazon の請求書ダウンロード」のような業務の文脈を脱線にしないため）
// 中国語の書き方（观看・浏览・刷 など）も同じに扱う（2026-11-23。デスクトップ版の中国語の画面）
const LEISURE_ACTIVITY_VERB =
  /視聴|閲覧|見て|検索|購入|買い物|ショッピング|商品|動画|タイムライン|投稿|watch|brows|\bview|\bshop|scroll|\bfeed\b|观看|浏览|看视频|刷(?!新)|搜索|购买|购物|视频|时间线|帖子|动态|直播/i

const DETAILS_WORK_CONTEXT =
  /api|開発|実装|コード|プログラム|設定|管理画面|studio|広告|キャンペーン|マーケティング|分析|運用|請求|invoice|develop|code|admin|analytics|\bads?\b|campaign|marketing|开发|实现|代码|程序|设置|后台|广告|营销|分析|运营|发票|账单|剪辑/i

// 「X」が X (Twitter) ではなく X 線・X 軸を指している文脈（活動名と要約の全体で見る。apps に「X」だけが挙がる回に備える）
const X_NOT_SNS_CONTEXT = /x\s*線|x-?ray|レントゲン|x\s*軸|x\s*axis/i

// 予定作業そのものがその種類の活動を指すときは、サイトを見ていても脱線と確定しない
// （2026-10-06 実画面テスト：予定作業「go back home, shopping」で Amazon を 7 回とも脱線と判定し警告音が鳴った）
// 語は、その種類の活動を指すと言い切れるものだけにする。「まとめ」（資料まとめ）「投稿」（ブログ投稿）「映像」（映像検査）
// 「buy」（buyer）のような広い語を入れると、5ch・X・YouTube の脱線が「予定どおり」として productive になってしまう（2026-11-08 レビュー）
const TASK_KIND_PATTERNS: Record<LeisureKind, RegExp> = {
  shopping: /買い物|買物|ショッピング|購入|通販|shopping|\bshop\b|\bbuy(?:ing)?\b|purchase|购物|网购|买东西/i,
  // 「video call」「video meeting」は動画視聴の予定ではないので除く（YouTube を見逃さないため）
  video: /動画|映像(?!検査|診断)|映画|視聴|video(?!\s*(?:call|meeting|conference|chat))|movie|看视频|看电影|电影|追剧/i,
  sns: /\bsns\b|ソーシャルメディア|social\s*media|ツイート|tweet|社交媒体/i,
  forum: /掲示板|まとめサイト|forum|论坛|贴吧/i,
}

function taskCoversLeisure(currentTask: string, name: string, kind: LeisureKind): boolean {
  const task = currentTask.trim()
  if (!task) return false
  if (TASK_KIND_PATTERNS[kind].test(task)) return true
  const site = LEISURE_SITE_PATTERNS.find(([n]) => n === name)
  return !!site && site[2].test(task)
}

/**
 * モデルの出力（apps と activity）に、予定作業に関わらず脱線のサイトが含まれていれば、その名前を返す。
 * ただし予定作業がそのサイト名や同じ種類の活動（買い物・動画・SNS 等）を指すときは返さない。
 * 判定は要素ごと（除外パターンも要素ごと。「AWS Console」と「Amazon.co.jp」が並ぶ画面で買い物を見逃さない）。
 * FlowNudge 自身の画面（過去の作業ログに「YouTube 視聴」等が並ぶ）では判定しない
 */
export function detectLeisureSite(analysis: any, currentTask = ""): string | null {
  return detectLeisureSiteInfo(analysis, currentTask)?.name ?? null
}

function detectLeisureSiteInfo(analysis: any, currentTask = ""): { name: string; kind: LeisureKind } | null {
  const site = findLeisureSite(analysis)
  return site && !taskCoversLeisure(currentTask, site.name, site.kind) ? site : null
}

// サイトで脱線を確定した回に付ける作業種類（一覧にその表記があるときだけ）。
// モデルは「リサーチ」「未分類」などを付けることがあり、作業内訳の集計で娯楽・SNS が過小になっていた
const LEISURE_WORK_CATEGORY: Record<LeisureKind, string> = {
  video: "娯楽",
  shopping: "娯楽",
  forum: "娯楽",
  sns: "業務以外のSNS",
}

/** 予定作業が、画面に出ている娯楽系サイトそのもの・同じ種類の活動を指しているか（例：予定「買い物」で Amazon） */
export function isPlannedLeisure(analysis: any, currentTask: string): boolean {
  const site = findLeisureSite(analysis)
  return !!site && taskCoversLeisure(currentTask, site.name, site.kind)
}

/**
 * FlowNudge 自身の画面か（プロンプトの優先順位 3）。活動名に FlowNudge とある、または読み取れたアプリが FlowNudge だけのとき。
 * ウィンドウ共有ではタブの見出しに「FlowNudge」が写り込むので、他のアプリ（X 等）と並んでいるだけでは FlowNudge の画面とみなさない
 */
// プロンプトが指示する書き方「FlowNudge の画面」「FlowNudge screen」に近い活動名だけを FlowNudge 自身の画面とみなす。
// 「FlowNudge のコード編集」は FlowNudge を作っている作業で、画面ではない（予定が別業務なら脱線にできなければならない）
// 中国語（簡体字）の書き方「FlowNudge 界面」「FlowNudge 的页面」なども同じに扱う（2026-11-23）
const FLOWNUDGE_SCREEN_PHRASE =
  /flownudge\s*(?:の|'s|的)?\s*(?:画面|screen|タブ|tab|アプリ|app|ダッシュボード|dashboard|作業ログ|設定画面|レポート画面|界面|页面|屏幕|应用|仪表盘|工作记录|设置页面|报告页面)/i
const DEV_CONTEXT = /コード|code|開発|develop|実装|デバッグ|debug|編集|edit|ソース|source|リポジトリ|repo|プルリク|pull\s*request|コミット|commit|代码|开发|实现|调试|编辑|源码|仓库|提交/i

export function isFlowNudgeScreen(analysis: any): boolean {
  const apps = toAppList(analysis?.apps)
  const activity = typeof analysis?.activity === "string" ? analysis.activity : ""
  const byActivity = FLOWNUDGE_SCREEN_PHRASE.test(activity) && !DEV_CONTEXT.test(activity)
  return byActivity || (apps.length > 0 && apps.every((a) => /flownudge/i.test(a)))
}

function findLeisureSite(analysis: any): { name: string; kind: LeisureKind } | null {
  const apps = toAppList(analysis?.apps)
  const activity = typeof analysis?.activity === "string" ? analysis.activity : ""
  if (isFlowNudgeScreen(analysis)) return null
  // タブの見出しなどに写り込んだ「FlowNudge」は判定から外す（X と並んでいても X として判定する）
  const candidates = apps.filter((a) => !/flownudge/i.test(a))
  if (LEISURE_ACTIVITY_VERB.test(activity)) candidates.push(activity)
  // details は、閲覧・視聴の語を伴い、開発・業務の語を含まない文だけを見る
  // （「NHKニュースの公式Twitterページを閲覧している」は拾い、「YouTube API の実装」は拾わない）
  const details = typeof analysis?.details === "string" ? analysis.details : ""
  for (const clause of details.split(/[。．.、,\n]/)) {
    if (LEISURE_ACTIVITY_VERB.test(clause) && !DETAILS_WORK_CONTEXT.test(clause)) candidates.push(clause)
  }
  const xIsNotSns = X_NOT_SNS_CONTEXT.test(`${activity} ${details}`)
  for (const text of candidates) {
    for (const [name, kind, re, exclude] of LEISURE_SITE_PATTERNS) {
      if (name === "X (Twitter)" && xIsNotSns) continue
      if (re.test(text) && !exclude?.test(text)) return { name, kind }
    }
  }
  return null
}

// モデルが画面を判定せず、プロンプトの説明文や雛形をそのまま返したときに出る語
// （2026-10-22 実画面：activity が「画面で行われている主な活動（20文字以内。例：…）」の記録が 25 件中 23 件。
//   脱線かどうかが読めず「集中度 50・脱線なし」で保存され、X なども素通りになった）
// 語はプロンプト固有の言い回しに限る（「一覧から」「例：」は「受信トレイの一覧から未読を確認」のような普通の要約にも出て、
// 正常な回答を捨てていた。2026-11-08 レビュー）
const TEMPLATE_ECHO_MARKERS =
  /画面で行われている主な活動|文字以内|次の一覧から最も近い|のどれか1語|のいずれか|0\.0〜1\.0|true か false|true\/false|書き写さない|各項目の書き方|自分の言葉で簡潔に|最大5件|見えないものを推測/

/**
 * 判定として使えない応答か（雛形の書き写し・脱線かどうかが真偽値で無い・活動名が無い）。
 * 使えない応答を正規化すると既定値（集中度 50・脱線なし）の偽の記録になるため、呼び出し側でやり直す
 */
export function isUnusableAnalysis(analysis: any): boolean {
  if (!analysis || typeof analysis !== "object") return true
  const dc = analysis.distraction_check
  const isD = dc?.is_distracted
  const boolish = typeof isD === "boolean" || (typeof isD === "string" && /^(true|false)$/i.test(isD.trim()))
  if (!boolish) return true
  if (typeof analysis.activity !== "string" || !analysis.activity.trim()) return true
  const texts = [analysis.activity, analysis.details, dc?.reason, ...(Array.isArray(analysis.apps) ? analysis.apps : [])]
  return texts.some((v) => typeof v === "string" && TEMPLATE_ECHO_MARKERS.test(v))
}

/** モデルの生 JSON を、DB に保存できる形へ正規化する（旧サーバールートと同じ規則） */
export function normalizeAnalysis(analysis: any, ctx: NormalizeContext): AnalysisResult {
  const validCategory = resolveWorkCategory(analysis?.work_category, ctx.categories)

  const taskAlignment = toRatio(analysis?.distraction_check?.task_alignment, 0.5)
  const confidence = toRatio(analysis?.confidence, 0.5)

  // 脱線判定の優先順位（リーダー確定仕様）: 1) ユーザー定義ルール 2) 「必ず distracted」サイト一覧
  // 3) task_alignment 0.35 の閾値。1・2 はプロンプト側の指示としてモデルに渡しており、結果は
  // モデル自身が返す is_distracted に反映される設計にした（H-6）。そのためコード側は
  // 「モデルが真偽値で明示したかどうか」だけを見ればよい。
  // "true" / "false" の文字列で返す回もあるので真偽値として読む
  const rawIsDistracted = analysis?.distraction_check?.is_distracted
  const modelIsDistracted =
    typeof rawIsDistracted === "string" && /^(true|false)$/i.test(rawIsDistracted.trim())
      ? rawIsDistracted.trim().toLowerCase() === "true"
      : rawIsDistracted
  const modelSaidBoolean = typeof modelIsDistracted === "boolean"
  let isDistracted: boolean
  if (ctx.hasUserRules && modelSaidBoolean) {
    // 1. ユーザールールがある場合は、モデルの判断をそのまま採用し閾値で上書きしない
    isDistracted = modelIsDistracted
  } else if (modelSaidBoolean) {
    // 2. ユーザールールが無い（または未指定の）場合でも、モデルが真偽値で明示していればそれを尊重する。
    //    hasUserRules を省略したときも同じ扱いになるのは意図的: 「ルール登録が無い=閾値で機械的に
    //    上書きしてよい」わけではなく、単にモデルが素直に判断できただけのことも多いため、
    //    誤って distracted にしない方向（安全側）に倒した。
    isDistracted = modelIsDistracted
  } else {
    // 3. モデルが is_distracted を真偽値で返さなかった（欠落・型違い）ときだけ、
    //    予定作業があり task_alignment が 0.35 未満なら distracted とみなす補完を行う。
    isDistracted = !!ctx.currentTask && taskAlignment < 0.35
  }

  // 優先順位 2（予定作業に関わらず脱線のサイト）は、モデルの判断に任せず、モデルが挙げた
  // アプリ名・活動名からコード側でも確定させる。2026-10-06 の実モデル確認で、Amazon の画面を
  // 「予定作業に関連」と誤答した例があったため。ユーザー定義ルールがあるときはルールを優先して適用しない
  // （「YouTube の講義動画は仕事」等のルールを潰さないため）
  const leisureSite = ctx.hasUserRules ? null : detectLeisureSiteInfo(analysis, ctx.currentTask)
  if (leisureSite) isDistracted = true
  // 逆に、予定作業そのものが買い物・動画などで画面がそのサイトなら、モデルが脱線と答えても脱線にしない
  // （プロンプトの但し書きだけでは Nano が守らず、予定「go back home, shopping」で楽天を脱線と答えた。2026-10-06）
  const plannedLeisure = !ctx.hasUserRules && isPlannedLeisure(analysis, ctx.currentTask)
  if (plannedLeisure) isDistracted = false
  // FlowNudge 自身の画面は脱線にしない（優先順位 3）。モデルが守らない回があった（2026-11-04 実モデル確認：4 回中 1 回）
  const flowNudgeScreen = !ctx.hasUserRules && !leisureSite && isFlowNudgeScreen(analysis)
  if (flowNudgeScreen) isDistracted = false

  const rawReason =
    typeof analysis?.distraction_check?.reason === "string" ? analysis.distraction_check.reason.trim() : ""
  // reason が空文字のまま下流に出ないよう、既定文へフォールバックする（distraction_check オブジェクトが
  // 返ってきた場合も含む。以前は analysis.distraction_check が存在するときだけこのフォールバックが
  // 効かず、強制 distracted でも reason が空文字のままになり得た）
  // ただし、モデルが「脱線ではない」と真偽値で明示して理由を書かなかっただけなら空のままにする
  // （判定できているのに「判定できませんでした」と表示されて紛らわしかった）
  // モデルが脱線と答えていない回（モデルの理由は「関連」等で矛盾する）と、理由が空の回はサイト用の理由にする
  const reason = (plannedLeisure || flowNudgeScreen) && modelIsDistracted === true
    ? "" // モデルの理由（「買い物サイトのため脱線」等）は結論と矛盾するので残さない
    : leisureSite && (modelIsDistracted !== true || !rawReason)
    ? ctx.reasonLeisureSite ?? ctx.reasonLowAlignment
    : rawReason || (isDistracted ? ctx.reasonLowAlignment : modelSaidBoolean ? "" : ctx.reasonUnknown)

  const hasDistractionCheckObject =
    analysis?.distraction_check && typeof analysis.distraction_check === "object" && !Array.isArray(analysis.distraction_check)
  // サイトで脱線を確定した回は、集中度（task_alignment×100）も低く揃える
  const finalAlignment = leisureSite
    ? Math.min(taskAlignment, 0.2)
    : plannedLeisure || flowNudgeScreen
      ? Math.max(taskAlignment, 0.8)
      : isDistracted
        ? Math.min(taskAlignment, 0.3) // 脱線なのに一致度 0.9（集中度 90）のような矛盾を残さない
        : taskAlignment
  const leisureCategory = leisureSite
    ? ctx.categories.find((c) => normalizeForCompare(c) === normalizeForCompare(LEISURE_WORK_CATEGORY[leisureSite.kind]))
    : undefined
  const workCategory =
    !isDistracted && DISTRACTION_CATEGORY_NAMES.includes(validCategory)
      ? resolveFallbackWorkCategory(ctx.categories)
      : leisureCategory && !DISTRACTION_CATEGORY_NAMES.includes(validCategory)
        ? leisureCategory // サイトで脱線を確定した回は、娯楽・SNS の作業種類に揃える
        : validCategory
  const distractionCheck = {
    ...(hasDistractionCheckObject ? analysis.distraction_check : {}),
    is_distracted: isDistracted,
    reason,
    task_alignment: finalAlignment,
  }

  // category は DB 側に CHECK 制約があるため、許可3値へ正規化する
  const rawCategory = typeof analysis?.category === "string" ? analysis.category.toLowerCase().trim() : ""
  const normalizedCategory = (["productive", "distracted", "neutral"].includes(rawCategory) ? rawCategory : "neutral") as
    | "productive"
    | "distracted"
    | "neutral"
  // is_distracted と category が食い違わないよう、distracted と判定したら category も distracted にする。
  // 逆に脱線ではないのに distracted のままだと「生産的ログの割合」がずれるので戻す
  // （予定作業どおりの買い物は productive、それ以外は neutral。2026-10-06 実モデル確認で食い違いが出た）
  const category = isDistracted
    ? "distracted"
    : plannedLeisure
      ? "productive"
      : normalizedCategory === "distracted"
        ? "neutral"
        : normalizedCategory

  // applications は TEXT[] 列のため、文字列のみに整形する。プロンプトの指示（最大5件）に合わせ、
  // 前後空白を除いて重複を落とし、5件までにする
  const normalizedApps: string[] = [...new Set<string>(toAppList(analysis?.apps))].slice(0, MAX_APPS)

  // details はプロンプトで文字数を指定しているが、モデルが守らないことがあるので切り詰める
  // （サロゲートペア・絵文字を壊さないよう、文字単位で数える）
  const rawDetails = typeof analysis?.details === "string" ? analysis.details.trim() : ""
  const maxDetails = ctx.detailsMaxLength ?? DEFAULT_DETAILS_MAX
  const details = rawDetails ? truncateChars(rawDetails, maxDetails) : ctx.fallbackDetails
  // activity も同じ上限で切る（プロンプトは 20 文字以内。守らない回に画面の文章が丸ごと入り、
  // 一覧の表示と週次レポートの本文に長文が流れるのを防ぐ）
  const rawActivity = typeof analysis?.activity === "string" ? analysis.activity.trim() : ""

  return {
    activity: rawActivity ? truncateChars(rawActivity, maxDetails) : ctx.fallbackActivity,
    category,
    work_category: workCategory,
    details,
    confidence: Math.round(confidence * 100),
    applications: normalizedApps,
    focus_score: Math.round(finalAlignment * 100),
    distraction_check: distractionCheck,
  }
}

// ---- 予定作業との照合（2 段目の文字だけの確認） ---------------------------------
// 画像を見ながら「予定作業と同じ業務か」まで一度に判断させると、小型モデルは
// 仕事らしい画面なら一致と見なしやすい（2026-10-05 実測：予定「経理の請求書処理」で
// 画面がコード／開発ドキュメントでも「生産的・一致度 100」）。そこで、1 段目で
// 「脱線ではない」と判定された回に限り、抽出済みの活動内容と予定作業を文字だけで
// 比べさせる。ユーザー定義ルールがあるときはルールを優先し、この確認はしない。

export interface TaskMatchInput {
  currentTask: string
  activity: string
  details: string
  applications: string[]
  /** 有効なユーザー定義ルール（0 件なら省略可）。ルールに当てはまる作業は一致扱いにする */
  userRules?: string[]
  /** 指示文の言語（省略時は日本語）。英語 UI では予定作業・要約が英語なので指示も英語にする。zh は日本語の指示を使う */
  lang?: "ja" | "en" | "zh"
}

/**
 * 2 段目の確認が必要か（予定作業あり・1 段目で脱線ではない）。
 * ユーザー定義ルールの有無では止めない。以前は「ルールあり」で確認を丸ごと省いていたため、
 * ルールを 1 件でも登録した利用者には別業務の見逃し対策が効かなかった。
 * ルールは buildTaskMatchPrompt に渡して、2 段目の判断の中で優先させる
 */
export function needsTaskMatchCheck(result: AnalysisResult, currentTask: string): boolean {
  if (!currentTask.trim() || result.distraction_check.is_distracted) return false
  // 予定作業どおりの買い物・動画など、FlowNudge 自身の画面（1 段目でコード側が確定した回）は、2 段目で覆さない
  const shown = { apps: result.applications, activity: result.activity, details: result.details }
  return !isPlannedLeisure(shown, currentTask) && !isFlowNudgeScreen(shown)
}

export function buildTaskMatchPrompt(input: TaskMatchInput): string {
  if (input.lang === "en") return buildTaskMatchPromptEn(input)
  const apps = input.applications.length > 0 ? `／使用アプリ: ${input.applications.join("、")}` : ""
  const rules = (input.userRules ?? []).map((r) => r.trim()).filter((r) => r.length > 0)
  const rulesNote =
    rules.length > 0
      ? `

【ユーザー定義の判定ルール】次のルールに当てはまる場合は、ルールを優先して yes と答えてください。
${rules.map((r) => `- ${r}`).join("\n")}`
      : ""
  // 2026-10-05 の実画面テストで、要約が一般的（「コード編集」等）なだけで no と答え、
  // 予定作業どおりの作業に誤アラートが出た。迷ったら脱線にしない側に倒す
  return `予定作業と、いま画面で行われている作業を比べてください。

予定作業: "${input.currentTask}"
画面の作業: ${input.activity}（${input.details}）${apps}${rulesNote}

画面の作業が、予定作業そのもの、または予定作業を進めるために直接必要な作業なら yes と答えてください。
no と答えるのは、画面の作業が予定作業と明らかに別の業務・別のテーマだと分かる場合だけです。
説明が一般的（例：コード編集、ブラウザ閲覧、ドキュメント閲覧、チャット確認）で、予定作業と矛盾すると断定できない場合は yes と答えてください。
仕事らしい作業でも、予定作業と明らかに別の業務なら no です。

画面の作業が FlowNudge（この集中支援アプリ）の画面の確認であれば yes と答えてください。

例1: 予定作業「ac)flownudgeのシステム調整」、画面の作業「コード編集（コードエディタでコードを編集している）」
  → 予定作業と矛盾しないので yes
例2: 予定作業「経理の請求書処理」、画面の作業「コード編集（next.js のコードを閲覧）」
  → 明らかに別の業務なので no

yes か no の1語だけで答えてください。`
}

// 英語版。日本語版と同じ規則・同じ例 2 つ（予定作業の名前だけ英語）。英語 UI では予定作業と要約が英語なので、
// 日本語の指示と混ぜると見逃しが増えた（2026-10-06 実モデル確認：予定「Accounting: invoice processing」でコード編集を 4 回中 3 回見逃し）
function buildTaskMatchPromptEn(input: TaskMatchInput): string {
  const apps = input.applications.length > 0 ? ` / Apps in use: ${input.applications.join(", ")}` : ""
  const rules = (input.userRules ?? []).map((r) => r.trim()).filter((r) => r.length > 0)
  const rulesNote =
    rules.length > 0
      ? `

[User-defined rules] If any of the following rules applies, give priority to the rule and answer yes.
${rules.map((r) => `- ${r}`).join("\n")}`
      : ""
  return `Compare the planned task with the work currently shown on the screen.

Planned task: "${input.currentTask}"
Work on screen: ${input.activity} (${input.details})${apps}${rulesNote}

Answer yes if the work on screen is the planned task itself, or work directly needed to carry out the planned task.
Answer no only when the work on screen is clearly a different job or a different topic from the planned task.
If the description is generic (e.g. code editing, web browsing, reading a document, checking chat) and you cannot be sure it contradicts the planned task, answer yes.
Even if it looks like work, answer no when it is clearly a different job from the planned task.

If the work on screen is checking the FlowNudge screen (this focus-support app), answer yes.

Example 1: planned task "ac)flownudge system tuning", work on screen "Code editing (editing code in a code editor)"
  → does not contradict the planned task, so yes
Example 2: planned task "Accounting: invoice processing", work on screen "Code editing (reading next.js code)"
  → clearly a different job, so no

Answer with a single word: yes or no.`
}

/** 2 段目の回答を解釈する。yes→true（一致）、no→false（別作業）、読めなければ null（判定を変えない） */
export function parseTaskMatchAnswer(text: string): boolean | null {
  // 先頭の引用符・括弧・Markdown の強調（**Yes**）・箇条書きの記号・空白を除いてから読む
  const s = (text || "").trim().toLowerCase().replace(/^[`"'「『\s*_#>\-]+/, "")
  if (/^(yes\b|はい)/.test(s)) return true
  if (/^(no\b|いいえ)/.test(s)) return false
  // 「Answer: no」「判定: いいえ」のように前置きが付いた短い回答は、最初に出てくる語で読む
  if (Array.from(s).length <= 40) {
    const m = s.match(/\b(yes|no)\b|はい|いいえ/)
    if (m) return m[0] === "yes" || m[0] === "はい"
  }
  return null
}

/** 2 段目で「別の作業」と分かったときに、判定を脱線へ書き換える */
export function applyTaskMismatch(result: AnalysisResult, reasonOffTask: string): AnalysisResult {
  const alignment = Math.min(result.distraction_check.task_alignment, 0.3)
  return {
    ...result,
    category: "distracted",
    focus_score: Math.round(alignment * 100),
    distraction_check: {
      ...result.distraction_check,
      is_distracted: true,
      task_alignment: alignment,
      reason: reasonOffTask,
    },
  }
}
