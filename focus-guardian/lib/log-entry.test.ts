// lib/log-entry.ts の純関数テスト（node:test）
import { test } from "node:test"
import assert from "node:assert/strict"
import { buildLogEntry, distractionSeverity } from "./log-entry.ts"
import type { AnalysisResult } from "./analysis-prompt.ts"

const defaults = { unknownActivity: "UNKNOWN", noDetails: "NO_DETAILS", otherCategory: "OTHER" }
const result = (overrides: Partial<AnalysisResult> = {}): AnalysisResult => ({
  activity: "コード編集",
  category: "productive",
  work_category: "リサーチ",
  details: "コードを閲覧",
  confidence: 80,
  applications: ["VS Code"],
  focus_score: 90,
  distraction_check: { is_distracted: false, reason: "", task_alignment: 0.9 },
  ...overrides,
})

test("buildLogEntry: timestamp は撮影時刻、planned_task は判定に使った予定作業（空文字も保つ）", () => {
  const e = buildLogEntry(result(), { capturedAt: "2026-11-08T01:02:03.000Z", plannedTask: "経理の請求書処理", screenshotUrl: "blob:x", defaults })
  assert.equal(e.timestamp, "2026-11-08T01:02:03.000Z")
  assert.equal(e.distraction_check?.planned_task, "経理の請求書処理")
  assert.equal(e.screenshot_url, "blob:x")
  assert.equal(e.activity, "コード編集")
  assert.equal(e.category, "productive")
  assert.equal(e.work_category, "リサーチ")
  assert.deepEqual(e.applications, ["VS Code"])
  assert.equal(e.confidence, 80)
  assert.equal(e.focus_score, 90)
  const empty = buildLogEntry(result(), { capturedAt: "t", plannedTask: "", defaults })
  assert.equal(empty.distraction_check?.planned_task, "")
  assert.equal(empty.screenshot_url, undefined)
})

test("buildLogEntry: 空の activity / details / work_category は既定文、欠けた数値は 0", () => {
  const e = buildLogEntry(
    result({ activity: " ", details: "", work_category: "", confidence: NaN as any, focus_score: undefined as any }),
    { capturedAt: "t", plannedTask: "x", defaults },
  )
  assert.equal(e.activity, "UNKNOWN")
  assert.equal(e.details, "NO_DETAILS")
  assert.equal(e.work_category, "OTHER")
  assert.equal(e.confidence, 0)
  assert.equal(e.focus_score, 0)
})

test("buildLogEntry: distraction_check が無い結果では null", () => {
  const e = buildLogEntry(result({ distraction_check: undefined as any }), { capturedAt: "t", plannedTask: "x", defaults })
  assert.equal(e.distraction_check, null)
})

test("distractionSeverity: サイト確定（≤0.2）は高、2 段目の別業務（0.3）は中、それ以外は低", () => {
  assert.equal(distractionSeverity(0.1), "high")
  assert.equal(distractionSeverity(0.2), "high")
  assert.equal(distractionSeverity(0.3), "medium")
  assert.equal(distractionSeverity(0.35), "medium")
  assert.equal(distractionSeverity(0.5), "low")
  assert.equal(distractionSeverity(NaN), "low")
  const e = buildLogEntry(result({ distraction_check: { is_distracted: true, reason: "R", task_alignment: 0.3 } }), {
    capturedAt: "t",
    plannedTask: "x",
    defaults,
  })
  assert.equal(e.distraction_check?.severity, "medium")
  assert.equal(e.distraction_check?.reason, "R")
  assert.equal(e.distraction_check?.is_distracted, true)
})
