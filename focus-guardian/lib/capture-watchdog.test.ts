// lib/capture-watchdog.ts の純関数テスト（node:test）
import { test } from "node:test"
import assert from "node:assert/strict"
import {
  evaluateWatchdog,
  initialWatchdogState,
  recordFrame,
  stallThresholdMs,
  PAUSED_STALL_MS,
  WAKE_GAP_MS,
  WATCHDOG_TICK_MS,
} from "./capture-watchdog.ts"

const T0 = 1_000_000

test("stallThresholdMs: キャプチャ間隔の 3 回分、ただし最低 90 秒", () => {
  assert.equal(stallThresholdMs(30_000), 90_000)
  assert.equal(stallThresholdMs(10_000), 90_000)
  assert.equal(stallThresholdMs(60_000), 180_000)
})

test("evaluateWatchdog: フレームが取れている間は停滞もスリープ明けも出ない", () => {
  let s = initialWatchdogState(T0)
  for (let i = 1; i <= 20; i++) {
    const now = T0 + i * WATCHDOG_TICK_MS
    s = recordFrame(s, now)
    const r = evaluateWatchdog(s, now, 30_000)
    assert.equal(r.stalled, false)
    assert.equal(r.wokeFromSleep, false)
    s = r.next
  }
})

test("evaluateWatchdog: フレームが閾値を超えて取れなければ 1 回だけ停滞を知らせ、フレームが取れたら次の停滞をまた知らせる", () => {
  let s = initialWatchdogState(T0)
  const results: boolean[] = []
  for (let i = 1; i <= 12; i++) {
    const r = evaluateWatchdog(s, T0 + i * WATCHDOG_TICK_MS, 30_000)
    results.push(r.stalled)
    s = r.next
  }
  // 90 秒を超えた最初の回（105 秒）だけ true
  assert.deepEqual(results.map((x, i) => (x ? i + 1 : 0)).filter(Boolean), [7])
  s = recordFrame(s, T0 + 13 * WATCHDOG_TICK_MS)
  let again = false
  for (let i = 14; i <= 22; i++) {
    const r = evaluateWatchdog(s, T0 + i * WATCHDOG_TICK_MS, 30_000)
    again = again || r.stalled
    s = r.next
  }
  assert.equal(again, true)
})

test("evaluateWatchdog: 見張りの時計が 3 分以上飛んだらスリープ明けとみなす（その回だけ）。1 分程度の間引きでは反応しない", () => {
  let s = initialWatchdogState(T0)
  s = evaluateWatchdog(s, T0 + WATCHDOG_TICK_MS, 30_000).next
  const woke = evaluateWatchdog(s, T0 + WATCHDOG_TICK_MS + 10 * 60_000, 30_000)
  assert.equal(woke.wokeFromSleep, true)
  const after = evaluateWatchdog(woke.next, T0 + WATCHDOG_TICK_MS + 10 * 60_000 + WATCHDOG_TICK_MS, 30_000)
  assert.equal(after.wokeFromSleep, false)
  // 非表示タブでタイマーが 1 分刻みになっても、スリープ明けとは扱わない
  let t = initialWatchdogState(T0)
  for (let i = 1; i <= 5; i++) {
    const r = evaluateWatchdog(t, T0 + i * 61_000, 30_000)
    assert.equal(r.wokeFromSleep, false)
    t = r.next
  }
  assert.ok(WAKE_GAP_MS > 61_000)
})

test("evaluateWatchdog: スリープ明けの回は、スリープ中に取れなかった分を停滞と数えない。戻った後に取れなければ改めて知らせる", () => {
  let s = initialWatchdogState(T0)
  s = recordFrame(s, T0 + 10_000)
  s = evaluateWatchdog(s, T0 + WATCHDOG_TICK_MS, 30_000).next
  // 20 分スリープ
  const wake = T0 + WATCHDOG_TICK_MS + 20 * 60_000
  const woke = evaluateWatchdog(s, wake, 30_000)
  assert.equal(woke.wokeFromSleep, true)
  assert.equal(woke.stalled, false, "スリープ明けの最初の回に「止まっています」と言わない")
  // 戻ってからもフレームが取れなければ、通常の窓（90 秒）で 1 回だけ知らせる
  let st = woke.next
  const fired: number[] = []
  for (let i = 1; i <= 10; i++) {
    const r = evaluateWatchdog(st, wake + i * WATCHDOG_TICK_MS, 30_000)
    if (r.stalled) fired.push(i)
    st = r.next
  }
  assert.deepEqual(fired, [7])
})

test("evaluateWatchdog: 映像の供給が止まっている間（ディスプレイのスリープ等）は 90 秒では知らせず、10 分を超えたら 1 回だけ知らせる", () => {
  let s = initialWatchdogState(T0)
  s = recordFrame(s, T0)
  const fired: number[] = []
  const ticks = Math.ceil((PAUSED_STALL_MS + 60_000) / WATCHDOG_TICK_MS)
  for (let i = 1; i <= ticks; i++) {
    const r = evaluateWatchdog(s, T0 + i * WATCHDOG_TICK_MS, 30_000, { paused: true })
    if (r.stalled) fired.push(i * WATCHDOG_TICK_MS)
    s = r.next
  }
  assert.equal(fired.length, 1)
  assert.ok(fired[0] > PAUSED_STALL_MS, `停滞の通知は ${PAUSED_STALL_MS}ms より後（実際 ${fired[0]}ms）`)
  assert.ok(fired[0] > 90_000)
})

test("evaluateWatchdog: 映像が戻ったら改めて通常の窓で見る（戻ってすぐには知らせず、戻ってから 90 秒取れなければ知らせる）", () => {
  let s = initialWatchdogState(T0)
  // 5 分の表示スリープ（通知の閾値未満）
  for (let i = 1; i <= 20; i++) s = evaluateWatchdog(s, T0 + i * WATCHDOG_TICK_MS, 30_000, { paused: true }).next
  const back = T0 + 21 * WATCHDOG_TICK_MS
  const r0 = evaluateWatchdog(s, back, 30_000, { paused: false })
  assert.equal(r0.stalled, false, "戻った直後の回で知らせない")
  let st = r0.next
  const fired: number[] = []
  for (let i = 1; i <= 10; i++) {
    const r = evaluateWatchdog(st, back + i * WATCHDOG_TICK_MS, 30_000, { paused: false })
    if (r.stalled) fired.push(i)
    st = r.next
  }
  assert.deepEqual(fired, [7], "戻ってから 90 秒を超えた最初の回で 1 回だけ")
  // 戻ってからフレームが取れ続けていれば何も出ない
  let ok = evaluateWatchdog(s, back, 30_000, { paused: false }).next
  for (let i = 1; i <= 10; i++) {
    const now = back + i * WATCHDOG_TICK_MS
    ok = recordFrame(ok, now - 1_000)
    const r = evaluateWatchdog(ok, now, 30_000)
    assert.equal(r.stalled, false)
    ok = r.next
  }
})
