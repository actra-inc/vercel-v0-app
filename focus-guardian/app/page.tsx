"use client"

import { useEffect, useState, useCallback, useMemo, useRef } from "react"
import {
  supabase,
  signInWithGoogle,
  signInWithApple,
  isAppleLoginEnabled,
  forgetLoginMethod,
  diagnoseUserSettings,
  getWorkLogsInRange,
  type UserSettingsDiagnosis,
} from "@/lib/supabase"
import { useSupabaseData } from "@/hooks/use-supabase-data"
import type { TogglSaveResult } from "@/components/toggl-settings"
import {
  readScopedTogglCredentials,
  writeScopedTogglCredentials,
  clearTogglCredentials,
} from "@/lib/toggl-credentials"
import { TimeTracker } from "@/components/time-tracker"
import { WorkLogPanel, type WorkLogPanelHandle } from "@/components/work-log-panel"
import { SettingsPanel } from "@/components/settings-panel"
import { ReportsTab } from "@/components/reports-tab"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Settings, LogOut, Activity, FileText, BarChart3, Camera, Brain, Calendar, Shield, CheckCircle, TrendingUp, Download } from "lucide-react"
import { ActivityBreakdown, DEFAULT_CATEGORIES, type ActivityCategory } from "@/components/activity-breakdown"
import { VersionBadge } from "@/components/version-badge"
import { useTranslation } from "@/lib/i18n"
import { DEFAULT_CAPTURE_INTERVAL_SECONDS, normalizeNudgePreferences, type NudgePreferences } from "@/lib/config"
import { clearLocalNudgePreferences, readLocalNudgePreferences, writeLocalNudgePreferences } from "@/lib/nudge-local"
import { generateDailyReportLocal, generateSummaryReportLocal } from "@/lib/local-reports"

// ---- 作業種類カテゴリの端末退避（DBが正。ここは移行元とフォールバック） ----
const LEGACY_CATEGORIES_KEY = "activity_categories"
const categoriesKey = (userId: string) => `activity_categories_${userId}`

function normalizeCategories(raw: unknown): ActivityCategory[] | null {
  if (!Array.isArray(raw)) return null
  const list = raw
    .filter((c): c is ActivityCategory => !!c && typeof c === "object" && typeof (c as any).name === "string")
    .map((c) => ({
      id: typeof c.id === "string" && c.id ? c.id : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      // "その他" → "未分類" へ移行
      name: c.name === "その他" ? "未分類" : c.name,
      color: typeof c.color === "string" && c.color ? c.color : "#6B7280",
    }))
  return list
}

function readLocalCategories(userId: string): ActivityCategory[] | null {
  if (typeof window === "undefined") return null
  try {
    const scoped = localStorage.getItem(categoriesKey(userId))
    const legacy = localStorage.getItem(LEGACY_CATEGORIES_KEY)
    const raw = scoped ?? legacy
    if (!raw) return null
    return normalizeCategories(JSON.parse(raw))
  } catch {
    return null
  }
}

function writeLocalCategories(userId: string, categories: ActivityCategory[]) {
  try {
    localStorage.setItem(categoriesKey(userId), JSON.stringify(categories))
  } catch {
    /* 保存できない環境では無視 */
  }
}

function clearLocalCategories(userId: string) {
  try {
    localStorage.removeItem(categoriesKey(userId))
    // 旧共有キーは共有端末で他アカウントへ漏れるため、DB移行後は必ず消す
    localStorage.removeItem(LEGACY_CATEGORIES_KEY)
  } catch {
    /* no-op */
  }
}

const Page = () => {
  const { t, language } = useTranslation()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)
  const isLoggedInRef = useRef(false)
  const [currentTask, setCurrentTask] = useState("")
  const [currentTab, setCurrentTab] = useState("logs")
  // ログイン失敗の理由（/auth/callback から ?auth_error= で渡される）
  const [authError, setAuthError] = useState<{ code: string; detail: string } | null>(null)
  // 「Appleでサインイン」を出すか（Supabase の側で Apple のログインが有効なときだけ。読めるまで・読めないときは出さない）
  const [appleLogin, setAppleLogin] = useState(false)
  useEffect(() => {
    if (!authChecked || isLoggedIn) return
    let alive = true
    void isAppleLoginEnabled().then((on) => {
      if (alive) setAppleLogin(on)
    })
    return () => {
      alive = false
    }
  }, [authChecked, isLoggedIn])
  const [screenSessions, setScreenSessions] = useState<Array<{ id: string; startTime: Date; endTime?: Date; task: string }>>([])
  // 他タブ表示中も解析が続いていることをヘッダーで示すためのフラグ
  const [isScreenTracking, setIsScreenTracking] = useState(false)
  // 設定画面を開くときに、どのタブを選択した状態で開くか
  const [settingsInitialTab, setSettingsInitialTab] = useState("local")

  const openSettings = useCallback((tab: string = "local") => {
    setSettingsInitialTab(tab)
    setCurrentTab("settings")
  }, [])
  const screenSessionStartRef = useRef<{ time: Date; task: string } | null>(null)
  // ログアウト前に画面共有を止めるための取っ手（止めずにアンマウントすると中断の警告音・通知が出る）
  const workLogPanelRef = useRef<WorkLogPanelHandle>(null)
  // 作業種類カテゴリ。正は user_settings.activity_categories（DB・端末間同期）。
  // 旧仕様のlocalStorage（ユーザー非依存キー）は初回にDBへ移行する。
  // DBに保存できない環境（列未追加）ではユーザースコープのlocalStorageへ退避する
  const [categories, setCategories] = useState<ActivityCategory[]>(DEFAULT_CATEGORIES)
  const categoriesSyncedForRef = useRef<string | null>(null)

  const handleTrackingChange = useCallback((isTracking: boolean, startTime: Date | null) => {
    setIsScreenTracking(isTracking)
    if (isTracking && startTime) {
      screenSessionStartRef.current = { time: startTime, task: currentTask }
    } else {
      const started = screenSessionStartRef.current
      if (started) {
        const now = new Date()
        setScreenSessions((prev) => [
          { id: Date.now().toString(), startTime: started.time, endTime: now, task: started.task },
          ...prev,
        ])
        screenSessionStartRef.current = null
      }
    }
  }, [currentTask])

  const {
    user,
    userSettings,
    projects,
    workLogs,
    loading,
    settingsLoadFailed,
    resetData,
    updateSettings,
    addProject,
    editProject,
    removeProject,
    addWorkLog,
    editWorkLog,
    clearWorkLogs,
    refreshData,
  } = useSupabaseData()

  // カテゴリの読み込み・移行（ユーザーごとに1回）
  useEffect(() => {
    // 初回ロード完了まで待つ（設定取得に失敗して userSettings が null のままでも、
    // 端末保存からは復元できるようにする）
    if (!user?.id || loading) return
    if (categoriesSyncedForRef.current === user.id) return
    categoriesSyncedForRef.current = user.id

    const fromDb = Array.isArray(userSettings?.activity_categories)
      ? normalizeCategories(userSettings.activity_categories)
      : null
    if (fromDb && fromDb.length > 0) {
      setCategories(fromDb)
      clearLocalCategories(user.id)
      return
    }
    // DBに無ければ端末保存（本人スコープ → 旧共有キー）から取り込み、DBへ移行する
    const local = readLocalCategories(user.id)
    if (local && local.length > 0) {
      setCategories(local)
      updateSettings({ activity_categories: local })
        .then(() => clearLocalCategories(user.id))
        .catch((e) => {
          console.warn("Category migration to DB failed; keeping device-local copy:", e)
          writeLocalCategories(user.id, local)
        })
    }
  }, [user?.id, loading, userSettings, updateSettings])

  const handleCategoriesChange = useCallback(
    async (newCategories: ActivityCategory[]) => {
      setCategories(newCategories)
      try {
        await updateSettings({ activity_categories: newCategories })
        if (user?.id) clearLocalCategories(user.id)
      } catch (e) {
        // 列が無い環境（align-schema未実行）では端末に退避して次回ロードで再移行する
        console.warn("Failed to save categories to DB; keeping device-local copy:", e)
        if (user?.id) writeLocalCategories(user.id, newCategories)
      }
    },
    [updateSettings, user?.id],
  )

  // ログイン失敗理由をURLから拾って表示する（拾ったらURLからは消す）
  useEffect(() => {
    if (typeof window === "undefined") return
    const params = new URLSearchParams(window.location.search)
    const code = params.get("auth_error") || params.get("error")
    if (!code) return
    setAuthError({ code, detail: params.get("auth_detail") || params.get("error_description") || "" })
    const url = new URL(window.location.href)
    ;["auth_error", "auth_detail", "error", "error_description", "error_code"].forEach((k) =>
      url.searchParams.delete(k),
    )
    window.history.replaceState({}, "", url.toString())
  }, [])

  // Supabaseの Redirect URLs にコールバックURLが未登録だと、認証コードが
  // /auth/callback ではなくトップページ（Site URL）に ?code= で届く。
  // その場合でもログインを成立させるため、ここでも交換を試みる。
  useEffect(() => {
    if (typeof window === "undefined") return
    const params = new URLSearchParams(window.location.search)
    const code = params.get("code")
    if (!code) return

    const stripCode = () => {
      const url = new URL(window.location.href)
      url.searchParams.delete("code")
      window.history.replaceState({}, "", url.toString())
    }

    supabase.auth
      .exchangeCodeForSession(code)
      .then(({ data, error }) => {
        stripCode()
        if (error || !data?.session) {
          // 別ドメインへ飛ばされた場合、PKCEのcode_verifierが無いので必ずここに来る
          setAuthError({
            code: "code_on_root",
            detail:
              error?.message ||
              t('lp_codeOnRoot'),
          })
          return
        }
        setIsLoggedIn(true)
        isLoggedInRef.current = true
        setAuthChecked(true)
        refreshData()
      })
      .catch((err) => {
        stripCode()
        setAuthError({ code: "code_on_root", detail: String(err?.message || err) })
      })
  }, [])

  useEffect(() => {
    let mounted = true

    const checkAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession()

        if (mounted) {
          setIsLoggedIn(!!session)
          setAuthChecked(true)
        }
      } catch (error) {
        console.error("Auth check error:", error)
        if (mounted) {
          setAuthChecked(true)
        }
      }
    }

    checkAuth()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (mounted) {
        const wasLoggedIn = isLoggedInRef.current
        isLoggedInRef.current = !!session
        setIsLoggedIn(!!session)
        setAuthChecked(true)

        // 実際に新規ログインした時だけデータをリフレッシュ
        // TOKEN_REFRESHED や タブ復帰時の SIGNED_IN 再発火では refreshData を呼ばない
        if (event === "SIGNED_IN" && session && !wasLoggedIn) {
          refreshData()
        }
        // ログアウト（別タブからも含む）では前のアカウントの設定・ログをメモリに残さない
        if (event === "SIGNED_OUT") {
          resetData()
        }
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, []) // 依存配列を空にして初回のみ実行


  // Toggl資格情報の保存先はDB(user_settings)が正。ただしDB側に列が無い等で
  // 保存できない環境では、この端末のlocalStorageへ退避して連携自体は動くようにする
  // （次回ロード時に use-supabase-data 側がDBへの移行を自動で再試行する）
  // 退避先はユーザーIDで分ける（共有端末で別アカウントにログインしたときに
  // 他人のトークンを拾わないようにするため）
  const [togglLocalCreds, setTogglLocalCreds] = useState<{ token: string; workspaceId: string } | null>(null)

  useEffect(() => {
    if (!user?.id) {
      setTogglLocalCreds(null)
      return
    }
    setTogglLocalCreds(readScopedTogglCredentials(user.id))
  }, [user?.id])

  const togglApiToken = userSettings?.toggl_api_token || togglLocalCreds?.token || ""
  const togglWorkspaceId = userSettings?.toggl_workspace_id || togglLocalCreds?.workspaceId || ""
  // DBに無く端末ローカルだけにある場合、サーバーはトークンを解決できないため
  // API呼び出し時にクライアントから渡す必要がある
  const togglCredentialsLocalOnly = !userSettings?.toggl_api_token && Boolean(togglLocalCreds?.token)

  const handleTogglCredentialsChange = useCallback(
    async (token: string, workspaceId: string): Promise<TogglSaveResult> => {
      try {
        await updateSettings({ toggl_api_token: token, toggl_workspace_id: workspaceId })
        // DBに入ったので端末ローカルの退避コピーは不要
        if (user?.id) clearTogglCredentials(user.id)
        setTogglLocalCreds(null)
        return { stored: "db" }
      } catch (error: any) {
        // 「列が無い」と決め打ちせず、実際に問い合わせて原因を確定させる
        // （列が無いのか / 列はあるがPostgRESTのキャッシュが古いのか / RLSで弾かれているのか）
        let diagnosis: UserSettingsDiagnosis | null = null
        try {
          if (user) {
            diagnosis = await diagnoseUserSettings(user.id, {
              message: String(error?.message ?? ""),
              code: error?.code,
              cause: error?.failureCause ?? "unknown",
              missingColumns: error?.missingColumns,
            })
          }
        } catch (diagError) {
          console.warn("Failed to diagnose user_settings:", diagError)
        }

        const cause = diagnosis && diagnosis.cause !== "ok" ? diagnosis.cause : error?.failureCause
        if (error && typeof error === "object") {
          error.failureCause = cause
          error.diagnosisDetail = diagnosis?.detail
          error.projectRef = diagnosis?.projectRef
        }

        // DB側のスキーマが原因なら、この端末へ退避して機能自体は使えるようにする
        const schemaIssue =
          cause === "missing_column" || cause === "missing_table" || cause === "stale_schema_cache"
        if (schemaIssue && user?.id) {
          try {
            if (token && workspaceId) {
              writeScopedTogglCredentials(user.id, { token, workspaceId })
              // 書き込めたか確認する（プライベートモード等では保存されない）。
              // 保存できていないのに「この端末に保存しました」と出すと、
              // 実際には資格情報がどこにも残らない
              if (!readScopedTogglCredentials(user.id)) {
                throw new Error("local fallback storage is unavailable")
              }
              setTogglLocalCreds({ token, workspaceId })
            } else {
              clearTogglCredentials(user.id)
              setTogglLocalCreds(null)
            }
            return {
              stored: "local",
              cause,
              detail: [diagnosis?.detail, diagnosis?.projectRef && `project: ${diagnosis.projectRef}`]
                .filter(Boolean)
                .join(" / "),
            }
          } catch (storageError) {
            console.warn("Local fallback storage failed:", storageError)
          }
        }
        throw error
      }
    },
    [updateSettings, user],
  )

  // 判定ルール（誤判定フィードバック）。配列でなければ空扱い
  const analysisRules = useMemo(
    () => (Array.isArray(userSettings?.analysis_rules) ? userSettings.analysis_rules : []),
    [userSettings?.analysis_rules],
  )
  const handleAnalysisRulesChange = useCallback(
    async (rules: any[]) => {
      await updateSettings({ analysis_rules: rules })
    },
    [updateSettings],
  )

  // 週次レポート配信の設定（DB値を正規化）
  const weeklyReport = useMemo(() => {
    const wr = (userSettings?.weekly_report ?? {}) as any
    return {
      enabled: wr?.enabled === true,
      channel: (wr?.channel === "slack" || wr?.channel === "both" ? wr.channel : "email") as
        | "email"
        | "slack"
        | "both",
      slackWebhookUrl: typeof wr?.slackWebhookUrl === "string" ? wr.slackWebhookUrl : "",
    }
  }, [userSettings?.weekly_report])
  const handleWeeklyReportChange = useCallback(
    async (settings: any) => {
      await updateSettings({
        weekly_report: {
          ...settings,
          // 配信時刻の週境界は利用者のタイムゾーンで計算させる
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          // 本文の言語（サーバーはUI言語を知らないため設定に載せる）
          language,
        },
      })
    },
    [updateSettings, language],
  )

  // UI言語を切り替えたら、配信オンの週次レポートの言語も追従させる。
  // 保存に失敗しても書き込みを繰り返さないよう、ユーザー×言語ごとに1回だけ試みる
  const weeklyLangSyncedRef = useRef<string | null>(null)
  useEffect(() => {
    if (loading || !user) return
    const wr = userSettings?.weekly_report
    if (!wr || wr.enabled !== true) return
    if ((wr.language ?? "ja") === language) return
    const key = `${user.id}:${language}`
    if (weeklyLangSyncedRef.current === key) return
    weeklyLangSyncedRef.current = key
    void Promise.resolve(updateSettings({ weekly_report: { ...wr, language } })).catch(() => {})
  }, [loading, user, userSettings?.weekly_report, language, updateSettings])

  // 休憩・無操作リマインドの設定（DB値を正規化。列が無くても既定値で動く）
  // DB に保存先の列が無い環境では、この端末に退避した設定を使う（lib/nudge-local.ts）
  const [localNudge, setLocalNudge] = useState<NudgePreferences | null>(null)
  useEffect(() => {
    if (!user?.id) {
      setLocalNudge(null)
      return
    }
    if (userSettings?.nudge_preferences != null) {
      // DB に値があれば端末の退避コピーは要らない（別の端末が先に保存した場合に、古いコピーが残り続けないように）
      clearLocalNudgePreferences(user.id)
      setLocalNudge(null)
      return
    }
    setLocalNudge(readLocalNudgePreferences(user.id))
  }, [user?.id, userSettings?.nudge_preferences])
  const nudgePreferences = useMemo(
    () =>
      userSettings?.nudge_preferences != null
        ? normalizeNudgePreferences(userSettings.nudge_preferences)
        : localNudge ?? normalizeNudgePreferences(undefined),
    [userSettings?.nudge_preferences, localNudge],
  )

  const handleSignOut = useCallback(async () => {
    // 解析中なら先に画面共有を止める（アンマウントで止まると「画面共有が切れました」の警告音・通知が出る）
    workLogPanelRef.current?.stopCapture()
    await supabase.auth.signOut()
    forgetLoginMethod()
    setIsLoggedIn(false)
  }, [])

  const handleGenerateReport = useCallback(async () => {
    const regularLogs = workLogs.filter((log: any) => !log.report_type)
    if (regularLogs.length < 3) throw new Error("Need at least 3 logs")

    const sourceLogs = regularLogs.slice(0, 3)
    // 端末内 AI で生成（モデルが使えなければログからの機械的なレポートになる）
    const reportData = await generateSummaryReportLocal(
      sourceLogs,
      language,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    )

    const sourceScreenshots = sourceLogs
      .map((log: any) => log.screenshot_url)
      .filter((url: any): url is string => typeof url === "string" && url.length > 0)

    // もとになった作業ログの時刻レンジと件数（レポートカードの「対象」表示に使う）
    const sourceTimes = sourceLogs.map((log: any) => new Date(log.timestamp).getTime())
    const sourceRange = {
      from: new Date(Math.min(...sourceTimes)).toISOString(),
      to: new Date(Math.max(...sourceTimes)).toISOString(),
      count: sourceLogs.length,
    }

    const savedReport = await addWorkLog({
      user_id: user?.id || "",
      timestamp: new Date().toISOString(),
      activity: t('wlp_autoReport'),
      category: "neutral",
      details: reportData.summary,
      applications: [],
      report_type: "summary",
      report_data: { ...reportData, source_screenshots: sourceScreenshots, source_range: sourceRange },
    })
    if (!savedReport) {
      // addWorkLogはネットワーク系エラーでthrowせずnullを返す。
      // ここでthrowしないとレポートが無言で消える（呼び出し元のcatchが表示を出す）
      throw new Error("Report save failed (network error)")
    }
  }, [workLogs, addWorkLog, t, language])

  // 今日（ローカル日付）の通常ログ。日報生成の素材になる
  const todayRegularLogs = useMemo(() => {
    const todayStr = new Date().toDateString()
    return workLogs.filter(
      (log: any) => !log.report_type && new Date(log.timestamp).toDateString() === todayStr,
    )
  }, [workLogs])

  // デスクトップ版で解析中かの推定（D-2）。デスクトップ版は Web の状態を持たないので、
  // 直近の通常ログの時刻が「間隔 × 2 + 60 秒」以内なら解析中とみなす。時刻の経過で消えるよう 30 秒ごとに再評価する
  const [badgeNow, setBadgeNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setBadgeNow(Date.now()), 30_000)
    return () => clearInterval(id)
  }, [])
  const isDesktopTracking = useMemo(() => {
    if (isScreenTracking) return false
    let latest = 0
    for (const log of workLogs as any[]) {
      if (log.report_type) continue
      const ts = new Date(log.timestamp).getTime()
      if (Number.isFinite(ts) && ts > latest) latest = ts
    }
    if (!latest) return false
    const intervalSec = userSettings?.capture_interval || DEFAULT_CAPTURE_INTERVAL_SECONDS
    return badgeNow - latest <= (intervalSec * 2 + 60) * 1000
  }, [isScreenTracking, workLogs, userSettings?.capture_interval, badgeNow])

  const handleGenerateDailyReport = useCallback(async () => {
    // 「今日」はクリック時点で判定し直す（useMemo版は日付をまたぐと
    // 前日のまま固定され、昨日のログが今日の日報になっていた）。
    // メモリ上のworkLogsは直近500件の窓しか無く、30秒間隔だと約4時間で
    // あふれて古いログが日報から静かに欠落するため、DBから今日ぶんを取り直す
    const dayStart = new Date()
    dayStart.setHours(0, 0, 0, 0)
    const dayEnd = new Date(dayStart)
    dayEnd.setDate(dayEnd.getDate() + 1)

    let logsForToday: any[] = []
    if (user?.id) {
      const { data: rangeLogs, error: rangeError } = await getWorkLogsInRange(
        user.id,
        dayStart.toISOString(),
        dayEnd.toISOString(),
      )
      if (!rangeError && rangeLogs) {
        // 「全てクリア」済みのログはUI表示と同様に対象外にする
        let visible = rangeLogs
        try {
          const clearedAt = localStorage.getItem(`work_logs_cleared_at_${user.id}`)
          if (clearedAt) {
            const clearedTime = new Date(clearedAt).getTime()
            visible = rangeLogs.filter((log) => new Date(log.timestamp).getTime() > clearedTime)
          }
        } catch {
          /* localStorage不可の環境ではそのまま */
        }
        logsForToday = visible
      } else {
        console.warn("Range fetch for daily report failed; falling back to in-memory logs:", rangeError)
      }
    }
    if (logsForToday.length === 0) {
      // DB取得に失敗した場合のみ、従来どおりメモリ上の窓から抽出する
      const todayStr = new Date().toDateString()
      logsForToday = workLogs.filter(
        (log: any) => !log.report_type && new Date(log.timestamp).toDateString() === todayStr,
      )
    }
    if (logsForToday.length === 0) throw new Error("No logs today")

    // 端末内 AI で生成（内部で最大60件へ等間隔サンプリング。モデル不可時は機械的な日報）
    const reportData = await generateDailyReportLocal(
      logsForToday,
      new Date().toLocaleDateString(language === "ja" ? "ja-JP" : "en-US"),
      language,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    )

    const savedReport = await addWorkLog({
      user_id: user?.id || "",
      timestamp: new Date().toISOString(),
      activity: t('dr_cardTitle'),
      category: "neutral",
      details: reportData.summary,
      applications: [],
      report_type: "daily",
      // 日報は summary レポート（ReportData 型）とは別の形（DailyReportData）で report_data に入れる。
      // 表示側（reports-tab）は report_type で分岐して読むため、型は緩めて保存する
      report_data: {
        ...reportData,
        // 対象日と件数（日報カードの「対象」表示に使う）
        source_range: { from: dayStart.toISOString(), to: dayEnd.toISOString(), count: logsForToday.length },
      } as any,
    })
    if (!savedReport) {
      // addWorkLogはネットワーク系エラーでthrowせずnullを返す。
      // ここでthrowしないとレポートが無言で消える（呼び出し元のcatchが表示を出す）
      throw new Error("Report save failed (network error)")
    }
  }, [workLogs, user, addWorkLog, t, language])

  const reportsCount = useMemo(() => workLogs.filter((log: any) => !!log.report_type).length, [workLogs])
  const canGenerate = useMemo(() => workLogs.filter((log: any) => !log.report_type).length >= 3, [workLogs])
  const canGenerateDaily = todayRegularLogs.length > 0

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-orange-600 border-r-transparent"></div>
          <p className="mt-4 text-gray-600">{t('page_checkingAuth')}</p>
        </div>
      </div>
    )
  }

  if (!isLoggedIn) {
    const handleSignIn = async () => {
      try {
        await signInWithGoogle()
      } catch (error) {
        console.error("Login error:", error)
        alert(t('page_loginError'))
      }
    }
    const handleAppleSignIn = async () => {
      try {
        const { error } = await signInWithApple()
        if (error) throw error
      } catch (error) {
        console.error("Login error:", error)
        alert(t('page_loginError'))
      }
    }
    // Apple のマーク（デスクトップ版のログインの画面と同じもの）
    const AppleIcon = () => (
      <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden fill="currentColor">
        <path d="M16.37 1.43c0 1.14-.42 2.2-1.25 3.04-.87.9-1.93 1.42-3.07 1.33a3.13 3.13 0 0 1-.02-.38c0-1.1.48-2.27 1.33-3.1.42-.42.95-.78 1.6-1.06.64-.28 1.25-.43 1.83-.46.02.21.04.42.04.63h-.46Zm4.4 16.2c-.35.82-.77 1.57-1.26 2.26-.66.94-1.2 1.6-1.62 1.96-.65.6-1.35.9-2.1.92-.53 0-1.18-.15-1.93-.46-.76-.31-1.45-.46-2.09-.46-.67 0-1.38.15-2.15.46-.77.31-1.39.47-1.86.49-.72.03-1.43-.29-2.15-.95-.46-.4-1.03-1.08-1.71-2.05-.74-1.03-1.34-2.23-1.82-3.6C3.06 14.65 2.8 13.2 2.8 11.8c0-1.6.35-2.98 1.04-4.14a6.1 6.1 0 0 1 2.18-2.2 5.86 5.86 0 0 1 2.94-.83c.58 0 1.34.18 2.28.53.94.35 1.54.53 1.8.53.2 0 .87-.21 2.02-.62 1.08-.39 2-.55 2.75-.49 2.03.16 3.56.97 4.57 2.42-1.82 1.1-2.72 2.65-2.7 4.63.02 1.55.58 2.83 1.68 3.85.5.47 1.05.84 1.67 1.1-.13.39-.28.76-.43 1.12Z" />
      </svg>
    )
    const GoogleIcon = () => (
      <svg className="h-5 w-5" viewBox="0 0 24 24">
        <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
        <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
      </svg>
    )
    return (
      <div className="min-h-screen bg-white">
        {/* Header */}
        <header className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur-md shadow-sm">
          <div className="container mx-auto flex h-16 items-center justify-between px-6">
            <div className="flex items-center gap-3">
              <img src="/flownudge-logo.png" alt="FlowNudge" className="h-9 w-9 object-contain" />
              <span className="text-xl font-bold text-gray-900">FlowNudge</span>
            </div>
            <div className="flex items-center gap-4">
              <a href={language === "en" ? "/download/en" : "/download"} className="text-sm font-medium text-gray-700 hover:text-gray-900 hover:underline">
                {t('lp_downloadMac')}
              </a>
              <Button onClick={handleSignIn} className="bg-orange-500 hover:bg-orange-600 text-white gap-2">
                <GoogleIcon />
                {t('lp_signIn')}
              </Button>
              {/* Apple のログインが有効なときだけ（幅の狭い画面では、すぐ下の大きいボタンを使う） */}
              {appleLogin && (
                <Button onClick={handleAppleSignIn} className="hidden sm:inline-flex bg-black hover:bg-gray-800 text-white gap-2">
                  <AppleIcon />
                  {t('lp_signInApple')}
                </Button>
              )}
            </div>
          </div>
        </header>

        {/* ログイン失敗時のみ表示（成功時は何も出ないので通常の見た目は変わらない） */}
        {authError && (
          <div className="border-b border-red-200 bg-red-50 px-6 py-3">
            <div className="container mx-auto max-w-4xl text-sm text-red-800">
              <span className="font-semibold">{t('lp_loginFailed')}</span>
              <span className="ml-2 font-mono text-xs">[{authError.code}]</span>
              {authError.detail && <div className="mt-1 text-xs text-red-700">{authError.detail}</div>}
              <div className="mt-1 text-xs text-red-600">
                {authError.code === "no_code" || authError.code === "code_on_root"
                  ? t('lp_loginFailedRedirect', {
                      url: `${typeof window !== "undefined" ? window.location.origin : ""}/auth/callback`,
                    })
                  : t('lp_loginFailedCookie')}
              </div>
            </div>
          </div>
        )}

        {/* Hero */}
        <section className="bg-gradient-to-br from-orange-50 via-white to-amber-50 py-24 px-6">
          <div className="container mx-auto max-w-4xl text-center">
            <img src="/flownudge-logo.png" alt="FlowNudge" className="h-24 w-24 object-contain mx-auto mb-6" />
            <h1 className="text-5xl font-bold text-gray-900 mb-4">FlowNudge</h1>
            <p className="text-2xl font-medium text-orange-600 mb-6">{t('lp_tagline')}</p>
            <p className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">{t('lp_heroDesc')}</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button onClick={handleSignIn} size="lg" className="bg-white text-gray-800 hover:bg-gray-50 border border-gray-300 shadow-md text-base w-72 px-8 py-6 h-auto gap-3">
                <GoogleIcon />
                {t('lp_getStarted')}
              </Button>
              {/* ダウンロードのボタン（2026-12-10 関口さん: 「Googleで始める」の右に同じ大きさで。幅は両方 w-72 にそろえる。色はデスクトップ版の基本の色 #ffd700・文字は墨） */}
              <Button asChild size="lg" className="bg-[#ffd700] text-[#1c1c1c] hover:bg-[#f5cc00] border border-[#ffd700] shadow-md text-base w-72 px-8 py-6 h-auto gap-3">
                <a href={language === "en" ? "/download/en" : "/download"}>
                  <Download className="h-5 w-5" />
                  {t('lp_downloadMac')}
                </a>
              </Button>
            </div>
            {/* 「Appleでサインイン」（2026-12-12。Supabase の側で Apple のログインが有効なときだけ出す。「Googleで始める」と同じ大きさ） */}
            {appleLogin && (
              <div className="mt-4 flex flex-col items-center gap-3">
                <Button onClick={handleAppleSignIn} size="lg" className="bg-black text-white hover:bg-gray-800 border border-black shadow-md text-base w-72 px-8 py-6 h-auto gap-3">
                  <AppleIcon />
                  {t('lp_signInApple')}
                </Button>
                <p className="max-w-xl text-xs text-gray-500">{t('lp_twoMethods')}</p>
              </div>
            )}
          </div>
        </section>

        {/* Features */}
        <section className="py-20 px-6 bg-white">
          <div className="container mx-auto max-w-5xl">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">{t('lp_howTitle')}</h2>
            <p className="text-center text-gray-500 mb-14 text-lg">{t('lp_howSub')}</p>
            <div className="grid md:grid-cols-2 gap-8">
              {[
                { Icon: Camera, title: t('lp_f1Title'), desc: t('lp_f1Desc') },
                { Icon: Brain, title: t('lp_f2Title'), desc: t('lp_f2Desc') },
                { Icon: TrendingUp, title: t('lp_f3Title'), desc: t('lp_f3Desc') },
                { Icon: Calendar, title: t('lp_f4Title'), desc: t('lp_f4Desc') },
              ].map(({ Icon, title, desc }) => (
                <div key={title} className="flex gap-5 p-6 rounded-2xl border border-orange-100 bg-orange-50/50">
                  <div className="flex-shrink-0 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500 text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                    <p className="text-gray-600 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Google Data Usage */}
        <section className="py-20 px-6 bg-gray-50">
          <div className="container mx-auto max-w-3xl">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Shield className="h-7 w-7 text-orange-500" />
              <h2 className="text-3xl font-bold text-gray-900">{t('lp_dataTitle')}</h2>
            </div>
            <p className="text-center text-gray-500 mb-12 text-lg">{t('lp_dataSub')}</p>
            <div className="space-y-5">
              {[
                { title: t('lp_d1Title'), desc: t('lp_d1Desc') },
                { title: t('lp_d2Title'), desc: t('lp_d2Desc') },
                { title: t('lp_d3Title'), desc: t('lp_d3Desc') },
              ].map(({ title, desc }) => (
                <div key={title} className="flex gap-4 p-5 rounded-xl bg-white border border-gray-200 shadow-sm">
                  <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-gray-800 mb-1">{title}</p>
                    <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 px-6 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">{t('lp_ctaTitle')}</h2>
          <p className="text-orange-100 mb-8 text-lg">{appleLogin ? t('lp_ctaSubApple') : t('lp_ctaSub')}</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button onClick={handleSignIn} size="lg" className="bg-white text-orange-600 hover:bg-orange-50 text-base px-8 py-6 h-auto gap-3 font-semibold">
              <GoogleIcon />
              {t('lp_signIn')}
            </Button>
            {appleLogin && (
              <Button onClick={handleAppleSignIn} size="lg" className="bg-black text-white hover:bg-gray-800 text-base px-8 py-6 h-auto gap-3 font-semibold">
                <AppleIcon />
                {t('lp_signInApple')}
              </Button>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t bg-white py-8 px-6">
          <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <img src="/flownudge-logo.png" alt="FlowNudge" className="h-6 w-6 object-contain" />
              <span className="text-sm font-medium text-gray-700">FlowNudge</span>
              <span className="text-sm text-gray-400">{t('lp_footerTagline')}</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-gray-400">
              <a href="/privacy" className="hover:text-gray-600 hover:underline">{t('page_privacyPolicy')}</a>
              <span>·</span>
              <a href="/terms" className="hover:text-gray-600 hover:underline">{t('page_termsOfService')}</a>
              <span>·</span>
              <a href={language === "en" ? "/download/en" : "/download"} className="hover:text-gray-600 hover:underline">{t('lp_downloadMac')}</a>
            </div>
          </div>
          <div className="container mx-auto mt-4 text-center">
            <VersionBadge />
          </div>
        </footer>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-orange-600 border-r-transparent"></div>
          <p className="mt-4 text-gray-600">{t('page_loadingData')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-slate-100">
      {/* ヘッダー */}
      <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-md shadow-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center">
              <img src="/flownudge-logo.png" alt="FlowNudge" className="h-10 w-10 object-contain" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">FlowNudge</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* 解析中インジケーター（他タブに移動しても継続していることを示す） */}
            {isScreenTracking && (
              <button
                type="button"
                onClick={() => setCurrentTab("logs")}
                className="flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-100"
                title={t('page_trackingBadgeHint')}
              >
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                {t('page_trackingBadge')}
              </button>
            )}
            {/* デスクトップ版で解析中（直近の作業ログの時刻から推定） */}
            {isDesktopTracking && (
              <button
                type="button"
                onClick={() => setCurrentTab("logs")}
                className="flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-100"
                title={t('page_trackingBadgeDesktopHint')}
              >
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                {t('page_trackingBadgeDesktop')}
              </button>
            )}

            {/* ユーザー情報（Google審査用：取得データの表示） */}
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5">
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.name || user.email || ""}
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                  {(user?.name || user?.email || "?")[0].toUpperCase()}
                </div>
              )}
              <div className="hidden sm:block">
                {user?.name && (
                  <p className="text-xs font-medium text-gray-800 leading-tight">{user.name}</p>
                )}
                <p className="text-xs text-gray-500 leading-tight">{user?.email}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => openSettings("local")} className="gap-2">
              <Settings className="h-4 w-4" />
              {t('page_settings')}
            </Button>
            <Button variant="outline" size="sm" onClick={handleSignOut} className="gap-2 bg-transparent">
              <LogOut className="h-4 w-4" />
              {t('page_logout')}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* 設定を読み込めていない間は保存を拒むので、その理由と再読み込みの導線を出す */}
        {settingsLoadFailed && !userSettings && (
          <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <span className="flex-1">{t('page_settingsLoadFailed')}</span>
            <Button size="sm" variant="outline" onClick={() => void refreshData()}>
              {t('page_settingsRetry')}
            </Button>
          </div>
        )}
        <Tabs value={currentTab} onValueChange={setCurrentTab} className="space-y-4">
          <TabsList className="bg-white/80 backdrop-blur-sm border shadow-sm">
            <TabsTrigger value="logs" className="gap-2">
              <Activity className="h-4 w-4" />
              {t('page_tabLogs')}
            </TabsTrigger>
            <TabsTrigger value="reports" className="gap-2">
              <FileText className="h-4 w-4" />
              {t('page_tabReports')}
              {reportsCount > 0 && (
                <span className="ml-1 rounded-full bg-orange-500 px-2 py-0.5 text-xs text-white">{reportsCount}</span>
              )}
            </TabsTrigger>
            <TabsTrigger value="breakdown" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              {t('page_tabBreakdown')}
            </TabsTrigger>
          </TabsList>

          {/* forceMount + CSSで非表示にすることで、他タブに移動しても
              画面共有ストリームと自動キャプチャのタイマーが止まらないようにする
              （TabsContentは既定で非アクティブ時にアンマウントされ、
                useScreenCaptureのクリーンアップがストリームを停止してしまう） */}
          <TabsContent value="logs" forceMount className="space-y-4 data-[state=inactive]:hidden">
            <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
              {/* 左側: タイムトラッカー */}
              <div>
                <TimeTracker
                  onTimeEntryChange={() => {}}
                  onCurrentTaskChange={setCurrentTask}
                  screenSessions={screenSessions}
                  togglApiToken={togglApiToken}
                  togglWorkspaceId={togglWorkspaceId}
                  togglCredentialsLocalOnly={togglCredentialsLocalOnly}
                  onOpenTogglSettings={() => openSettings("toggl")}
                  userId={user?.id || ""}
                />
              </div>

              {/* 右側: 作業ログパネル */}
              <div>
                <WorkLogPanel
                  ref={workLogPanelRef}
                  currentTask={currentTask}
                  captureInterval={userSettings?.capture_interval || DEFAULT_CAPTURE_INTERVAL_SECONDS}
                  workLogs={workLogs as any}
                  categories={categories}
                  addWorkLog={addWorkLog}
                  clearWorkLogs={clearWorkLogs}
                  onTrackingChange={handleTrackingChange}
                  onOpenReports={() => setCurrentTab("reports")}
                  nudgePreferences={nudgePreferences}
                  analysisRules={analysisRules}
                  onAnalysisRulesChange={handleAnalysisRulesChange}
                  editWorkLog={editWorkLog}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="reports">
            <ReportsTab
              workLogs={workLogs}
              userId={user?.id || ""}
              onRefresh={refreshData}
              onGenerateReport={handleGenerateReport}
              canGenerate={canGenerate}
              onGenerateDailyReport={handleGenerateDailyReport}
              canGenerateDaily={canGenerateDaily}
            />
          </TabsContent>

          <TabsContent value="breakdown">
            <ActivityBreakdown
              userId={user?.id || ""}
              categories={categories}
              captureInterval={userSettings?.capture_interval || DEFAULT_CAPTURE_INTERVAL_SECONDS}
              onCategoriesChange={handleCategoriesChange}
            />
          </TabsContent>

          <TabsContent value="settings">
            <SettingsPanel
              onClose={() => setCurrentTab("logs")}
              initialTab={settingsInitialTab}
              captureInterval={userSettings?.capture_interval || DEFAULT_CAPTURE_INTERVAL_SECONDS}
              togglApiToken={togglApiToken}
              togglWorkspaceId={togglWorkspaceId}
              togglCredentialsLocalOnly={togglCredentialsLocalOnly}
              onCaptureIntervalChange={async (interval) => {
                await updateSettings({ capture_interval: interval })
              }}
              nudgePreferences={nudgePreferences}
              onNudgePreferencesChange={async (prefs) => {
                try {
                  await updateSettings({ nudge_preferences: prefs })
                  if (user?.id) clearLocalNudgePreferences(user.id)
                  setLocalNudge(null)
                  return { stored: "db" as const }
                } catch (error: any) {
                  // DB 側のスキーマが原因（列が無い等）なら、この端末へ退避して設定を効かせる
                  const cause = error?.failureCause
                  const schemaIssue =
                    cause === "missing_column" || cause === "missing_table" || cause === "stale_schema_cache"
                  if (schemaIssue && user?.id && writeLocalNudgePreferences(user.id, prefs)) {
                    setLocalNudge(prefs)
                    return { stored: "local" as const }
                  }
                  throw error
                }
              }}
              analysisRules={analysisRules}
              onAnalysisRulesChange={handleAnalysisRulesChange}
              weeklyReport={weeklyReport}
              onWeeklyReportChange={handleWeeklyReportChange}
              onTogglCredentialsChange={handleTogglCredentialsChange}
              projects={projects}
              addProject={addProject}
              editProject={editProject}
              removeProject={removeProject}
            />
          </TabsContent>
        </Tabs>
      </main>

      {/* ビルド情報（どのデプロイを見ているかの確認用） */}
      <footer className="border-t bg-white/60 py-4">
        <div className="container mx-auto px-4 text-center">
          <VersionBadge />
        </div>
      </footer>
    </div>
  )
}

export default Page
