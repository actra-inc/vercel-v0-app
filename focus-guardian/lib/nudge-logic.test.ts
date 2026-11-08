// lib/nudge-logic.ts の純関数テスト（node:test）
import { test } from "node:test"
import assert from "node:assert/strict"
import { evaluateNudgeTick, initialNudgeState, snoozeBreak, type NudgeState } from "./nudge-logic.ts"

const prefs = { breakEnabled: true, breakMinutes: 90, idleEnabled: true, idleMinutes: 5 }
const T0 = 1_000_000
const TICK = 20_000

function run(state: NudgeState, now: number, overrides: Partial<{ sourcePaused: boolean; inCooldown: boolean }> = {}) {
  return evaluateNudgeTick(state, { now, prefs, captureIntervalSec: 30, inCooldown: false, sourcePaused: false, ...overrides })
}

test("evaluateNudgeTick: 解析ループが画面を見ていて idleMinutes 変化が無ければ、無操作を 1 回だけ知らせる", () => {
  let s = initialNudgeState(T0, prefs)
  let fired = 0
  let firedAt = 0
  for (let i = 1; i <= 30; i++) {
    const now = T0 + i * TICK
    s.lastDiffEvaluatedAt = now
    const r = run(s, now)
    if (r.fireIdle) {
      fired++
      firedAt = now - T0
      assert.equal(r.fireIdle.minutes, 5)
    }
    s = r.state
  }
  assert.equal(fired, 1)
  assert.equal(firedAt, 5 * 60_000)
})

test("evaluateNudgeTick: 解析ループが画面を評価していない間は無操作を知らせない（判断できないため）", () => {
  let s = initialNudgeState(T0, prefs)
  for (let i = 1; i <= 30; i++) {
    const r = run(s, T0 + i * TICK)
    assert.equal(r.fireIdle, null)
    s = r.state
  }
})

test("evaluateNudgeTick: 映像が止まっている間は無操作の計測を進めず、戻った直後に留守の時間ぶんの通知を出さない", () => {
  let s = initialNudgeState(T0, prefs)
  // 30 分の表示スリープ（解析ループは評価を続けているとする）
  for (let i = 1; i <= 90; i++) {
    const now = T0 + i * TICK
    s.lastDiffEvaluatedAt = now
    const r = run(s, now, { sourcePaused: true })
    assert.equal(r.fireIdle, null)
    s = r.state
  }
  // 戻った直後の最初の評価（画面は変わっていない）
  const back = T0 + 91 * TICK
  s.lastDiffEvaluatedAt = back
  const r = run(s, back)
  assert.equal(r.fireIdle, null, "戻った直後に 30 分ぶんの無操作を知らせない")
  // 戻ってから改めて 5 分変化が無ければ 1 回だけ知らせる
  let st = r.state
  let fired = 0
  for (let i = 92; i <= 115; i++) {
    const now = T0 + i * TICK
    st.lastDiffEvaluatedAt = now
    const rr = run(st, now)
    if (rr.fireIdle) fired++
    st = rr.state
  }
  assert.equal(fired, 1)
})

test("evaluateNudgeTick: 休憩リマインドは実作業の積算が breakMinutes を超えたら出て、スヌーズで 15 分後に再提案", () => {
  const short = { ...prefs, breakMinutes: 1 }
  let s = initialNudgeState(T0, short)
  let fired = 0
  for (let i = 1; i <= 5; i++) {
    const now = T0 + i * TICK
    const r = evaluateNudgeTick(s, { now, prefs: short, captureIntervalSec: 30, inCooldown: false, sourcePaused: false })
    if (r.fireBreak) fired++
    s = r.state
  }
  assert.equal(fired, 1, "1 分の積算で 1 回（60 秒の時点）")
  // スヌーズ中は、次の breakMinutes を超えても提案しない
  const snoozed = snoozeBreak(s, T0 + 5 * TICK)
  const r = evaluateNudgeTick(snoozed, { now: T0 + 6 * TICK, prefs: short, captureIntervalSec: 30, inCooldown: false, sourcePaused: false })
  assert.equal(r.fireBreak, null)
})
