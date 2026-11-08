"use client"

import type React from "react"

import { useRef, useState, useEffect, useMemo, useCallback, useImperativeHandle } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Upload, Play, Pause, Camera, Zap, Trash2, AlertCircle, MonitorX, MonitorUp, RefreshCw, X, Coffee, Smartphone } from "lucide-react"
import { WorkLogItem } from "@/components/work-log-item"
import { AIAnalysisStatus } from "@/components/ai-analysis-status"
import { AudioPermissionManager } from "@/components/audio-permission-manager"
import { NotificationPermissionManager } from "@/components/notification-permission-manager"
import { showDistractionNotification, showCaptureInterruptedNotification, showReminderNotification } from "@/lib/notification"
import { useScreenCapture, type CaptureStartErrorCode } from "@/hooks/use-screen-capture"
import type { TranslationKey } from "@/lib/translations/ja"
import { cn } from "@/lib/utils"
import { useTranslation } from "@/lib/i18n"
import { DEFAULT_NUDGE_PREFERENCES, MAX_ANALYSIS_RULES, MAX_ANALYSIS_RULE_LENGTH, type NudgePreferences } from "@/lib/config"
import type { AnalysisRule, WorkLog } from "@/lib/supabase"
import { evaluateNudgeTick, initialNudgeState, snoozeBreak, type NudgeState } from "@/lib/nudge-logic"
import { useLocalAi } from "@/hooks/use-local-ai"
import { prewarmLocalAi } from "@/lib/local-ai"
import { buildAnalysisPrompt, normalizeAnalysis } from "@/lib/analysis-prompt"
import { generateSummaryReportLocal } from "@/lib/local-reports"
import { runAnalysisLocal, verifyTaskMatchLocal } from "@/lib/local-analysis"
import { buildLogEntry } from "@/lib/log-entry"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import type { ActivityCategory } from "@/components/activity-breakdown"

interface DistractionCheck {
  is_distracted: boolean
  reason: string
  planned_task: string
  severity: "high" | "medium" | "low"
}

interface ReportData {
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
}

interface WorkLogEntry {
  id: string
  timestamp: Date
  activity: string
  category: "productive" | "distracted" | "neutral"
  details: string
  screenshot_url?: string
  confidence?: number
  applications?: string[]
  focus_score?: number
  distraction_check?: DistractionCheck
  report_type?: string
  report_data?: ReportData
}

/** 親（app/page.tsx）から画面共有を止めるための取っ手。ログアウト前に止めて、中断の警告音を鳴らさないために使う */
export interface WorkLogPanelHandle {
  stopCapture: () => void
}

interface WorkLogPanelProps {
  /** React 19 では ref を通常の prop として受け取れる */
  ref?: React.Ref<WorkLogPanelHandle>
  currentTask: string
  captureInterval: number
  workLogs: WorkLogEntry[]
  categories: ActivityCategory[]
  addWorkLog: (log: any) => Promise<any>
  clearWorkLogs: () => Promise<{ dbDeleteFailed: boolean } | void>
  onTrackingChange?: (isTracking: boolean, startTime: Date | null) => void
  /** レポートタブへ切り替える（作業ログとレポートの違いの導線） */
  onOpenReports?: () => void
  /** 休憩・無操作リマインドの設定（page.tsx側で正規化済み） */
  nudgePreferences?: NudgePreferences
  /** 判定ルール（誤判定フィードバック）。渡されたときだけ「これは仕事です」を出す */
  analysisRules?: AnalysisRule[]
  onAnalysisRulesChange?: (rules: AnalysisRule[]) => void | Promise<void>
  /** 誤判定ログの再分類（DB更新＋ローカル反映） */
  editWorkLog?: (id: string, updates: Partial<WorkLog>) => Promise<any>
}

// アラート音。コンポーネントの状態に依存しないのでモジュールスコープに置き、
// 脱線アラートと画面共有の中断通知の両方から呼べるようにする
function playAlertTone() {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()

    for (let i = 0; i < 2; i++) {
      setTimeout(() => {
        const oscillator = audioContext.createOscillator()
        const gainNode = audioContext.createGain()

        oscillator.connect(gainNode)
        gainNode.connect(audioContext.destination)

        oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.15)

        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3)

        oscillator.start(audioContext.currentTime)
        oscillator.stop(audioContext.currentTime + 0.3)
      }, i * 400)
    }

    // 再生完了後にAudioContextを解放（作りっぱなしだとブラウザの上限に達して音が鳴らなくなる）
    setTimeout(() => {
      audioContext.close().catch(() => {})
    }, 1200)
  } catch (error) {
    console.error("❌ Failed to play alert sound:", error)
  }
}

// 作業ログの保存に置く上限。保存が決着しない（スリープ明けの半開きの接続等）と再入ガードが外れず、
// 以後のキャプチャが全部捨てられたまま見張りにも引っかからない（フレーム自体は取れているため）
const SAVE_TIMEOUT_MS = 30_000
function withTimeout<T>(p: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => resolve(fallback), ms)
    p.then(
      (v) => {
        clearTimeout(timer)
        resolve(v)
      },
      (e) => {
        clearTimeout(timer)
        reject(e)
      },
    )
  })
}

// 共有開始エラーのコード→文言キー。hooks 側はブラウザ非依存のコードだけを返す
const START_ERROR_KEYS: Record<CaptureStartErrorCode, TranslationKey> = {
  insecure_context: 'wlp_startErr_insecureContext',
  unsupported: 'wlp_startErr_unsupported',
  not_allowed: 'wlp_startErr_notAllowed',
  not_found: 'wlp_startErr_notFound',
  not_supported: 'wlp_startErr_notSupported',
  security: 'wlp_startErr_security',
  invalid_state: 'wlp_startErr_invalidState',
  type_error: 'wlp_startErr_typeError',
  unknown: 'wlp_startErr_unknown',
}

export function WorkLogPanel({
  ref,
  currentTask,
  captureInterval,
  workLogs,
  categories,
  addWorkLog,
  clearWorkLogs,
  onTrackingChange,
  onOpenReports,
  nudgePreferences = DEFAULT_NUDGE_PREFERENCES,
  analysisRules = [],
  onAnalysisRulesChange,
  editWorkLog,
}: WorkLogPanelProps) {
  const { t, language } = useTranslation()
  const fileInputRef = useRef<HTMLInputElement>(null)
  // 端末内 AI（Chrome 組み込み）の利用可否。解析はすべてブラウザ内で行う
  const localAi = useLocalAi(language)
  const isLocalAiReady = localAi.isReady
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [lastAnalysisError, setLastAnalysisError] = useState<string | null>(null)
  const prevImageDataRef = useRef<ImageData | null>(null)
  // 作業ログ表示用に作った object URL。revoke しないと元の Blob（PNGで数MB）が
  // ページ寿命の間ずっと保持され、30秒間隔の長時間運用でメモリが際限なく増える。
  // 直近 MAX_LIVE_SCREENSHOTS 件だけ生かし、古いものから解放する
  const objectUrlsRef = useRef<string[]>([])
  const MAX_LIVE_SCREENSHOTS = 30
  const registerObjectUrl = useCallback((url: string) => {
    objectUrlsRef.current.push(url)
    while (objectUrlsRef.current.length > MAX_LIVE_SCREENSHOTS) {
      const old = objectUrlsRef.current.shift()
      if (old) URL.revokeObjectURL(old)
    }
  }, [])
  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u))
      objectUrlsRef.current = []
    }
  }, [])
  // 解析の再入ガード（解析がキャプチャ間隔より長引いたとき、intervalの
  // 次ティックから並行実行されて重複ログ・基準画像のレースが起きるのを防ぐ。
  // isAnalyzing state はUI表示用で、非同期更新のためガードには使えない）
  const analyzingRef = useRef(false)
  // 旧クラウド版の 429 クールダウンの名残。端末内 AI に利用制限は無いため常に 0 だが、
  // リマインド判定（lib/nudge-logic.ts）の入力に残っているので値だけ保持する
  const cooldownUntilRef = useRef(0)
  // 差分スキップの可視化と強制解析（静的画面で解析が無音停止して見える問題への対応）
  const consecutiveSkipsRef = useRef(0)
  const [skipStreak, setSkipStreak] = useState(0)

  // ---- 休憩・無操作リマインド ----
  // 判定ロジックは lib/nudge-logic.ts（純関数・単体テスト済み）。ここでは状態の保持と
  // 20秒ごとの評価・UI反映だけを行う。設定は ref 経由で最新を参照する
  const nudgePrefsRef = useRef(nudgePreferences)
  const nudgeStateRef = useRef<NudgeState>(initialNudgeState(Date.now(), nudgePreferences))
  useEffect(() => {
    const prev = nudgePrefsRef.current
    nudgePrefsRef.current = nudgePreferences
    // 休憩の間隔を解析中に変えたら、次の提案時刻にも反映する（開始時の値で固定され、停止・再開まで効かなかった）。
    // 既に新しい間隔より長く働いていれば、次の評価で提案する
    const delta = (nudgePreferences.breakMinutes - prev.breakMinutes) * 60_000
    if (delta !== 0) {
      const st = nudgeStateRef.current
      st.breakThresholdMs = Math.max(st.workedMs, st.breakThresholdMs + delta)
    }
  }, [nudgePreferences])
  const isSourcePausedRef = useRef(false)
  const [breakBanner, setBreakBanner] = useState<{ minutes: number } | null>(null)
  const [idleBanner, setIdleBanner] = useState<{ minutes: number } | null>(null)

  // 画面が実際に変化した（差分≥2%）: 無操作エピソードを解除する
  const markScreenChanged = useCallback(() => {
    nudgeStateRef.current.lastScreenChangeAt = Date.now()
    nudgeStateRef.current.idleFired = false
    setIdleBanner(null)
  }, [])

  // ---- 誤判定フィードバック（「これは仕事です」） ----
  // 解析リクエストへは ref 経由で最新ルールを渡す
  const analysisRulesRef = useRef(analysisRules)
  useEffect(() => {
    analysisRulesRef.current = analysisRules
  }, [analysisRules])
  const [feedbackDialog, setFeedbackDialog] = useState<{ log: any; text: string } | null>(null)
  const [feedbackError, setFeedbackError] = useState<string | null>(null)
  const [feedbackSaving, setFeedbackSaving] = useState(false)
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null)

  const handleMarkAsWork = useCallback(
    (log: any) => {
      // アプリ名（先頭）か活動名から、条件付きの文章ルールを提案する。
      // アプリ名の単純な許可リストではなく「◯◯を△△の作業中に使うのは仕事」
      // という形にする（同じアプリでも文脈で判定が変わるため）
      const app = (Array.isArray(log.applications) && log.applications[0]) || log.activity || ""
      const task = log.distraction_check?.planned_task || currentTask || ""
      const text = task
        ? t('fb_ruleTemplateWithTask', { app, task })
        : t('fb_ruleTemplate', { app })
      setFeedbackError(null)
      setFeedbackDialog({ log, text })
    },
    [currentTask, t],
  )

  const handleSaveFeedback = useCallback(async () => {
    if (!feedbackDialog || !onAnalysisRulesChange) return
    const text = feedbackDialog.text.trim()
    if (!text) {
      setFeedbackError(t('fb_empty'))
      return
    }
    if (text.length > MAX_ANALYSIS_RULE_LENGTH) {
      setFeedbackError(t('fb_tooLong'))
      return
    }
    const rules = analysisRulesRef.current ?? []
    if (rules.some((r) => r.text.trim() === text)) {
      setFeedbackError(t('fb_duplicate'))
      return
    }
    if (rules.length >= MAX_ANALYSIS_RULES) {
      setFeedbackError(t('fb_limitReached'))
      return
    }

    setFeedbackSaving(true)
    setFeedbackError(null)
    try {
      const newRule: AnalysisRule = {
        id:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        text,
        enabled: true,
        created_at: new Date().toISOString(),
      }
      await onAnalysisRulesChange([...rules, newRule])

      // 本人の申告が正なので、当該ログ自体も「生産的」へ再分類する。
      // distraction_check はDBに保存されない（insert時に除去）ため、
      // DB更新は category のみ・表示はローカルマージで直す
      let reclassified = false
      if (editWorkLog) {
        try {
          await editWorkLog(feedbackDialog.log.id, {
            category: "productive",
            distraction_check: feedbackDialog.log.distraction_check
              ? { ...feedbackDialog.log.distraction_check, is_distracted: false }
              : undefined,
          })
          reclassified = true
        } catch (e) {
          console.warn("Failed to reclassify the log:", e)
        }
      }

      setFeedbackDialog(null)
      setFeedbackMessage(reclassified ? t('fb_saved') : t('fb_savedRuleOnly'))
      setTimeout(() => setFeedbackMessage(null), 8000)
    } catch (e) {
      console.error("Failed to save analysis rule:", e)
      setFeedbackError(t('fb_saveFailed'))
    } finally {
      setFeedbackSaving(false)
    }
  }, [feedbackDialog, onAnalysisRulesChange, editWorkLog, t])

  // 端末内 AI に渡す前に縮小する（推論時間と入力枠の節約。画像は端末外へ出ない）
  const resizeImage = useCallback(async (blob: Blob, maxWidth: number): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new Image()
      const url = URL.createObjectURL(blob)
      img.onload = () => {
        try {
          const scale = Math.min(1, maxWidth / img.width)
          const canvas = document.createElement("canvas")
          canvas.width = Math.floor(img.width * scale)
          canvas.height = Math.floor(img.height * scale)
          const ctx = canvas.getContext("2d")
          if (!ctx) { URL.revokeObjectURL(url); reject(new Error("Canvas context unavailable")); return }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
          URL.revokeObjectURL(url)
          canvas.toBlob(
            (out) => (out ? resolve(out) : reject(new Error("Failed to encode resized image"))),
            "image/jpeg",
            0.7,
          )
        } catch (e) {
          URL.revokeObjectURL(url)
          reject(e)
        }
      }
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Failed to load captured image for encoding")) }
      img.src = url
    })
  }, [])

  const getImageData = useCallback(async (blob: Blob): Promise<ImageData> => {
    return new Promise((resolve, reject) => {
      const img = new Image()
      const url = URL.createObjectURL(blob)
      img.onload = () => {
        // onload内で例外が投げられるとPromiseが未解決のまま固まるため必ずtry/catchで決着させる
        try {
          const canvas = document.createElement("canvas")
          canvas.width = 64
          canvas.height = 36
          const ctx = canvas.getContext("2d")
          if (!ctx) throw new Error("Canvas context unavailable")
          ctx.drawImage(img, 0, 0, 64, 36)
          resolve(ctx.getImageData(0, 0, 64, 36))
        } catch (e) {
          reject(e)
        } finally {
          URL.revokeObjectURL(url)
        }
      }
      // 読み込み失敗時にPromiseが未解決のまま解析が固まるのを防ぐ
      img.onerror = () => {
        URL.revokeObjectURL(url)
        reject(new Error("Failed to load captured image"))
      }
      img.src = url
    })
  }, [])

  const calculateDiff = useCallback((a: ImageData, b: ImageData): number => {
    let diff = 0
    for (let i = 0; i < a.data.length; i += 4) {
      diff += Math.abs(a.data[i] - b.data[i])
      diff += Math.abs(a.data[i + 1] - b.data[i + 1])
      diff += Math.abs(a.data[i + 2] - b.data[i + 2])
    }
    return diff / ((a.data.length / 4) * 3 * 255)
  }, [])

  const logCountRef = useRef<number | null>(null)
  const hasAutoGeneratedRef = useRef(new Set<string>())

  useEffect(() => {
    const regularLogs = workLogs.filter((log) => !log.report_type)
    const newLogCount = regularLogs.length
    const prevCount = logCountRef.current
    logCountRef.current = newLogCount

    // 初回観測（ページ読み込み時の一括ロード）や複数件の一括反映では生成しない。
    // 新規ログが1件ずつ追加され、3の倍数に達したときだけレポートを生成する
    // （以前はリロードのたびに既存ログ数だけで発火し、レポートが重複生成されていた）
    if (prevCount === null || newLogCount !== prevCount + 1) return

    if (newLogCount % 3 === 0) {
      const reportKey = `report-${newLogCount}`

      if (!hasAutoGeneratedRef.current.has(reportKey)) {
        console.log("📊 Auto-generating report after 3 new logs...")
        hasAutoGeneratedRef.current.add(reportKey)
        handleAutoGenerateReport(regularLogs, reportKey)
      }
    }
  }, [workLogs.length]) // 依存配列を workLogs.length のみにして安定化

  // 連続スキップがこの回数に達したら、画面が変わっていなくても強制的に解析する
  // （完全に静的な画面では基準画像が更新されず、永久にスキップされ続けるため）
  const FORCE_ANALYZE_AFTER_SKIPS = 10

  const analyzeScreenshot = useCallback(
    async (blob: Blob, opts?: { force?: boolean; screenCount?: number }) => {
      if (!isLocalAiReady) {
        console.error("❌ On-device AI is not ready")
        return
      }

      // 再入ガード: 前回の解析が終わるまで次のキャプチャは捨てる
      if (analyzingRef.current) {
        console.log("[v0] Analysis already in progress, skipping this capture")
        return
      }
      analyzingRef.current = true
      setIsAnalyzing(true)
      // 作業ログの時刻には、判定が終わった時刻ではなく画面を撮った時刻を使う。
      // 端末内 AI の判定は 1 回 15〜35 秒かかるため、判定後に時刻を取ると全ログがその分遅れ、
      // 解析停止の直前に撮った画面がセッション終了後の時刻で記録される（2026-10-05 実画面テスト）
      const capturedAt = new Date().toISOString()

      try {
        // 前回と画面が変わっていなければ推論をスキップ（閾値2%）。
        // 手動アップロード時（opts.force）は差分チェックをバイパスする
        const currentImageData = await getImageData(blob)
        if (!opts?.force) nudgeStateRef.current.lastDiffEvaluatedAt = Date.now()
        // 初回キャプチャは「画面が動いている」起点として扱う
        if (!opts?.force && !prevImageDataRef.current) {
          markScreenChanged()
        }
        if (!opts?.force && prevImageDataRef.current) {
          const diff = calculateDiff(prevImageDataRef.current, currentImageData)
          if (diff >= 0.02) {
            // 実際に画面が変化した時だけ無操作タイマーをリセットする
            // （強制解析は変化ではないので更新しない）
            markScreenChanged()
          }
          if (diff < 0.02 && consecutiveSkipsRef.current < FORCE_ANALYZE_AFTER_SKIPS - 1) {
            consecutiveSkipsRef.current += 1
            setSkipStreak(consecutiveSkipsRef.current)
            console.log(`[v0] Screen unchanged (diff=${(diff * 100).toFixed(1)}%), skipping API call (streak=${consecutiveSkipsRef.current})`)
            return
          }
          if (diff < 0.02) {
            console.log(`[v0] Screen unchanged but forcing analysis after ${consecutiveSkipsRef.current + 1} consecutive skips`)
          } else {
            console.log(`[v0] Screen changed (diff=${(diff * 100).toFixed(1)}%), calling API`)
          }
        }
        consecutiveSkipsRef.current = 0
        setSkipStreak(0)

        // 画像をリサイズする。
        // 2画面の横並び合成を1画面と同じ768pxまで縮めると各画面が約380pxになり
        // 文字が読めず解析精度が崩れるため、合成時のみ上限を倍にする
        const isComposite = (opts?.screenCount ?? 1) > 1
        console.log("🖼️ Resizing screenshot for on-device analysis...")
        const resized = await resizeImage(blob, isComposite ? 1536 : 768)

        const categoryNames = categories.map((c) => c.name)
        // ユーザー定義の判定ルール（有効なものだけ。0件ならプロンプト不変）
        const enabledRules = (analysisRulesRef.current ?? [])
          .filter((r) => r?.enabled && typeof r.text === "string" && r.text.trim().length > 0)
          .map((r) => r.text.trim())
          .slice(0, MAX_ANALYSIS_RULES)
        const prompt = buildAnalysisPrompt({
          // 空のときは空のまま渡す（プロンプト側で「未設定」と書き、判定を緩めるルールを効かせる）
          currentTask,
          categories: categoryNames,
          userRules: enabledRules,
          multiScreen: isComposite,
          lang: language,
        })

        console.log("[v0] Running on-device analysis (nothing leaves this browser)")
        let parsed: any
        try {
          // 使えない応答（雛形の書き写し等）は runAnalysisLocal の中で 1 回だけやり直す
          ;({ parsed } = await runAnalysisLocal({
            lang: language,
            image: resized,
            prompt,
            // JSON Schema は付けない（Gemini Nano では複雑なスキーマ指定がまれに失敗し、
            // 付けない方が速い。出力は runAnalysisLocal（使えない応答はやり直し）→ normalizeAnalysis で検証する）
            // ハング時に isAnalyzing が固着しないようタイムアウトを設ける（実行開始から数える）
            timeoutMs: 90 * 1000,
          }))
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e)
          console.warn("⚠️ On-device analysis failed:", msg)
          setLastAnalysisError(t('wlp_errLocalAi', { msg }))
          return
        }

        if (!parsed) {
          // 応答が判定として使えなかった（この回は保存しない。既定値の偽の記録を残さない）→ 次回に任せる
          console.warn("⚠️ AI response could not be parsed; skipping this capture")
          setLastAnalysisError(t('wlp_errParseFailed'))
          return
        }
        const firstStage = normalizeAnalysis(parsed, {
          currentTask,
          categories: categoryNames,
          fallbackDetails: currentTask ? t('wlp_workingOnTask', { task: currentTask }) : t('wlp_noDetails'),
          fallbackActivity: t('wlp_unknownActivity'),
          reasonLowAlignment: t('wlp_reasonLowAlignment'),
          reasonUnknown: t('wlp_reasonUnknown'),
          reasonLeisureSite: t('wlp_reasonLeisureSite'),
          hasUserRules: enabledRules.length > 0,
          detailsMaxLength: language === "en" ? 80 : 40,
        })
        // 2 段目: 「脱線ではない」と出た回だけ、予定作業と同じ業務かを文字だけで確かめる
        const result = await verifyTaskMatchLocal(firstStage, {
          currentTask,
          userRules: enabledRules,
          lang: language,
          reasonOffTask: t('wlp_reasonOffTask'),
        })
        console.log("[v0] Analysis result:", result)

        setLastAnalysisError(null)
        const imageUrl = URL.createObjectURL(blob)
        registerObjectUrl(imageUrl)

        // 撮影時刻・判定に使った予定作業・脱線の重さを付けて保存する形にする（純関数。lib/log-entry.ts）
        const logEntry = buildLogEntry(result, {
          capturedAt,
          plannedTask: currentTask,
          screenshotUrl: imageUrl,
          defaults: {
            unknownActivity: t('wlp_unknownActivity'),
            noDetails: t('wlp_noDetails'),
            otherCategory: t('wlp_other'),
          },
        })

        console.log("[v0] Adding work log entry:", logEntry)

        const saved = await withTimeout(addWorkLog(logEntry), SAVE_TIMEOUT_MS, null)
        if (saved) {
          // ログ保存まで成功してから比較ベースを更新する
          // （保存失敗時は次回同じ画面でもスキップされず、記録の欠落を防げる。
          //   addWorkLog はネットワーク系エラーで throw せず null を返すため、
          //   戻り値で判定しないとこのガードが機能しない）
          prevImageDataRef.current = currentImageData
        } else {
          console.warn("⚠️ Work log save returned null; keeping previous diff baseline for retry")
          setLastAnalysisError(t('wlp_errSaveFailed'))
        }

        // 脱線検知時に自動アラート音 + ブラウザ通知
        if (result.distraction_check?.is_distracted) {
          console.log("🚨 Distraction detected! Playing alert sound...")
          playAlertSound()
          showDistractionNotification({
            title: t('notif_distractionTitle'),
            body: currentTask
              ? t('notif_distractionBody', { task: currentTask })
              : t('notif_distractionBodyNoTask'),
          })
        }

        console.log("✅ Work log added successfully")
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : t('wlp_unknown')
        const isAbort =
          error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError")
        // ネットワーク一時エラー・タイムアウトはインライン表示のみで次回に任せる
        if (isAbort || errorMessage.includes("Failed to fetch") || errorMessage.includes("fetch")) {
          console.warn("⚠️ Network error (work log save):", errorMessage)
          setLastAnalysisError(t('wlp_errNetwork'))
        } else {
          console.error("❌ Analysis error:", error)
          // 想定外エラーもモーダルで止めず、解析継続中であることを添えて表示する
          setLastAnalysisError(t('wlp_errUnexpected', { msg: errorMessage }))
        }
      } finally {
        analyzingRef.current = false
        setIsAnalyzing(false)
      }
    },
    [isLocalAiReady, currentTask, addWorkLog, resizeImage, categories, t, language, registerObjectUrl],
  ) // 必要最小限の依存関係のみ

  const handleAutoGenerateReport = useCallback(
    async (regularLogs: WorkLogEntry[], reportKey?: string) => {
      if (regularLogs.length < 3) {
        return
      }

      try {
        console.log("📊 Auto-generating summary report on device...")

        // workLogsは新しい順なので先頭3件が最新。生成は端末内 AI（失敗時は機械的なレポート）
        const reportData = await generateSummaryReportLocal(
          regularLogs.slice(0, 3).map((log) => ({
            timestamp: log.timestamp instanceof Date ? log.timestamp.toISOString() : String(log.timestamp),
            activity: log.activity,
            category: log.category,
            details: log.details,
            focus_score: log.focus_score,
            distraction_check: log.distraction_check
              ? { is_distracted: log.distraction_check.is_distracted, reason: log.distraction_check.reason }
              : undefined,
          })),
          language,
          Intl.DateTimeFormat().resolvedOptions().timeZone,
        )
        console.log("✅ Report generated:", reportData)

        const sourceLogs = regularLogs.slice(0, 3)
        const sourceScreenshots = sourceLogs
          .map(log => log.screenshot_url)
          .filter((url): url is string => typeof url === "string" && url.length > 0)

        // もとになった作業ログの時刻レンジと件数（レポートカードの「対象」表示に使う）
        const sourceTimes = sourceLogs.map((log) => new Date(log.timestamp).getTime())
        const sourceRange = {
          from: new Date(Math.min(...sourceTimes)).toISOString(),
          to: new Date(Math.max(...sourceTimes)).toISOString(),
          count: sourceLogs.length,
        }

        // addWorkLog はネットワーク系エラーで throw せず null を返すため、
        // 戻り値を確認しないとレポートが無言で消えたまま節目キーも解放されない
        const savedReport = await addWorkLog({
          timestamp: new Date().toISOString(),
          activity: t('wlp_autoReport'),
          category: "neutral",
          details: reportData.summary,
          report_type: "summary",
          report_data: { ...reportData, source_screenshots: sourceScreenshots, source_range: sourceRange },
        })
        if (!savedReport) {
          throw new Error("Report save returned null (network error)")
        }

        console.log("✅ Auto-generated report added to logs")
      } catch (error) {
        console.error("❌ Auto report generation error:", error)
        // 一過性エラーでこの節目のレポートが永久に失われないよう、キーを解放して
        // 次のログ追加時に再試行できるようにする
        if (reportKey) hasAutoGeneratedRef.current.delete(reportKey)
      }
    },
    [addWorkLog, language, t],
  ) // 必要最小限の依存関係のみ

  const handleCapture = useCallback(
    (blob: Blob, info?: { screenCount: number }) => {
      console.log("📸 Screenshot captured, starting analysis...")
      analyzeScreenshot(blob, { screenCount: info?.screenCount })
    },
    [analyzeScreenshot],
  )

  const handleError = useCallback((error: Error) => {
    console.error("❌ Screen capture error:", error)
    // 開始・追加時の失敗は useScreenCapture が startError として返し、下のバナーで
    // 案内する（onError には流れてこない）。念のためユーザー操作起点の名前は
    // ここでも弾く。「次回キャプチャで再試行します」と出すと虚偽になるため
    if (error.name === "AbortError" || error.name === "NotAllowedError") return
    // キャプチャ失敗は次回インターバルで再試行される。ストリーム自体が死んだ場合は
    // useScreenCapture 側が stopCapture するのでステータス表示が「停止中」に変わる。
    setLastAnalysisError(t('wlp_errCapture', { msg: error.message }))
  }, [t])

  const handleScreenshotUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (event.target.files && event.target.files.length > 0) {
        const file = event.target.files[0]
        const reader = new FileReader()

        reader.onload = (e) => {
          if (e.target && e.target.result) {
            const blob = new Blob([e.target.result], { type: file.type })
            // 手動アップロードは画面差分と無関係な画像なので差分スキップをバイパスする
            analyzeScreenshot(blob, { force: true })
          }
        }

        reader.readAsArrayBuffer(file)
        // 同じファイルを続けて選択してもonChangeが発火するようリセット
        event.target.value = ""
      }
    },
    [analyzeScreenshot],
  )

  // 共有していた画面が消えたとき（外部ディスプレイを外した・クラムシェル・
  // ブラウザの「共有を停止」など）。ブラウザの仕様上ここから自動で共有を
  // 取り直すことはできない（getDisplayMedia の再実行にはユーザー操作が要る）ため、
  // 音と通知で気付けるようにして、ワンクリックで再開できる導線を出す
  // 2 画面が同時に切れたときなど、短い間に続けて呼ばれても警告音は 1 回にする（通知側にも同様の間引きがある）
  const lastInterruptToneAtRef = useRef(0)
  const handleInterrupted = useCallback(() => {
    const now = Date.now()
    if (now - lastInterruptToneAtRef.current > 5_000) {
      lastInterruptToneAtRef.current = now
      playAlertTone()
    }
    showCaptureInterruptedNotification(t('wlp_interruptedNotifTitle'), t('wlp_interruptedNotifBody'))
  }, [t])

  // 共有は切れていないが、しばらくフレームを取れていない（スリープ明けに映像が戻らない等）。
  // 画面ロック中にも起こり得るので、警告音は鳴らさず通知と表示だけにする
  const handleStalled = useCallback(() => {
    showCaptureInterruptedNotification(t('wlp_stalledNotifTitle'), t('wlp_stalledNotifBody'), "stalled")
    setLastAnalysisError(t('wlp_errStalled'))
  }, [t])

  const {
    isTracking,
    isCapturing,
    isInterrupted,
    isSourcePaused,
    lastCaptureTime,
    screens,
    startError,
    startAutoCapture,
    addScreen,
    removeScreen,
    stopCapture,
    dismissInterruption,
    dismissScreen,
    dismissStartError,
  } = useScreenCapture({
    interval: captureInterval * 1000,
    quality: 0.8,
    onCapture: handleCapture,
    onError: handleError,
    onInterrupted: handleInterrupted,
    onStalled: handleStalled,
  })
  useEffect(() => {
    isSourcePausedRef.current = isSourcePaused
  }, [isSourcePaused])

  // 親から画面共有を止められるようにする（ログアウトの前に止めて、中断の警告音・通知を出さない）
  useImperativeHandle(ref, () => ({ stopCapture }), [stopCapture])

  // 実際のトラッキング状態の変化だけを親に通知する。
  // ボタン操作時に手動で通知していたため、
  //  ・共有ダイアログをキャンセルしても「開始」扱いになる
  //  ・ブラウザの「共有を停止」で止めたときに「停止」が通知されない
  // という取りこぼしがあった。
  const prevTrackingRef = useRef(false)
  const onTrackingChangeRef = useRef(onTrackingChange)
  useEffect(() => {
    onTrackingChangeRef.current = onTrackingChange
  }, [onTrackingChange])
  useEffect(() => {
    return () => {
      // ログインが切れて画面ごと消えた等、解析中のままアンマウントされたら親に「停止」を伝える
      // （伝えないとヘッダーの「解析中」が残り、画面共有セッションの終了も記録されない）
      if (prevTrackingRef.current) onTrackingChangeRef.current?.(false, null)
    }
  }, [])
  useEffect(() => {
    if (prevTrackingRef.current === isTracking) return
    prevTrackingRef.current = isTracking
    onTrackingChange?.(isTracking, isTracking ? new Date() : null)

    // リマインドの状態をトラッキング境界でリセットする
    nudgeStateRef.current = initialNudgeState(Date.now(), nudgePrefsRef.current)
    if (!isTracking) {
      setBreakBanner(null)
      setIdleBanner(null)
    }
  }, [isTracking, onTrackingChange])

  // 休憩・無操作の定期チェック。解析ループ（interval + analyzeScreenshot）とは
  // 独立したタイマーで、既存の再入防止・クールダウン・差分スキップには一切触れない
  useEffect(() => {
    if (!isTracking) return
    const timer = setInterval(() => {
      const now = Date.now()
      const prefs = nudgePrefsRef.current
      const result = evaluateNudgeTick(nudgeStateRef.current, {
        now,
        prefs,
        captureIntervalSec: captureInterval,
        inCooldown: now < cooldownUntilRef.current,
        sourcePaused: isSourcePausedRef.current,
      })
      nudgeStateRef.current = result.state
      if (result.clearBreakBanner) setBreakBanner(null)
      if (result.fireBreak) {
        setBreakBanner(result.fireBreak)
        showReminderNotification(
          "break",
          t('nd_breakNotifTitle'),
          t('nd_breakNotifBody', { n: result.fireBreak.minutes }),
        )
      }
      if (result.fireIdle) {
        setIdleBanner(result.fireIdle)
        showReminderNotification("idle", t('nd_idleNotifTitle'), t('nd_idleNotifBody', { n: result.fireIdle.minutes }))
      }
    }, 20_000)
    return () => clearInterval(timer)
  }, [isTracking, t, captureInterval])

  const handleBreakSnooze = useCallback(() => {
    nudgeStateRef.current = snoozeBreak(nudgeStateRef.current, Date.now())
    setBreakBanner(null)
  }, [])

  // 解析中にタブを閉じる・再読み込みする前に、ブラウザ標準の確認を出す
  // （ページが消えると共有も止まり、通知も出せないため。alert/confirm と違い解析ループは止めない）
  useEffect(() => {
    if (!isTracking) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ""
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [isTracking])

  // 中断していない＝現在解析対象の画面
  const activeScreens = screens.filter((sc) => !sc.interrupted)
  const lostScreens = screens.filter((sc) => sc.interrupted)

  const handleToggleTracking = async () => {
    if (isTracking) {
      console.log("⏹️ Stopping screen capture...")
      stopCapture()
    } else {
      console.log("▶️ Starting screen capture...")
      // 端末内 AI のセッションを、画面共有の選択ダイアログが出ている間に先に作っておく
      // （最初の判定だけ 40 秒以上かかるのを避ける）。「利用できます」になった時点ではなく
      // ここで呼ぶのは、解析を始めない利用者のためにセッションを抱え続けないため。
      // await しない: ダイアログの表示（ユーザー操作からの直接呼び出しが必要）を遅らせない
      void prewarmLocalAi(language)
      await startAutoCapture()
    }
  }

  // 中断からの再開。ブラウザの共有ピッカーはユーザー操作からしか開けないため、
  // このクリックを起点に取り直す（選び直す画面が1回だけ出る）
  const handleResumeTracking = async () => {
    console.log("🔁 Resuming screen capture after interruption...")
    void prewarmLocalAi(language)
    await startAutoCapture()
  }

  // 警告音の連鳴防止（通知側 lib/notification.ts の60秒クールダウンと同型）。
  // 30秒間隔化により、脱線継続中や保存リトライ中はキャプチャごとに
  // このパスへ到達するため、スロットルが無いと30秒ごとに鳴り続ける
  const lastAlertSoundAtRef = useRef(0)

  const playAlertSound = () => {
    const now = Date.now()
    if (now - lastAlertSoundAtRef.current < 60 * 1000) {
      console.log("[v0] Alert sound skipped (cooldown)")
      return
    }
    lastAlertSoundAtRef.current = now
    playAlertTone()
  }

  const onPlayAlert = () => {
    playAlertSound()
  }

  // confirm()/alert() はモーダルで JS スレッドを止め、解析ループのタイマーまで
  // 止めてしまう（表示中はキャプチャが発火しない）ため、AlertDialog とインライン通知に置き換えている
  const [clearDialogOpen, setClearDialogOpen] = useState(false)
  const performClearLogs = async () => {
    setClearDialogOpen(false)
    const result = await clearWorkLogs()
    logCountRef.current = 0
    hasAutoGeneratedRef.current.clear()
    // DBの削除が0件（RLSのDELETEポリシー未設定など）の場合は画面上は消えても
    // DBに残っていることを知らせる
    if (result && result.dbDeleteFailed) {
      setLastAnalysisError(t('rt_deleteNoPermission'))
    } else {
      setFeedbackMessage(t('wlp_clearAllDone'))
      setTimeout(() => setFeedbackMessage(null), 5000)
    }
  }
  const onClearLogs = () => setClearDialogOpen(true)

  const stats = useMemo(() => {
    const regularLogs = workLogs.filter((log) => !log.report_type)

    if (regularLogs.length === 0) {
      return {
        averageFocusScore: 0,
        productivePercentage: 0,
      }
    }

    // focus_score が数値の行だけで平均する（未設定の旧ログを0点扱いすると
    // 実態より低く出る。週次レポート側 lib/log-stats.ts と同じ定義）
    const focusScores = regularLogs
      .map((log) => log.focus_score)
      .filter((v): v is number => typeof v === "number" && Number.isFinite(v))
    const averageFocusScore =
      focusScores.length > 0 ? focusScores.reduce((sum, v) => sum + v, 0) / focusScores.length : 0

    const productiveLogs = regularLogs.filter((log) => log.category === "productive").length
    const productivePercentage = (productiveLogs / regularLogs.length) * 100

    return {
      averageFocusScore,
      productivePercentage,
    }
  }, [workLogs])

  const regularLogsCount = useMemo(() => workLogs.filter((log) => !log.report_type).length, [workLogs])
  const logsUntilNextReport = useMemo(() => (regularLogsCount > 0 ? 3 - (regularLogsCount % 3) : 3), [regularLogsCount])

  return (
    <div className="space-y-4">
      {/* 音声アラート設定 */}
      <AudioPermissionManager onPermissionGranted={() => console.log("Audio permission granted")} />

      {/* ブラウザ通知の許可（未許可のときだけ表示される） */}
      <NotificationPermissionManager />

      {/* 画面解析コントロール */}
      <Card className="shadow-lg border-0 bg-white/90 backdrop-blur-sm">
        <CardHeader className="pb-3 bg-gradient-to-r from-amber-50 to-pink-50 rounded-t-lg border-b border-gray-100">
          <CardTitle className="flex items-center gap-2 text-gray-800">
            <Camera className="h-5 w-5 text-amber-600" />
            {t('wlp_captureTitle')}
            {/* 状態は色だけでなくラベルでも示す（色覚特性・意味の不明瞭さの解消） */}
            <span
              className={cn(
                "flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium",
                isTracking ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600",
              )}
              title={isTracking ? t('wlp_statusTrackingHint') : t('wlp_statusStoppedHint')}
            >
              <span
                className={cn(
                  "w-2 h-2 rounded-full shadow-sm",
                  isTracking ? "bg-green-500 animate-pulse" : "bg-gray-400",
                )}
              />
              {isTracking ? t('wlp_statusTracking') : t('wlp_statusStopped')}
            </span>
            {activeScreens.length >= 2 && (
              <Badge variant="outline" className="ml-auto border-blue-200 text-blue-700 bg-blue-50">
                {t('wlp_screensBadge', { count: activeScreens.length })}
              </Badge>
            )}
            <Badge
              variant="outline"
              className={cn(
                "border-amber-200 text-amber-700 bg-amber-50",
                activeScreens.length >= 2 ? "" : "ml-auto",
              )}
            >
              <Zap className="h-3 w-3 mr-1" />
              {captureInterval < 60 ? t('wlp_intervalSeconds', { count: captureInterval }) : t('wlp_intervalMinutes', { count: captureInterval / 60 })}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 共有の開始・追加がユーザー操作の直後に失敗したとき。alert() はモーダルで
              JSスレッドを止め、走っている解析ループのタイマーまで止めるためインライン表示にする */}
          {startError && (
            <div className="p-3 bg-red-50 border border-red-300 rounded-lg flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
              <div className="text-sm text-red-900 flex-1">
                <div className="font-medium">
                  {startError.phase === "add" ? t('wlp_startErrAddTitle') : t('wlp_startErrTitle')}
                </div>
                <div className="text-xs mt-1 whitespace-pre-line">{t(START_ERROR_KEYS[startError.code])}</div>
                {startError.message && (
                  <div className="text-xs mt-1 font-mono break-all text-red-800">{startError.message}</div>
                )}
                <div className="flex gap-2 mt-2">
                  <Button size="sm" variant="ghost" onClick={dismissStartError} className="flex items-center gap-1.5">
                    <X className="h-3.5 w-3.5" />
                    {t('wlp_interruptedDismiss')}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* 画面共有が意図せず切れたときの復帰導線。
              ブラウザは終了したストリームを復帰できず、getDisplayMedia の再実行にも
              ユーザー操作が必要なため、押すだけで再開できるボタンを前面に出す */}
          {isInterrupted && (
            <div className="p-3 bg-amber-50 border border-amber-300 rounded-lg flex items-start gap-2">
              <MonitorX className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
              <div className="text-sm text-amber-900 flex-1">
                <div className="font-medium">{t('wlp_interruptedTitle')}</div>
                <div className="text-xs mt-1">{t('wlp_interruptedDesc')}</div>
                <div className="text-xs mt-1 text-amber-800">{t('wlp_interruptedHint')}</div>
                <div className="flex gap-2 mt-2">
                  <Button
                    size="sm"
                    onClick={handleResumeTracking}
                    disabled={!isLocalAiReady || isCapturing}
                    className="flex items-center gap-1.5"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {t('wlp_interruptedResume')}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={dismissInterruption} className="flex items-center gap-1.5">
                    <X className="h-3.5 w-3.5" />
                    {t('wlp_interruptedDismiss')}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* 2画面中の片方だけ共有が切れた場合。もう一方の解析は継続しているので、
              全体バナーではなく画面単位の再共有導線を出す */}
          {isTracking &&
            lostScreens.map((sc) => (
              <div key={sc.id} className="p-3 bg-amber-50 border border-amber-300 rounded-lg flex items-start gap-2">
                <MonitorX className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                <div className="text-sm text-amber-900 flex-1">
                  <div className="font-medium">{t('wlp_screenLostTitle', { n: sc.label })}</div>
                  <div className="text-xs mt-1">{t('wlp_screenLostDesc')}</div>
                  <div className="flex gap-2 mt-2">
                    <Button
                      size="sm"
                      onClick={() => addScreen()}
                      disabled={isCapturing}
                      className="flex items-center gap-1.5"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      {t('wlp_interruptedResume')}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => dismissScreen(sc.id)}
                      className="flex items-center gap-1.5"
                    >
                      <X className="h-3.5 w-3.5" />
                      {t('wlp_interruptedDismiss')}
                    </Button>
                  </div>
                </div>
              </div>
            ))}

          {/* 映像の供給だけが一時的に止まっている状態。トラックは生きているので
              復帰すれば自動で解析が続く（真っ黒な画像を解析して端末内 AI の
              処理とログを無駄に増やさないよう、この間はキャプチャを見送る） */}
          {isTracking && isSourcePaused && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
              <div className="font-medium">{t('wlp_sourcePausedTitle')}</div>
              <div className="text-xs mt-1">{t('wlp_sourcePausedDesc')}</div>
            </div>
          )}

          {/* 誤判定フィードバックの結果通知 */}
          {feedbackMessage && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
              {feedbackMessage}
            </div>
          )}

          {/* 休憩リマインド（設定でオフ可。スヌーズで15分後に再提案） */}
          {breakBanner && (
            <div className="p-3 bg-sky-50 border border-sky-200 rounded-lg flex items-start gap-2">
              <Coffee className="h-4 w-4 text-sky-600 mt-0.5 shrink-0" />
              <div className="text-sm text-sky-900 flex-1">
                <div className="font-medium">{t('nd_breakBannerTitle', { n: breakBanner.minutes })}</div>
                <div className="text-xs mt-1">{t('nd_breakBannerDesc')}</div>
                <div className="flex gap-2 mt-2">
                  <Button size="sm" variant="outline" onClick={handleBreakSnooze} className="h-7 text-xs">
                    {t('nd_breakSnooze')}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setBreakBanner(null)}
                    className="h-7 text-xs flex items-center gap-1"
                  >
                    <X className="h-3.5 w-3.5" />
                    {t('wlp_interruptedDismiss')}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* 無操作リマインド（画面が変化するまで再発火しない） */}
          {idleBanner && (
            <div className="p-3 bg-violet-50 border border-violet-200 rounded-lg flex items-start gap-2">
              <Smartphone className="h-4 w-4 text-violet-600 mt-0.5 shrink-0" />
              <div className="text-sm text-violet-900 flex-1">
                <div className="font-medium">{t('nd_idleBannerTitle', { n: idleBanner.minutes })}</div>
                <div className="text-xs mt-1">{t('nd_idleBannerDesc')}</div>
                <div className="flex gap-2 mt-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIdleBanner(null)}
                    className="h-7 text-xs flex items-center gap-1"
                  >
                    <X className="h-3.5 w-3.5" />
                    {t('wlp_interruptedDismiss')}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {lastAnalysisError && (
            <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-orange-600 mt-0.5 shrink-0" />
              <div className="text-sm text-orange-800">{lastAnalysisError}</div>
            </div>
          )}

          {/* 差分スキップの可視化: 解析が止まって見える不安への対応 */}
          {isTracking && skipStreak > 0 && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
              {t('wlp_skipStreak', { count: skipStreak, max: FORCE_ANALYZE_AFTER_SKIPS })}
            </div>
          )}

          {/* 端末内 AI の状態。使えない理由の詳細と要件は 設定 > 端末内 AI に置く */}
          {!isLocalAiReady && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
              <div className="text-sm text-yellow-800">
                {t('wlp_localAiMissing')}
                <div className="text-xs mt-1">
                  {localAi.availability === "downloading"
                    ? t('wlp_localAiDownloading', { pct: Math.round((localAi.downloadProgress ?? 0) * 100) })
                    : localAi.availability === "downloadable"
                      ? t('wlp_localAiDownloadable')
                      : t('wlp_localAiMissingDesc')}
                </div>
              </div>
            </div>
          )}

          {isLocalAiReady && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2">
              <div className="text-sm text-green-800">
                {t('wlp_localAiReady')}
                <div className="text-xs mt-1">
                  {t('wlp_localAiReadyDesc')}
                  <br />{t('wlp_logsUntilReport', { count: logsUntilNextReport })}
                </div>
              </div>
            </div>
          )}

          {isTracking && lastCaptureTime && (
            <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="text-sm text-orange-800">
                {t('wlp_autoCapturing')}
                <div className="text-xs mt-1">
                  {t('wlp_lastCapture')} {lastCaptureTime.toLocaleTimeString()}
                  <br />
                  {captureInterval < 60 ? t('wlp_nextCaptureSeconds', { count: captureInterval }) : t('wlp_nextCaptureMinutes', { count: captureInterval / 60 })}
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 flex-wrap">
            <Button
              onClick={handleToggleTracking}
              variant={isTracking ? "destructive" : "default"}
              // 解析中に端末内 AI が「使えない」に変わっても（再確認・言語切替・モデルの退避）停止は押せるようにする
              disabled={isCapturing || (!isTracking && !isLocalAiReady)}
              className={cn(
                "flex items-center gap-2 shadow-md transition-all duration-200",
                isTracking
                  ? "bg-red-500 hover:bg-red-600 shadow-red-200"
                  : "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-orange-200",
              )}
            >
              {isCapturing ? (
                <>
                  <Camera className="h-4 w-4 animate-pulse" />
                  {t('wlp_capturing')}
                </>
              ) : isTracking ? (
                <>
                  <Pause className="h-4 w-4" />
                  {t('wlp_stopAnalysis')}
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  {t('wlp_startAnalysis')}
                </>
              )}
            </Button>

            {/* 複数ディスプレイ: 追加は必ずクリックから直接 getDisplayMedia を呼ぶ */}
            {isTracking && activeScreens.length < 2 && (
              <Button
                variant="outline"
                onClick={() => addScreen()}
                disabled={isCapturing}
                className="flex items-center gap-2"
                title={t('wlp_addScreenHint')}
              >
                <MonitorUp className="h-4 w-4" />
                {t('wlp_addScreen')}
              </Button>
            )}
            {isTracking && activeScreens.length >= 2 && (
              <Button
                variant="outline"
                onClick={() => removeScreen(activeScreens[activeScreens.length - 1].id)}
                className="flex items-center gap-2"
              >
                <MonitorX className="h-4 w-4" />
                {t('wlp_removeScreen', { n: activeScreens[activeScreens.length - 1].label })}
              </Button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleScreenshotUpload}
              className="hidden"
            />
          </div>

          {/* 主導線は「解析開始」。手動アップロードは補助機能として下げて置く */}
          <div className="text-xs text-gray-500">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isAnalyzing || !isLocalAiReady}
              className="h-7 px-2 text-xs text-gray-600 hover:bg-gray-100"
            >
              <Upload className="h-3.5 w-3.5 mr-1.5" />
              {isAnalyzing ? t('wlp_analyzing') : t('wlp_screenshot')}
            </Button>
            <span className="ml-1">{t('wlp_screenshotHint')}</span>
          </div>

          <div className="text-sm text-gray-600">
            <strong className="font-medium text-gray-700">{t('wlp_featureTitle')}</strong>{' '}
            {t('wlp_featureDesc')}
          </div>

          {currentTask ? (
            <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="text-sm text-orange-800">
                {t('wlp_currentTask')}
                <div>{currentTask}</div>
                <div className="text-xs mt-1 opacity-75">{t('wlp_taskCompareDesc')}</div>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
              <div className="text-sm text-gray-600">
                <span className="font-medium">{t('wlp_noTaskSet')}</span>
                <div className="text-xs mt-1">
                  {t('wlp_noTaskSetDesc')}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI分析サマリー */}
      <AIAnalysisStatus
        totalLogs={regularLogsCount}
        averageFocusScore={stats.averageFocusScore}
        productivePercentage={stats.productivePercentage}
        isAnalyzing={isAnalyzing}
      />

      {/* 誤判定フィードバック: ルール提案文の編集ダイアログ */}
      <Dialog open={feedbackDialog !== null} onOpenChange={(open) => { if (!open) setFeedbackDialog(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('fb_dialogTitle')}</DialogTitle>
            <DialogDescription>{t('fb_dialogDesc')}</DialogDescription>
          </DialogHeader>
          <Textarea
            value={feedbackDialog?.text ?? ""}
            onChange={(e) => {
              setFeedbackError(null)
              setFeedbackDialog((prev) => (prev ? { ...prev, text: e.target.value } : prev))
            }}
            rows={3}
            className="text-sm"
          />
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span className={(feedbackDialog?.text.trim().length ?? 0) > MAX_ANALYSIS_RULE_LENGTH ? "text-red-600" : ""}>
              {t('fb_charCount', { n: feedbackDialog?.text.trim().length ?? 0, max: MAX_ANALYSIS_RULE_LENGTH })}
            </span>
            <span>{t('ar_count', { n: analysisRules.length, max: MAX_ANALYSIS_RULES })}</span>
          </div>
          {feedbackError && <div className="text-sm text-red-600">{feedbackError}</div>}
          <DialogFooter>
            <Button variant="outline" onClick={() => setFeedbackDialog(null)} disabled={feedbackSaving}>
              {t('common_cancel')}
            </Button>
            <Button onClick={handleSaveFeedback} disabled={feedbackSaving}>
              {feedbackSaving ? t('common_loading') : t('fb_save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 作業ログの全クリア確認 */}
      <AlertDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('wlp_clearAllConfirm')}</AlertDialogTitle>
            <AlertDialogDescription>{t('wlp_clearAllDesc')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common_cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={performClearLogs} className="bg-red-600 hover:bg-red-700">
              {t('wlp_clearAll')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 作業ログ一覧 */}
      <Card className="flex-1 shadow-lg border-0 bg-white/90 backdrop-blur-sm">
        <CardHeader className="pb-3 bg-gradient-to-r from-gray-50 to-slate-50 rounded-t-lg border-b border-gray-100">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-gray-800">
              {t('wlp_workLogsTitle')}
              <Badge variant="secondary" className="bg-orange-100 text-orange-700 border-orange-200">
                {t('wlp_logCount', { count: regularLogsCount })}
              </Badge>
              {isAnalyzing && (
                <Badge variant="outline" className="animate-pulse border-orange-200 text-orange-700 bg-orange-50">
                  {t('wlp_analyzingBadge')}
                </Badge>
              )}
            </CardTitle>
            {workLogs.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={onClearLogs}
                className="flex items-center gap-2 text-red-600 hover:text-red-700 border-red-200 hover:bg-red-50 transition-all duration-200 bg-transparent"
              >
                <Trash2 className="h-4 w-4" />
                {t('wlp_clearAll')}
              </Button>
            )}
          </div>
          {/* 作業ログとレポートの違いの導線（「違いが分からない」への対応） */}
          <div className="text-xs text-gray-500 mt-1">
            {t('wlp_logsAreRaw')}
            {onOpenReports && (
              <button
                type="button"
                onClick={onOpenReports}
                className="ml-1 text-orange-600 hover:text-orange-700 underline underline-offset-2"
              >
                {t('wlp_openReports')}
              </button>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[600px] px-6">
            <div className="space-y-4 pb-4">
              {workLogs
                .filter((log) => !log.report_type)
                .map((log) => (
                  <WorkLogItem
                    key={log.id}
                    log={log}
                    onPlayAlert={onPlayAlert}
                    onMarkAsWork={onAnalysisRulesChange ? handleMarkAsWork : undefined}
                  />
                ))}
              {regularLogsCount === 0 && (
                <div className="text-center py-8 text-gray-500">
                  {t('wlp_noLogsYet')}
                  <br />
                  {t('wlp_noLogsYetHint', { start: t('wlp_startAnalysis'), screenshot: t('wlp_screenshot') })}
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
