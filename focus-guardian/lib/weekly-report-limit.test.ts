import assert from "node:assert/strict"
import { test } from "node:test"
import { decideTestSend, KEEP_ENTRIES, parseTestLog } from "./weekly-report-limit.ts"

const now = Date.parse("2026-12-09T12:00:00Z")
const ago = (min: number) => new Date(now - min * 60_000).toISOString()

test("控えが無ければ送れて、今回の時刻だけが控えに入る", () => {
  for (const raw of [undefined, null, "x", {}, []]) {
    const d = decideTestSend(raw, now)
    assert.ok(d.ok)
    if (d.ok) assert.deepEqual(d.nextLog, [new Date(now).toISOString()])
  }
})

test("1 時間に 3 回まで。4 回目は rate_limited", () => {
  assert.ok(decideTestSend([ago(50), ago(30)], now).ok)
  assert.deepEqual(decideTestSend([ago(50), ago(30), ago(1)], now), { ok: false, error: "rate_limited" })
  // 1 時間より前の分は数えない
  assert.ok(decideTestSend([ago(61), ago(30), ago(1)], now).ok)
})

test("24 時間に 10 回まで。11 回目は rate_limited", () => {
  const nine = Array.from({ length: 9 }, (_, i) => ago(120 + i * 60))
  assert.ok(decideTestSend(nine, now).ok)
  const ten = [...nine, ago(100)]
  assert.deepEqual(decideTestSend(ten, now), { ok: false, error: "rate_limited" })
  // 24 時間より前の分は数えない
  const old = Array.from({ length: 10 }, (_, i) => ago(24 * 60 + 1 + i))
  assert.ok(decideTestSend(old, now).ok)
})

test("控えは 24 時間以内の直近 10 個まで。形の違う要素・先の時刻は捨てる", () => {
  const d = decideTestSend([ago(2000), "bad", 12, ago(-10), ago(300), ago(200)], now)
  assert.ok(d.ok)
  if (d.ok) assert.deepEqual(d.nextLog, [ago(300), ago(200), new Date(now).toISOString()])
  const many = Array.from({ length: 30 }, (_, i) => ago(i + 2000))
  assert.equal(parseTestLog(many, now).length, KEEP_ENTRIES)
})
