"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { displayName } from "@/lib/login-providers"
import {
  getCurrentUser,
  getUserSettings,
  updateUserSettings,
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  getTimeEntries,
  createTimeEntry,
  updateTimeEntry,
  deleteTimeEntry,
  getWorkLogs,
  createWorkLog,
  updateWorkLog,
  deleteAllWorkLogs,
  type User,
  type Project,
  type TimeEntry,
  type WorkLog,
  type UserSettings,
  type SettingsWriteCause,
} from "@/lib/supabase"
import { createOrUpdateUser } from "@/lib/supabase"
import { DEFAULT_CAPTURE_INTERVAL_SECONDS } from "@/lib/config"
import {
  readScopedTogglCredentials,
  readLegacyTogglCredentials,
  writeScopedTogglCredentials,
  clearLegacyTogglCredentials,
  clearTogglCredentials,
} from "@/lib/toggl-credentials"

export function useSupabaseData() {
  const [user, setUser] = useState<User | null>(null)
  const [userSettings, setUserSettings] = useState<UserSettings | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([])
  const [workLogs, setWorkLogs] = useState<WorkLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // user_settings の取得に失敗したまま（＝設定が分からないまま）か。この状態で保存すると、判定ルール・作業種類・
  // 週次設定（JSON 列は丸ごと置き換え）を既定値で上書きしてしまうため、保存を止める判断に使う
  const [settingsLoadFailed, setSettingsLoadFailed] = useState(false)
  const settingsLoadFailedRef = useRef(false)
  const markSettingsLoadFailed = (failed: boolean) => {
    settingsLoadFailedRef.current = failed
    setSettingsLoadFailed(failed)
  }
  const hasLoadedRef = useRef(false)
  const userIdRef = useRef<string | null>(null)
  const inFlightRef = useRef<Promise<void> | null>(null)

  // 全データを初期状態に戻す（ログアウト時・別アカウントでのログイン時）。前のアカウントの設定・ログを見せ続けない
  const resetData = useCallback(() => {
    setUser(null)
    setUserSettings(null)
    setProjects([])
    setTimeEntries([])
    setWorkLogs([])
    setError(null)
    markSettingsLoadFailed(false)
    userIdRef.current = null
    hasLoadedRef.current = false
    setLoading(true)
  }, [])

  // useCallbackでloadUserDataをメモ化して、依存関係の問題を解決
  const loadUserData = useCallback(async () => {
    // 同時に 2 回走らせない（?code= の交換と SIGNED_IN の両方から呼ばれると、user_settings の
    // SELECT→INSERT が競合して行が重複し、以後の取得が失敗していた）
    if (inFlightRef.current) return inFlightRef.current
    const run = loadUserDataOnce()
    inFlightRef.current = run
    try {
      await run
    } finally {
      inFlightRef.current = null
    }
  }, [])

  const loadUserDataOnce = async () => {
    try {
      // 初回のみローディング表示（再フェッチ時はコンテンツを維持して画面共有を継続）
      if (!hasLoadedRef.current) {
        setLoading(true)
      }
      setError(null)

      const { user: currentUser, error: userError } = await getCurrentUser()

      if (userError || !currentUser) {
        console.log("User not authenticated")
        setLoading(false)
        return
      }
      if (userIdRef.current && userIdRef.current !== currentUser.id) {
        // 別のアカウントでログインし直した（別タブでの切り替え等）
        resetData()
      }
      userIdRef.current = currentUser.id

      // public.users 行を担保する（upsertなので冪等）。
      // 全テーブルが REFERENCES public.users(id) を持つため、この行が無いと
      // 新規ユーザーの最初の保存（設定・ログ・プロジェクト）がFK違反で失敗する。
      // 従来この処理は AuthProvider にあったが、AuthProvider はどこからも
      // マウントされておらず、行を作る経路が存在しなかった
      const { error: ensureUserError } = await createOrUpdateUser(currentUser)
      if (ensureUserError) {
        console.warn("Failed to ensure public.users row (will retry next load):", ensureUserError.message)
      }

      setUser({
        id: currentUser.id,
        email: currentUser.email || "",
        // Apple だけで入った人は、Apple から受け取ったお名前を出さない（プライバシーポリシー 1-1-2）
        name: displayName(currentUser),
        avatar_url: currentUser.user_metadata?.avatar_url,
        created_at: currentUser.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })

      // Load user settings
      try {
        const { data: settings, error: settingsError } = await getUserSettings(currentUser.id)

        // 端末に退避されているToggl資格情報をDBへ移行する
        // （DB保存に一本化: サーバー側でトークンを解決できるようにし、
        //   端末間でも設定が同期されるようにする）。
        // 本人のキー → 旧仕様の共有キー の順に見る
        const localCreds = readScopedTogglCredentials(currentUser.id) ?? readLegacyTogglCredentials()

        if (settingsError) {
          // 取得失敗（ネットワーク断・5xx・JWT失効など）は「未作成」と区別する。
          // ここで既定値を書き込むと、行が実在する場合にUPDATEされて
          // ユーザーのモデル・間隔設定が既定値へ巻き戻ってしまう。
          // 何もせず次回ロードに任せる（表示は page.tsx 側のフォールバック既定値で動く）。
          // 設定が分からない間は updateSettings も保存を拒む（既定値で上書きしないため）
          console.warn("Error loading settings (skipping init, will retry next load):", settingsError)
          markSettingsLoadFailed(true)
        } else if (settings) {
          markSettingsLoadFailed(false)
          // 移行対象は「一度も設定されていない（null/undefined）」場合のみ。
          // 空文字は「明示的にクリアした」印なので、他端末に残る旧localStorage値で
          // 復活させてはいけない
          if (localCreds && settings.toggl_api_token == null) {
            const { data: migrated, error: migrateError } = await updateUserSettings(currentUser.id, {
              toggl_api_token: localCreds.token,
              toggl_workspace_id: localCreds.workspaceId,
            })
            setUserSettings(migrated || settings)
            // 重要: DB書き込みが成功した場合のみ端末側のコピーを消す。
            // 失敗時（DBに列が無い等）に消すと、資格情報の最後のコピーを
            // 破壊してしまい「保存したのに消えた」が確定してしまう。
            // 失敗時は残しておけば次回ロードで移行を再試行できる
            if (migrated) {
              clearTogglCredentials(currentUser.id)
              console.log("🔁 Migrated Toggl credentials from local storage to user_settings")
            } else {
              // 移行できないので端末に残すが、旧共有キーのままだと同じ端末で
              // 別アカウントにログインした人が拾ってしまうため本人のキーへ移す
              writeScopedTogglCredentials(currentUser.id, localCreds)
              clearLegacyTogglCredentials()
              console.warn(
                "⚠️ Toggl credential migration to DB failed; keeping a device-local copy for retry",
                migrateError?.cause,
              )
            }
          } else {
            setUserSettings(settings)
            // DB側が設定済み（または明示クリア済み）なら端末上の平文トークンは
            // もう不要なので掃除する（残すと平文がブラウザに永久残存する）
            if (localCreds && settings.toggl_api_token != null) {
              clearTogglCredentials(currentUser.id)
            }
          }
        } else {
          // 行が確実に存在しない（error=null かつ data=null）場合のみ既定値を作成する
          markSettingsLoadFailed(false)
          // auto_sync_toggl は共用 DB に列が無く（2026-11-08 に PostgREST へ問い合わせて確認）、入れると
          // 新規ユーザーの最初の行作成が 42703 で失敗していた。どこからも使っていないので送らない
          const defaultSettings = {
            capture_interval: DEFAULT_CAPTURE_INTERVAL_SECONDS,
            // 端末に退避された値があれば初期作成時に取り込む
            ...(localCreds
              ? { toggl_api_token: localCreds.token, toggl_workspace_id: localCreds.workspaceId }
              : {}),
          }
          const { data: newSettings } = await updateUserSettings(currentUser.id, defaultSettings)
          if (newSettings) {
            setUserSettings(newSettings)
            if (localCreds) clearTogglCredentials(currentUser.id)
          } else if (localCreds) {
            writeScopedTogglCredentials(currentUser.id, localCreds)
            clearLegacyTogglCredentials()
          }
        }
      } catch (err) {
        console.warn("Settings error:", err)
        markSettingsLoadFailed(true)
      }

      // Load projects
      try {
        const { data: projectsData, error: projectsError } = await getProjects(currentUser.id)
        if (projectsError) {
          console.warn("Error loading projects:", projectsError)
        } else if (projectsData) {
          setProjects(projectsData)
        }
      } catch (err) {
        console.warn("Projects error:", err)
      }

      // Load time entries
      try {
        const { data: entriesData, error: entriesError } = await getTimeEntries(currentUser.id)
        if (entriesError) {
          console.warn("Error loading time entries:", entriesError)
        } else if (entriesData) {
          setTimeEntries(entriesData)
        }
      } catch (err) {
        console.warn("Time entries error:", err)
      }

      // Load work logs (削除済みタイムスタンプより新しいものだけ表示)
      try {
        const { data: logsData, error: logsError } = await getWorkLogs(currentUser.id)
        if (logsError) {
          console.warn("Error loading work logs:", logsError)
        } else if (logsData) {
          const clearedAt = localStorage.getItem(`work_logs_cleared_at_${currentUser.id}`)
          // レポート（summary/daily等）はログクリアの対象外なので、クリア時刻より古くても表示する
          const filtered = clearedAt
            ? logsData.filter(
                (log) => !!log.report_type || new Date(log.timestamp) > new Date(clearedAt),
              )
            : logsData
          setWorkLogs(filtered)
        }
      } catch (err) {
        console.warn("Work logs error:", err)
      }

      hasLoadedRef.current = true
      setLoading(false)
    } catch (err) {
      console.error("Error loading user data:", err)
      setError(err instanceof Error ? err.message : "Failed to load user data")
      hasLoadedRef.current = true
      setLoading(false)
    }
  }

  // Load initial data
  useEffect(() => {
    loadUserData()
  }, [loadUserData])

  // Update settings
  const updateSettings = async (settings: Partial<UserSettings>) => {
    if (!user) {
      throw new Error("User not authenticated")
    }

    console.log("🔄 updateSettings called with keys:", Object.keys(settings))

    if (settingsLoadFailedRef.current && userSettings === null) {
      // 設定を読めていない状態で保存すると、判定ルール・作業種類・週次設定を既定値で上書きしてしまう。
      // 読み直しを始めて、この保存は拒む（UI は保存失敗として案内する）
      void loadUserData()
      const failure = new Error("Settings have not been loaded yet; refusing to overwrite them") as Error & {
        failureCause?: SettingsWriteCause
      }
      failure.failureCause = "settings_unknown"
      throw failure
    }

    try {
      const { data, error } = await updateUserSettings(user.id, settings)

      if (error) {
        console.error("❌ Error updating settings:", error)
        // 呼び出し側が原因別に分岐（フォールバック保存・案内文の出し分け）できるよう、
        // 分類結果をErrorに載せて渡す。message文字列の中身に依存した判定は誤診を招く
        const failure = new Error(error.message) as Error & {
          code?: string
          failureCause?: SettingsWriteCause
          missingColumns?: string[]
        }
        failure.code = error.code
        failure.failureCause = error.cause
        failure.missingColumns = error.missingColumns
        throw failure
      }

      console.log("✅ Settings updated successfully")

      if (data) {
        setUserSettings(data)
      }

      return data
    } catch (error) {
      console.error("❌ Exception in updateSettings:", error)
      throw error
    }
  }

  // Project operations
  // ※ state更新は関数型で行う（古いクロージャ経由の連続操作で直前の変更が消えないように）
  const addProject = async (project: Omit<Project, "id" | "created_at" | "updated_at">) => {
    if (!user) {
      throw new Error("User not authenticated")
    }
    // 呼び出し側は user_id を渡してこないため、ここで補完する。
    // RLSのINSERTポリシーは auth.uid() = user_id を要求するので、
    // 未設定のままだと必ず違反してプロジェクト作成が失敗する
    const { data, error } = await createProject({ ...project, user_id: user.id })
    if (error) throw new Error(error.message || "Failed to create project")
    if (data) {
      setProjects((prev) => [...prev, data])
    }
    return data
  }

  const editProject = async (id: string, updates: Partial<Project>) => {
    const { data, error } = await updateProject(id, updates)
    if (error) throw new Error(error.message || "Failed to update project")
    if (data) {
      setProjects((prev) => prev.map((p) => (p.id === id ? data : p)))
    }
    return data
  }

  const removeProject = async (id: string) => {
    const { error } = await deleteProject(id)
    if (error) throw new Error(error.message || "Failed to delete project")
    setProjects((prev) => prev.filter((p) => p.id !== id))
  }

  // Time entry operations
  const addTimeEntry = async (entry: Omit<TimeEntry, "id" | "created_at" | "updated_at">) => {
    const { data, error } = await createTimeEntry(entry)
    if (error) throw new Error(error.message || "Failed to create time entry")
    if (data) {
      setTimeEntries((prev) => [data, ...prev])
    }
    return data
  }

  const editTimeEntry = async (id: string, updates: Partial<TimeEntry>) => {
    const { data, error } = await updateTimeEntry(id, updates)
    if (error) throw new Error(error.message || "Failed to update time entry")
    if (data) {
      setTimeEntries((prev) => prev.map((e) => (e.id === id ? data : e)))
    }
    return data
  }

  const removeTimeEntry = async (id: string) => {
    const { error } = await deleteTimeEntry(id)
    if (error) throw new Error(error.message || "Failed to delete time entry")
    setTimeEntries((prev) => prev.filter((e) => e.id !== id))
  }

  // Work log operations
  const addWorkLog = async (log: Omit<WorkLog, "id" | "created_at">) => {
    if (!user) {
      throw new Error("User not authenticated")
    }

    const { data, error } = await createWorkLog({ ...log, user_id: user.id })
    if (error) {
      // ネットワーク一時エラーはthrowせずwarnに留める
      const msg = error.message || ""
      if (msg.includes("fetch") || msg.includes("network") || msg.includes("Failed")) {
        console.warn("⚠️ Work log save skipped (network):", msg)
        return null
      }
      throw new Error(msg || "Failed to create work log")
    }
    if (data) {
      // 通常ログの追加時のみ削除タイムスタンプをリセットする
      // クリア時刻マーカーは残し続ける（フィルタは「クリア時刻より古い通常ログ」
      // だけを隠すので、新しいログの表示には影響しない）。
      // 以前はここで新規ログのたびにマーカーを削除しており、DB削除が効いて
      // いない環境（RLSのDELETEポリシー未設定）では次回ロード時に
      // クリア済みログが全件復活していた
      // DBに保存されない/加工されるフィールドを、セッション中の表示用に
      // ローカルの値で補ってstateへ反映する:
      //  - screenshot_url: blob: URLはinsert前に除去される
      //  - distraction_check: insert前に常に除去されるため、補わないと
      //    脱線詳細パネル（理由・重大度）が追加直後から一切表示されない
      //  - report_data: source_screenshots の blob: が除去されるため、
      //    セッション中はローカル版を使ってサムネイルを表示する
      let merged: typeof data = data
      if (log.screenshot_url && !data.screenshot_url) {
        merged = { ...merged, screenshot_url: log.screenshot_url }
      }
      if (log.distraction_check && !merged.distraction_check) {
        merged = { ...merged, distraction_check: log.distraction_check }
      }
      if (log.report_data) {
        merged = { ...merged, report_data: log.report_data }
      }
      setWorkLogs((prev) => [merged, ...prev])
      return merged
    }
    return data
  }

  // 作業ログの部分更新（誤判定フィードバックの再分類など）。
  // distraction_check 等のローカル専用フィールドはDBに無い場合があるため、
  // 返り値ではなくローカルのマージで表示を更新する
  const editWorkLog = async (id: string, updates: Partial<WorkLog>) => {
    if (!user) {
      throw new Error("User not authenticated")
    }
    // DBに実在する列だけをUPDATEに載せる。distraction_check はinsert時に
    // 除去される（列が無い）ため、そのまま送るとPGRST204で失敗する。
    // 表示は全フィールドをローカルへマージして更新する
    const DB_SAFE_FIELDS = ["activity", "category", "details", "work_category", "focus_score", "confidence"] as const
    const dbUpdates = Object.fromEntries(
      Object.entries(updates).filter(([key]) => (DB_SAFE_FIELDS as readonly string[]).includes(key)),
    ) as Partial<WorkLog>
    if (Object.keys(dbUpdates).length > 0) {
      const { error } = await updateWorkLog(id, user.id, dbUpdates)
      if (error) throw new Error(error.message || "Failed to update work log")
    }
    setWorkLogs((prev) => prev.map((log) => (log.id === id ? { ...log, ...updates } : log)))
    return true
  }

  const clearWorkLogs = async (): Promise<{ dbDeleteFailed: boolean }> => {
    if (!user) {
      throw new Error("User not authenticated")
    }

    const regularCount = workLogs.filter((log) => !log.report_type).length

    // 削除タイムスタンプを先に記録（DB削除が失敗しても再表示されないよう）
    const clearedAt = new Date().toISOString()
    localStorage.setItem(`work_logs_cleared_at_${user.id}`, clearedAt)
    // レポート（summary/daily）はクリア対象外なので残す
    setWorkLogs((prev) => prev.filter((log) => !!log.report_type))

    // DB削除はベストエフォート（失敗してもlocalStorageで隠蔽）
    // ただし0件削除（RLSのDELETEポリシー未設定）は呼び出し側に伝えて警告できるようにする
    try {
      const { error, deletedCount } = await deleteAllWorkLogs(user.id)
      if (error) {
        console.warn("DB delete work logs warning:", error.message)
        return { dbDeleteFailed: true }
      }
      return { dbDeleteFailed: regularCount > 0 && deletedCount === 0 }
    } catch (err) {
      console.warn("DB delete work logs failed:", err)
      return { dbDeleteFailed: true }
    }
  }

  return {
    user,
    userSettings,
    projects,
    timeEntries,
    workLogs,
    loading,
    error,
    settingsLoadFailed,
    resetData,
    updateSettings,
    addProject,
    editProject,
    removeProject,
    addTimeEntry,
    editTimeEntry,
    removeTimeEntry,
    addWorkLog,
    editWorkLog,
    clearWorkLogs,
    refreshData: loadUserData,
  }
}
