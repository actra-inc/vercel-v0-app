import { createBrowserClient } from "@supabase/ssr"
import type { NudgePreferences } from "./config"
import { appleLoginEnabled, forgetLoginProvider, rememberLoginProvider } from "./login-providers.ts"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey)

// Types
export interface User {
  id: string
  email: string
  name?: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface Project {
  id: string
  user_id: string
  name: string
  color: string
  client?: string
  created_at: string
  updated_at: string
}

export interface TimeEntry {
  id: string
  user_id: string
  project_id: string
  description: string
  start_time: string
  end_time?: string
  duration: number
  tags: string[]
  created_at: string
  updated_at: string
}

export interface ReportData {
  summary: string
  productivity_analysis: string
  focus_trend: string
  distraction_summary: string
  time_distribution: {
    productive_time: number
    distracted_time: number
    neutral_time: number
  }
  key_findings: string[]
  recommendations: string[]
  overall_score: number
  source_screenshots?: string[]
  /** もとになった作業ログの範囲（生成時に付与。旧レポートには無い） */
  source_range?: { from: string; to: string; count: number }
}

export interface WorkLog {
  id: string
  user_id: string
  timestamp: string
  activity: string
  category: "productive" | "distracted" | "neutral"
  details: string
  screenshot_url?: string
  confidence?: number
  applications: string[]
  focus_score?: number
  distraction_check?: {
    is_distracted: boolean
    reason: string
    planned_task: string
    severity: "high" | "medium" | "low"
  }
  work_category?: string
  report_type?: string
  report_data?: ReportData
  created_at: string
}

/** 誤判定フィードバックから育てる、ユーザー編集可能な判定ルール */
/**
 * 構造化ルールの照合条件。デスクトップ版（flownudge-desktop の lib/metadata-judge.ts）が、
 * アプリ名・サイトのホスト名・ウィンドウタイトルでモデルを呼ばずに判定するために付ける。
 * Web 版は照合に使わず、text だけをプロンプトに渡す（text は match から作った文面）
 */
export interface AnalysisRuleMatch {
  kind: "domain" | "app" | "title"
  pattern: string
  verdict: "work" | "distracted"
  /** この予定作業のときだけ当てはめる（無ければ常に） */
  task?: string
}

export interface AnalysisRule {
  id: string
  text: string
  enabled: boolean
  created_at: string
  /** デスクトップ版が作る構造化ルールにだけ付く。付いているルールは本文を編集させない（text と match がずれるため） */
  match?: AnalysisRuleMatch
}

export interface WeeklyReportSettings {
  enabled: boolean
  channel: "email" | "slack" | "both"
  slackWebhookUrl?: string
  timezone?: string
  /** 本文の言語。UI言語は端末側にしか無いため、設定保存時・言語切替時にここへ同期する */
  language?: "ja" | "en"
}

export interface UserSettings {
  id: string
  user_id: string
  /**
   * Toggl の API トークン（画面で使う値）。2026-11-30 から、データベースには暗号文（toggl_api_token_enc）で置き、この値は
   * /api/toggl/credentials から受け取って入れる（鍵をまだ入れていない環境では、前と同じく平文の列の値）
   */
  toggl_api_token?: string
  toggl_workspace_id?: string
  capture_interval: number
  /** 旧版の名残。共用 DB に列は無く、このブランチは読み書きしない */
  auto_sync_toggl?: boolean
  /** 判定ルール（最大20件・各200文字。端末内 AI の解析プロンプトへ挿入される） */
  analysis_rules?: AnalysisRule[]
  /** 休憩・無操作リマインドの設定 */
  nudge_preferences?: NudgePreferences
  /** 週次レポート配信の設定 */
  weekly_report?: WeeklyReportSettings
  /** 作業種類カテゴリ（内訳の分類・解析プロンプトに渡す一覧）。端末間で同期する */
  activity_categories?: Array<{ id: string; name: string; color: string }>
  created_at: string
  updated_at: string
}

// Helper function to convert date strings to Date objects
function parseWorkLog(log: any): WorkLog {
  return {
    ...log,
    timestamp: typeof log.timestamp === "string" ? log.timestamp : new Date(log.timestamp).toISOString(),
    created_at: typeof log.created_at === "string" ? log.created_at : new Date(log.created_at).toISOString(),
  }
}

function parseTimeEntry(entry: any): TimeEntry {
  return {
    ...entry,
    start_time: typeof entry.start_time === "string" ? entry.start_time : new Date(entry.start_time).toISOString(),
    end_time: entry.end_time
      ? typeof entry.end_time === "string"
        ? entry.end_time
        : new Date(entry.end_time).toISOString()
      : undefined,
    created_at: typeof entry.created_at === "string" ? entry.created_at : new Date(entry.created_at).toISOString(),
    updated_at: typeof entry.updated_at === "string" ? entry.updated_at : new Date(entry.updated_at).toISOString(),
  }
}

// Auth helpers
/** このブラウザの置き場（最後に押したログインの方法を覚える。lib/login-providers.ts）。使えなければ null */
const loginStorage = () => {
  try {
    return typeof window === "undefined" ? null : window.localStorage
  } catch {
    return null
  }
}

export const signInWithGoogle = async () => {
  rememberLoginProvider(loginStorage(), "google")
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
      scopes: "https://www.googleapis.com/auth/calendar.readonly",
    },
  })
  return { data, error }
}

/**
 * 「Appleでサインイン」（2026-12-12）。Google カレンダーの許可は求めない（Apple のログインでは取れない）。
 * Supabase の側で Apple のログインが有効なときだけ、ボタンを出す（isAppleLoginEnabled）
 */
export const signInWithApple = async () => {
  rememberLoginProvider(loginStorage(), "apple")
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "apple",
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  })
  return { data, error }
}

/** Supabase の側で Apple のログインが有効か（公開の設定を読むだけ。読めなければ false） */
export const isAppleLoginEnabled = () => appleLoginEnabled(supabaseUrl, supabaseAnonKey)

/** ログアウトのあとに、最後に押したログインの方法を忘れる */
export const forgetLoginMethod = () => forgetLoginProvider(loginStorage())

export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  if (!error) forgetLoginMethod()
  return { error }
}

export const getCurrentUser = async () => {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  return { user, error }
}

// Database helpers
export const createOrUpdateUser = async (user: any) => {
  const { data, error } = await supabase
    .from("users")
    .upsert({
      id: user.id,
      email: user.email,
      name: user.user_metadata?.full_name || user.email,
      avatar_url: user.user_metadata?.avatar_url,
    })
    .select()
    .single()

  return { data, error }
}

// このブランチが使う user_settings の列。旧クラウド版が使う gemini_api_key / gemini_model は読まない
// （テーブルは共用。列は残置しているが、このコードは読み書きしない。CLAUDE.md）。
// 列は 2026-11-08 に PostgREST へ問い合わせて存在を確認済み（auto_sync_toggl は無いので外す）
// toggl_api_token_enc（暗号文）は 2026-11-30 に足した列。読むのは「暗号化して保存済みか」を知るためだけで、画面には渡さない（下の withTogglToken）
const USER_SETTINGS_COLUMNS =
  "id, user_id, toggl_api_token, toggl_api_token_enc, toggl_workspace_id, capture_interval, analysis_rules, nudge_preferences, weekly_report, activity_categories, created_at, updated_at"

// ---- Toggl のトークンの暗号化（2026-11-30 竹内さんの決定「暗号化してサーバーにおく」） ----
// 暗号化と復号はサーバー側（/api/toggl/credentials）だけ。ここ（ブラウザ）は、その口で保存し・受け取る。
// 画面の部品は今までどおり userSettings.toggl_api_token を使う（この中で埋める）ので、部品は変えていない。
// サーバーに鍵がまだ無い（503 と code "enc-not-configured"）ときは、今までどおり平文の列に書く。

const TOGGL_CREDENTIALS_API = "/api/toggl/credentials"
/** いまの人の、復号済みのトークン（メモリだけ。ほかの設定を保存して返ってきた行にも入れ直すため） */
let togglMemo: { userId: string; token: string; workspaceId: string } | null = null

/** サーバーから、本人の復号済みの資格情報を受け取る。失敗したら null */
async function fetchTogglFromServer(): Promise<{ token: string; workspaceId: string } | null> {
  if (typeof fetch !== "function" || typeof window === "undefined") return null
  try {
    const res = await fetch(TOGGL_CREDENTIALS_API, { cache: "no-store" })
    if (!res.ok) return null
    const body = await res.json()
    return typeof body?.apiToken === "string" && body.apiToken ? { token: body.apiToken, workspaceId: String(body.workspaceId ?? "") } : null
  } catch {
    return null
  }
}

/** サーバーに暗号化して保存してもらう。"saved" / "not-configured"（鍵がまだ無い。平文の道へ）/ "failed" */
async function saveTogglToServer(token: string, workspaceId: string): Promise<"saved" | "not-configured" | "failed"> {
  if (typeof fetch !== "function" || typeof window === "undefined") return "not-configured"
  try {
    const res = await fetch(TOGGL_CREDENTIALS_API, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiToken: token, workspaceId }),
    })
    if (res.ok) return "saved"
    const body = await res.json().catch(() => null)
    // 口そのものが無い（古いデプロイ）ときも、今までの道で保存する
    if (res.status === 404 || body?.code === "enc-not-configured") return "not-configured"
    return "failed"
  } catch {
    return "failed"
  }
}

/**
 * データベースから読んだ行を、画面に渡す形にする: 暗号文の列は外し、暗号化して保存してある人には復号済みのトークンを入れる
 * （覚えていればそれを、無ければサーバーに聞く）。受け取れなければ空のまま（画面は「未設定」と出す。入れ直せば直る）
 */
async function withTogglToken<T extends Record<string, any> | null>(userId: string, row: T): Promise<T> {
  if (!row) return row
  const { toggl_api_token_enc: enc, ...rest } = row as Record<string, any>
  if (!enc) {
    if (togglMemo?.userId === userId) togglMemo = null
    return rest as T
  }
  if (togglMemo?.userId !== userId) {
    const got = await fetchTogglFromServer()
    togglMemo = got ? { userId, ...got } : null
  }
  if (togglMemo) return { ...rest, toggl_api_token: togglMemo.token, toggl_workspace_id: togglMemo.workspaceId || rest.toggl_workspace_id } as unknown as T
  return rest as T
}

export const getUserSettings = async (userId: string) => {
  // .single() は0行を PGRST116 エラーにするため「未作成」と「取得失敗」を区別できない。
  // .maybeSingle() も行が重複していると PGRST116 になる（書き込み側は重複を許容しているので、
  // 読む側も 1 行に絞って読む。重複は過去の同時ロードで起こり得た）
  const { data, error } = await supabase.from("user_settings").select(USER_SETTINGS_COLUMNS).eq("user_id", userId).limit(1)
  const rows = data as any[] | null
  // 読み直しのたびにサーバーへ聞き直す（別の端末で入れ直したトークンを拾う）
  if (togglMemo?.userId === userId) togglMemo = null
  return { data: (await withTogglToken(userId, rows && rows.length > 0 ? rows[0] : null)) as UserSettings | null, error }
}

/**
 * user_settings への書き込みが失敗した原因の分類。
 * 「保存できません」だけでは対処できないため、UI側で原因別の案内を出すために使う
 */
export type SettingsWriteCause =
  | "missing_table" // テーブル自体が無い
  | "missing_column" // 列が無い
  | "stale_schema_cache" // 列はあるがPostgRESTのスキーマキャッシュが古い
  | "no_user_row" // public.users に行が無くFK違反
  | "rls_blocked" // RLSで弾かれた（0行更新を含む）
  | "network" // 通信断
  | "settings_unknown" // 設定の読み込みに失敗したままで、上書き防止のため保存を拒んだ（hooks/use-supabase-data.ts）
  | "unknown"

export interface SettingsWriteError {
  message: string
  code?: string
  cause: SettingsWriteCause
  /** 書き込めなかった列名（判明した場合） */
  missingColumns?: string[]
}

// PGRST204: "Could not find the 'toggl_api_token' column of 'user_settings' in the schema cache"
// 42703  : "column user_settings.toggl_api_token does not exist"
const MISSING_COLUMN_RE = /Could not find the '([^']+)' column|column "?([\w.]+)"? does not exist/i

function classifyDbError(error: any): { cause: SettingsWriteCause; missingColumns?: string[] } {
  const code = String(error?.code ?? "")
  const text = `${error?.message ?? ""} ${error?.details ?? ""} ${error?.hint ?? ""}`

  if (code === "PGRST205" || code === "42P01" || /Could not find the table|relation .* does not exist/i.test(text)) {
    return { cause: "missing_table" }
  }
  if (code === "PGRST204" || code === "42703" || MISSING_COLUMN_RE.test(text)) {
    const m = text.match(MISSING_COLUMN_RE)
    const name = (m?.[1] || m?.[2] || "").replace(/^.*\./, "")
    return { cause: "missing_column", missingColumns: name ? [name] : undefined }
  }
  if (code === "23503") return { cause: "no_user_row" }
  // 23505: 行は存在するのにSELECTで見えない（SELECTポリシー欠落）ときのINSERT衝突
  if (code === "42501" || code === "23505" || code === "NO_ROW_WRITTEN" || /row-level security|permission denied/i.test(text)) {
    return { cause: "rls_blocked" }
  }
  if (/Failed to fetch|NetworkError|fetch failed|Load failed/i.test(text)) return { cause: "network" }
  return { cause: "unknown" }
}

/** 1回分の書き込み（行があればUPDATE、無ければINSERT） */
async function writeUserSettingsOnce(userId: string, payload: Record<string, any>) {
  // limit(1) + 配列受けにしているのは、UNIQUE制約が無いDBで行が重複していても
  // PGRST116（"multiple (or no) rows returned"）で保存全体が失敗しないようにするため
  const { data: existing, error: fetchError } = await supabase
    .from("user_settings")
    .select("id")
    .eq("user_id", userId)
    .limit(1)

  if (fetchError) return { data: null as any, error: fetchError as any }

  if (existing && existing.length > 0) {
    const { data, error } = await supabase.from("user_settings").update(payload).eq("user_id", userId).select()
    if (error) return { data: null as any, error: error as any }
    // 0行更新はRLSのUPDATEポリシー欠落が典型。.single() だとPGRST116に潰れて
    // 原因が読めないため、明示的に検出して専用コードで返す
    if (!data || data.length === 0) {
      return { data: null as any, error: { code: "NO_ROW_WRITTEN", message: "Update affected 0 rows" } as any }
    }
    return { data: data[0], error: null as any }
  }

  const { data, error } = await supabase
    .from("user_settings")
    .insert({ user_id: userId, ...payload })
    .select()
  if (error) return { data: null as any, error: error as any }
  if (!data || data.length === 0) {
    return { data: null as any, error: { code: "NO_ROW_WRITTEN", message: "Insert returned no row" } as any }
  }
  return { data: data[0], error: null as any }
}

export const updateUserSettings = async (
  userId: string,
  settings: Partial<UserSettings>,
): Promise<{ data: any; error: SettingsWriteError | null }> => {
  // 注意: settings には toggl_api_token が含まれるため
  // 値そのものはログに出さない（ブラウザコンソールへの平文露出を防ぐ）
  console.log("💾 updateUserSettings called with keys:", { userId, keys: Object.keys(settings) })

  // updated_at はこちら側で付ける付加情報なので、その列が無い環境では
  // 落として保存を成立させてよい。呼び出し側が指定した列は絶対に落とさない
  // （落とすと「保存できたのに値が入っていない」無言の失敗になる）
  const payload: Record<string, any> = { ...settings, updated_at: new Date().toISOString() }
  let repairedUserRow = false

  // Toggl のトークンは、サーバーで暗号化して保存する（鍵がまだ無いサーバーでは、今までどおり平文の列へ）
  if ("toggl_api_token" in settings) {
    const token = settings.toggl_api_token ?? ""
    const workspaceId = token ? String(settings.toggl_workspace_id ?? "") : ""
    const saved = await saveTogglToServer(token, workspaceId)
    if (saved === "failed") {
      return { data: null, error: { message: "Failed to save Toggl credentials", cause: "unknown" } }
    }
    if (saved === "saved") {
      // 外したとき（空文字）は、平文の列にも今までどおり空文字を書く（「自分で外した」の印。hooks/use-supabase-data.ts が、
      // ほかの端末に残った古い退避コピーで復活させないために見る）。入れたときは、平文の列には書かない（サーバーが空にした）
      if (token) {
        delete payload.toggl_api_token
        delete payload.toggl_workspace_id
      }
      togglMemo = token ? { userId, token, workspaceId } : null
    }
  }

  for (let attempt = 0; attempt < 4; attempt++) {
    const { data: written, error } = await writeUserSettingsOnce(userId, payload)
    if (!error) return { data: await withTogglToken(userId, written), error: null }

    const { cause, missingColumns } = classifyDbError(error)
    console.error("❌ user_settings write failed:", { code: error?.code, cause, missingColumns })

    // 付加情報の列が無いだけなら、その列を除いて再試行する
    const droppable = (missingColumns ?? []).filter((c) => c in payload && !(c in settings))
    if (cause === "missing_column" && droppable.length > 0) {
      droppable.forEach((c) => delete payload[c])
      console.warn("⚠️ Retrying without missing column(s):", droppable)
      continue
    }

    // public.users に行が無い場合（FK違反）は行を作ってから一度だけ再試行する
    if (cause === "no_user_row" && !repairedUserRow) {
      repairedUserRow = true
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser()
      if (authUser?.id === userId) {
        await createOrUpdateUser(authUser)
        console.warn("⚠️ Created missing public.users row; retrying settings write")
        continue
      }
    }

    return {
      data: null,
      error: {
        message: error?.message || "Unknown error",
        code: error?.code,
        cause,
        missingColumns,
      },
    }
  }

  return {
    data: null,
    error: { message: "Settings write did not complete after retries", cause: "unknown" },
  }
}

export interface UserSettingsDiagnosis {
  cause: SettingsWriteCause | "ok"
  /** 生のエラーメッセージなど、原因を特定するための手掛かり */
  detail: string
  missingColumns?: string[]
  /** どのSupabaseプロジェクトに接続しているか（SQLを別プロジェクトで流した事故の切り分け用） */
  projectRef?: string
}

/** 接続先Supabaseプロジェクトの識別子（例: abcdefgh.supabase.co → abcdefgh） */
export const getSupabaseProjectRef = (): string => {
  try {
    return new URL(supabaseUrl).hostname.split(".")[0] || ""
  } catch {
    return ""
  }
}

/**
 * user_settings に読み書きできない理由を実際に問い合わせて特定する。
 * 「Supabase側の問題なのか、コード側の問題なのか」をユーザーの環境で断定するために使う
 */
export const diagnoseUserSettings = async (
  userId: string,
  writeError?: SettingsWriteError | null,
): Promise<UserSettingsDiagnosis> => {
  const projectRef = getSupabaseProjectRef()

  // 1. テーブルの存在
  const table = await supabase.from("user_settings").select("user_id").limit(1)
  if (table.error) {
    // 分類できない失敗（JWT 失効・5xx 等）を「テーブルが無い」と決め打ちしない
    // （決め打ちすると、呼び出し側がスキーマの問題とみなして Toggl のトークンを端末に平文で退避していた）
    const c = classifyDbError(table.error)
    return { cause: c.cause, detail: table.error.message, projectRef }
  }

  // 2. 列の存在（列が無ければPostgRESTではなくPGが 42703 を返す）。
  //    書き込み時に名指しされた列を優先して調べる
  const suspects = (writeError?.missingColumns ?? []).filter((c) => /^[a-z0-9_]+$/i.test(c))
  const probeColumns = suspects.length > 0 ? suspects : ["toggl_api_token", "toggl_workspace_id"]
  const cols = await supabase.from("user_settings").select(probeColumns.join(", ")).limit(1)
  if (cols.error) {
    const c = classifyDbError(cols.error)
    return {
      cause: "missing_column",
      missingColumns: c.missingColumns ?? probeColumns,
      detail: cols.error.message,
      projectRef,
    }
  }

  // 列は実在するのに書き込みがPGRST204で弾かれた場合は、PostgRESTの
  // スキーマキャッシュが古い（ALTER TABLE後にリロードされていない）
  if (writeError?.cause === "missing_column" || writeError?.code === "PGRST204") {
    return {
      cause: "stale_schema_cache",
      missingColumns: writeError?.missingColumns,
      detail: writeError?.message ?? "",
      projectRef,
    }
  }

  // 3. 自分の行の存在
  const row = await supabase.from("user_settings").select("id").eq("user_id", userId).maybeSingle()
  if (row.error) {
    const c = classifyDbError(row.error)
    return { cause: c.cause, missingColumns: c.missingColumns, detail: row.error.message, projectRef }
  }
  if (!row.data) {
    const owner = await supabase.from("users").select("id").eq("id", userId).maybeSingle()
    if (!owner.error && !owner.data) {
      return { cause: "no_user_row", detail: "public.users にログイン中ユーザーの行がありません", projectRef }
    }
    return { cause: "unknown", detail: "user_settings に行がまだありません", projectRef }
  }

  // 4. 書き込み可否（updated_at だけ触る無害な更新）
  const write = await supabase
    .from("user_settings")
    .update({ updated_at: new Date().toISOString() })
    .eq("user_id", userId)
    .select("user_id")
  if (write.error) {
    const c = classifyDbError(write.error)
    return { cause: c.cause, missingColumns: c.missingColumns, detail: write.error.message, projectRef }
  }
  if (!write.data || write.data.length === 0) {
    return { cause: "rls_blocked", detail: "user_settings の行を更新できませんでした（0行）", projectRef }
  }

  return { cause: "ok", detail: "user_settings への読み書きは正常です", projectRef }
}

export const getProjects = async (userId: string) => {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true })

  return { data, error }
}

export const createProject = async (project: Omit<Project, "id" | "created_at" | "updated_at">) => {
  const { data, error } = await supabase.from("projects").insert(project).select().single()

  return { data, error }
}

export const updateProject = async (id: string, updates: Partial<Project>) => {
  const { data, error } = await supabase.from("projects").update(updates).eq("id", id).select().single()

  return { data, error }
}

export const deleteProject = async (id: string) => {
  const { error } = await supabase.from("projects").delete().eq("id", id)

  return { error }
}

export const getTimeEntries = async (userId: string, date?: string) => {
  let query = supabase
    .from("time_entries")
    .select(`
      *,
      projects:project_id (
        id,
        name,
        color,
        client
      )
    `)
    .eq("user_id", userId)
    .order("start_time", { ascending: false })

  if (date) {
    const startOfDay = new Date(date)
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay = new Date(date)
    endOfDay.setHours(23, 59, 59, 999)

    query = query.gte("start_time", startOfDay.toISOString()).lte("start_time", endOfDay.toISOString())
  }

  const { data, error } = await query

  // Parse date strings to ensure consistency
  if (data) {
    return { data: data.map(parseTimeEntry), error }
  }

  return { data, error }
}

export const createTimeEntry = async (entry: Omit<TimeEntry, "id" | "created_at" | "updated_at">) => {
  const { data, error } = await supabase.from("time_entries").insert(entry).select().single()

  if (data) {
    return { data: parseTimeEntry(data), error }
  }

  return { data, error }
}

export const updateTimeEntry = async (id: string, updates: Partial<TimeEntry>) => {
  const { data, error } = await supabase.from("time_entries").update(updates).eq("id", id).select().single()

  if (data) {
    return { data: parseTimeEntry(data), error }
  }

  return { data, error }
}

export const deleteTimeEntry = async (id: string) => {
  const { error } = await supabase.from("time_entries").delete().eq("id", id)

  return { error }
}

export const getWorkLogs = async (userId: string, limit = 500) => {
  const { data, error } = await supabase
    .from("work_logs")
    .select("*")
    .eq("user_id", userId)
    .order("timestamp", { ascending: false })
    .limit(limit)

  // Parse date strings to ensure consistency
  if (data) {
    return { data: data.map(parseWorkLog), error }
  }

  return { data, error }
}

// screenshot_url / report_data.source_screenshots を DB insert/update 用のオブジェクトから
// 常に取り除く（許可リスト方式＝画像URLは一切許可しない）。
// 「画像・画面内容を端末の外に出さない」はこのブランチの最重要の不変条件（CLAUDE.md）で、
// Supabase は旧クラウド版と共用のため、ここが唯一かつ最後の防波堤になる。
// このブランチの画像URLは canvas.toBlob → URL.createObjectURL の blob: のみで、
// セッションを跨いで永続化する理由がない（表示用の blob: URL は呼び出し側が
// hooks/use-supabase-data.ts の addWorkLog でローカル値をマージして維持する）。
// 以前は blob: だけを弾く拒否リストだったため、data:image/... のような画像バイト列
// そのものが素通りし得た（M-2）
function stripImageUrlFields<T extends { screenshot_url?: unknown; report_data?: any }>(obj: T): T {
  const safe: any = { ...obj }
  delete safe.screenshot_url
  if (safe.report_data && typeof safe.report_data === "object") {
    const { source_screenshots: _ss, ...restReportData } = safe.report_data
    safe.report_data = restReportData
  }
  return safe
}

export const createWorkLog = async (log: Omit<WorkLog, "id" | "created_at">) => {
  const { distraction_check: _dc, ...rest } = log as any
  const insertLog = stripImageUrlFields(rest)
  const { data, error } = await supabase.from("work_logs").insert(insertLog).select().single()

  if (data) {
    return { data: parseWorkLog(data), error }
  }

  return { data, error }
}

// 期間を指定して作業ログ（レポート行を除く）を取得する。
// getWorkLogs は「直近500件」の窓しか持たず、30秒間隔では約4時間ぶんに
// しかならないため、作業内訳の期間集計や日報の対象抽出はこちらを使う。
// 返り値の truncated が true のときは期間内の全件を取り切れていない
// （呼び出し側で「一部のみ集計」と明示すること）
export const getWorkLogsInRange = async (
  userId: string,
  fromISO: string,
  toISO: string,
  limit = 5000,
  // 集計用途では必要な列だけ取る（全列だと1か月ぶん×details等で数MBになる）。
  // 部分選択時は created_at 等が無く parseWorkLog が例外になるため、そのまま返す
  columns = "*",
) => {
  // 呼び出し側は定数しか渡さないが、多重防御として列名以外の構文
  // （埋め込みリソースの括弧など）を拒否する
  if (!/^[a-zA-Z0-9_,\s*]+$/.test(columns)) {
    return { data: null, error: { message: "invalid columns" } as any, truncated: false }
  }
  const { data, error } = await supabase
    .from("work_logs")
    .select(columns)
    .eq("user_id", userId)
    .gte("timestamp", fromISO)
    .lt("timestamp", toISO)
    .is("report_type", null)
    .order("timestamp", { ascending: true })
    .limit(limit)

  const rows = data as any[] | null
  return {
    data: rows ? (columns === "*" ? rows.map(parseWorkLog) : (rows as WorkLog[])) : rows,
    error,
    truncated: (rows?.length ?? 0) >= limit,
  }
}

// 注意: RLSのDELETEポリシーが無い環境では、Supabaseはエラーを返さず
// 「0行削除」で成功扱いになる。.select("id") で削除された行を返させ、
// 削除件数を呼び出し側で検証できるようにする。
// 作業ログの部分更新（誤判定フィードバックによる再分類などに使う）。
// 必ず所有者条件を付ける（RLSが効いていない環境でも他人の行を書き換えられない多重防御）
export const updateWorkLog = async (id: string, userId: string, updates: Partial<WorkLog>) => {
  // 現状の唯一の呼び出し元（hooks/use-supabase-data.ts の DB_SAFE_FIELDS）は
  // screenshot_url / report_data を渡さないが、将来の呼び出し元が増えても
  // 不変条件が崩れないよう、insert と同じ許可リストをここにも効かせる（多重防御）
  const safeUpdates = stripImageUrlFields(updates)
  const { data, error } = await supabase
    .from("work_logs")
    .update(safeUpdates)
    .eq("id", id)
    .eq("user_id", userId)
    .select()
  if (error) return { data: null, error }
  if (!data || data.length === 0) {
    // RLSのUPDATEポリシー欠落や他人の行の指定は「エラーなし0行」になる
    return { data: null, error: { message: "Update affected 0 rows" } as any }
  }
  return { data: parseWorkLog(data[0]), error: null }
}

// userId を渡すと所有者条件も付ける（RLSが正しく効いていない環境でも
// 他人の行のidを指定して消せないようにする多重防御）
export const deleteWorkLog = async (id: string, userId?: string) => {
  let query = supabase.from("work_logs").delete().eq("id", id)
  if (userId) query = query.eq("user_id", userId)
  const { data, error } = await query.select("id")

  return { error, deletedCount: data?.length ?? 0 }
}

export const deleteAllWorkLogs = async (userId: string) => {
  // 「作業ログの全クリア」ではレポート（report_type付きの行）は削除しない
  // （レポートはReportsタブの deleteAllReports で別管理）
  const { data, error } = await supabase
    .from("work_logs")
    .delete()
    .eq("user_id", userId)
    .is("report_type", null)
    .select("id")

  return { error, deletedCount: data?.length ?? 0 }
}

export const deleteAllReports = async (userId: string) => {
  // summary（集中レポート）と daily（日報）の両方を対象にする
  const { data, error } = await supabase
    .from("work_logs")
    .delete()
    .eq("user_id", userId)
    .not("report_type", "is", null)
    .select("id")

  return { error, deletedCount: data?.length ?? 0 }
}

export const getReports = async (userId: string, limit = 20) => {
  const { data, error } = await supabase
    .from("work_logs")
    .select("*")
    .eq("user_id", userId)
    .eq("report_type", "summary")
    .order("timestamp", { ascending: false })
    .limit(limit)

  if (data) {
    return { data: data.map(parseWorkLog), error }
  }

  return { data, error }
}

// スクリーンショットのStorageアップロードは実装していない。
// 以前ここにあった uploadScreenshot() は getPublicUrl() で公開URLを返す実装で、
// 呼び出し元が無いまま残っていた（有効化した瞬間に画面キャプチャが
// URLを知る全員に見える状態になる）。必要になったら非公開バケット＋
// 署名付きURL（createSignedUrl）で作り直すこと。
