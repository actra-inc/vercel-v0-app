// 作業ログ 1 件の組み立て（純関数）。components/work-log-panel.tsx の解析ループから呼ぶ。
// 撮影時刻（6b5dd60）と判定に使った予定作業（38b3e52）の取り違えが、単体テストの無いままここで 2 件続いたため切り出した。
// DB に保存されない項目（distraction_check・screenshot_url）も表示用にここで組み立てる（保存時の除去は lib/supabase.ts）

import type { AnalysisResult } from "./analysis-prompt"

export type DistractionSeverity = "high" | "medium" | "low"

export interface LogEntryDefaults {
  /** activity が空のとき */
  unknownActivity: string
  /** details が空のとき */
  noDetails: string
  /** work_category が空のとき */
  otherCategory: string
}

export interface BuildLogEntryInput {
  /** 画面を撮った時刻（ISO 8601）。判定が終わった時刻ではない */
  capturedAt: string
  /** 判定に使った予定作業（空文字も保つ。カードの「予定作業:」欄と「これは仕事です」のルール雛形に使う） */
  plannedTask: string
  /** 表示用の object URL（DB には保存されない） */
  screenshotUrl?: string
  defaults: LogEntryDefaults
}

export interface LogEntryDistractionCheck {
  is_distracted: boolean
  reason: string
  task_alignment: number
  planned_task: string
  severity: DistractionSeverity
  [key: string]: unknown
}

export interface LogEntry {
  timestamp: string
  activity: string
  category: "productive" | "distracted" | "neutral"
  details: string
  screenshot_url?: string
  confidence: number
  applications: string[]
  focus_score: number
  distraction_check: LogEntryDistractionCheck | null
  work_category: string
}

/**
 * 脱線の重さ。予定作業との一致度（0〜1）から決める。
 * 動画・SNS・買い物サイトでコード側が確定した回は 0.2 以下（high）、2 段目で別業務と分かった回は 0.3（medium）になる。
 * 以前は値を入れておらず、カードの重さの表示が常に「低」になっていた
 */
export function distractionSeverity(taskAlignment: number): DistractionSeverity {
  if (!Number.isFinite(taskAlignment)) return "low"
  if (taskAlignment <= 0.2) return "high"
  if (taskAlignment <= 0.35) return "medium"
  return "low"
}

const finiteOr0 = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : 0)
const nonEmpty = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0

export function buildLogEntry(result: AnalysisResult, input: BuildLogEntryInput): LogEntry {
  const dc = result.distraction_check
  return {
    timestamp: input.capturedAt,
    activity: nonEmpty(result.activity) ? result.activity : input.defaults.unknownActivity,
    category: result.category || "neutral",
    details: nonEmpty(result.details) ? result.details : input.defaults.noDetails,
    screenshot_url: input.screenshotUrl,
    confidence: finiteOr0(result.confidence),
    applications: Array.isArray(result.applications) ? result.applications : [],
    focus_score: finiteOr0(result.focus_score),
    distraction_check: dc
      ? { ...dc, planned_task: input.plannedTask, severity: distractionSeverity(finiteOr0(dc.task_alignment)) }
      : null,
    work_category: nonEmpty(result.work_category) ? result.work_category : input.defaults.otherCategory,
  }
}
