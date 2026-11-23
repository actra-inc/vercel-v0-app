// lib/report-builders.ts の純関数テスト（node:test）
import { test } from "node:test"
import assert from "node:assert/strict"
import {
  buildDailyMarkdown,
  buildDailyReportPrompt,
  buildSummaryReportPrompt,
  formatLogTime,
  generateFallbackDailyReport,
  generateFallbackSummaryReport,
  normalizeSummaryReport,
  sampleDailyLogs,
} from "./report-builders.ts"

const log = (timestamp: string, category: string, focus_score: number) => ({ timestamp, activity: "A", category, details: "d", focus_score })

test("generateFallbackSummaryReport / normalizeSummaryReport: 0 件でも NaN を返さない", () => {
  const r = generateFallbackSummaryReport([], "ja")
  assert.equal(r.overall_score, 0)
  assert.deepEqual(r.time_distribution, { productive_time: 0, distracted_time: 0, neutral_time: 0 })
  assert.ok(!/NaN/.test(JSON.stringify(r)))
  assert.ok(!/NaN/.test(JSON.stringify(normalizeSummaryReport({}, [], "en"))))
})

test("generateFallbackSummaryReport: 割合の丸めで neutral が負にならない", () => {
  const logs = [
    ...Array.from({ length: 101 }, () => log("2026-11-08T00:00:00Z", "productive", 80)),
    ...Array.from({ length: 99 }, () => log("2026-11-08T01:00:00Z", "distracted", 10)),
  ]
  const r = generateFallbackSummaryReport(logs, "ja")
  assert.ok(r.time_distribution.neutral_time >= 0)
})

test("formatLogTime: 日英とも 24 時間表記で、英語は en-US の日付表記になる", () => {
  assert.equal(formatLogTime("2026-11-08T00:05:00Z", "Asia/Tokyo", "ja"), "09:05")
  assert.equal(formatLogTime("2026-11-08T00:05:00Z", "Asia/Tokyo", "en"), "09:05")
  assert.equal(formatLogTime("2026-11-08T14:05:00Z", "Asia/Tokyo", "en"), "23:05")
  const three = [log("2026-11-08T00:05:00Z", "productive", 80), log("2026-11-08T00:06:00Z", "neutral", 50), log("2026-11-08T00:07:00Z", "productive", 90)]
  assert.match(buildSummaryReportPrompt(three, "Asia/Tokyo", "en"), /11\/8\/2026/)
  assert.match(buildSummaryReportPrompt(three, "Asia/Tokyo", "ja"), /2026\/11\/8/)
})

test("sampleDailyLogs / generateFallbackDailyReport: 60 件に間引いても最終ログは残り、タイムラインの時刻は言語に合う", () => {
  const logs = Array.from({ length: 61 }, (_, i) => ({
    timestamp: new Date(Date.UTC(2026, 10, 8, 0, i)).toISOString(),
    activity: `A${i}`,
    category: "productive",
    details: "d",
  }))
  const { logs: sampled, totalCount } = sampleDailyLogs(logs)
  assert.equal(totalCount, 61)
  assert.equal(sampled.length, 60)
  assert.equal(new Set(sampled.map((l) => l.timestamp)).size, 60)
  assert.equal(sampled[sampled.length - 1].activity, "A60")
  const en = generateFallbackDailyReport(sampled, "2026-11-08", totalCount, "Asia/Tokyo", "en")
  assert.equal(en.timeline[0].time, "09:00")
  assert.match(en.markdown, /^# Daily report 2026-11-08/)
})

test("中国語: AI を使わないレポート・日報の見出しと文、プロンプトの出力言語、時刻の表記が中国語（簡体字）になる", () => {
  const logs = [log("2026-11-23T01:00:00Z", "productive", 80), log("2026-11-23T01:30:00Z", "distracted", 20), log("2026-11-23T02:00:00Z", "productive", 70)]
  const summary = generateFallbackSummaryReport(logs, "zh")
  assert.match(summary.summary, /分析了最近 3 条工作记录/)
  const daily = generateFallbackDailyReport(logs, "2026-11-23", logs.length, "Asia/Shanghai", "zh")
  assert.match(daily.markdown, /日报/)
  assert.match(daily.summary, /今天共有 3 条工作记录/)
  assert.ok(buildDailyMarkdown(daily, "zh").includes("今天的成果"))
  assert.ok(buildSummaryReportPrompt(logs, "Asia/Shanghai", "zh").includes("簡体字の中国語"))
  assert.ok(buildDailyReportPrompt(logs, "2026-11-23", "Asia/Shanghai", "zh").includes("簡体字の中国語"))
  assert.equal(formatLogTime("2026-11-23T01:05:00Z", "Asia/Shanghai", "zh"), "09:05")
})
