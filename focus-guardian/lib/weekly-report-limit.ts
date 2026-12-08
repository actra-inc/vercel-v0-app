// 週次レポートの「テスト送信」の回数の上限（純関数）。
// 送った時刻の控え（ISO 文字列。古い順）を user_settings.weekly_report の TEST_LOG_KEY に
// 直近 KEEP_ENTRIES 個まで持つ（表は足さない）。1 人あたり 1 時間に PER_HOUR 回・24 時間に PER_DAY 回まで。

export const TEST_LOG_KEY = "testSentAt"
export const PER_HOUR = 3
export const PER_DAY = 10
export const KEEP_ENTRIES = PER_DAY

const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS

/** 保存してある控えを、数値の時刻（ミリ秒）の配列に直す。形が違う要素・先の時刻は捨てる */
export function parseTestLog(raw: unknown, now: number): number[] {
  if (!Array.isArray(raw)) return []
  const out: number[] = []
  for (const v of raw) {
    const t = typeof v === "string" ? Date.parse(v) : typeof v === "number" ? v : NaN
    // 時計のずれを少しだけ許す（1 分）
    if (Number.isFinite(t) && t <= now + 60_000) out.push(t)
  }
  return out.sort((a, b) => a - b).slice(-KEEP_ENTRIES)
}

export type TestSendDecision =
  | { ok: true; nextLog: string[] }
  | { ok: false; error: "rate_limited" }

/** いま送ってよいか。よければ、今回の時刻を足した控え（保存する値）を返す */
export function decideTestSend(raw: unknown, now: number): TestSendDecision {
  const log = parseTestLog(raw, now)
  const inHour = log.filter((t) => now - t < HOUR_MS).length
  const inDay = log.filter((t) => now - t < DAY_MS).length
  if (inHour >= PER_HOUR || inDay >= PER_DAY) return { ok: false, error: "rate_limited" }
  const next = [...log.filter((t) => now - t < DAY_MS), now].slice(-KEEP_ENTRIES)
  return { ok: true, nextLog: next.map((t) => new Date(t).toISOString()) }
}
