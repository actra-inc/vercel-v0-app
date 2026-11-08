// 画面共有の見張り（純関数）。共有が「切れた」とブラウザが知らせてくれない止まり方を拾う。
// - スリープ明け: 見張りの時計が大きく飛んだら、すぐ共有の状態を確かめる
// - 記録が止まった: 解析中なのに一定時間フレームを取れていなければ、1 回だけ知らせる
// （2026-11-04: スリープの後などに共有が止まっても気づけない、という要望への対応）
// 2026-11-08: スリープ明けの最初の 1 回と、ディスプレイのスリープ（映像の供給停止）で誤って「止まっています」と
// 知らせていたのを直した（供給停止中は長い別の閾値で見る。戻ったら改めて通常の窓で見る）

export interface WatchdogState {
  /** 見張りが最後に動いた時刻（ms） */
  lastTickAt: number
  /** 最後にフレームを取れた時刻（ms）。開始時は開始時刻 */
  lastFrameAt: number
  /** 今回の停滞をすでに知らせたか（フレームが取れたら戻す） */
  stalledNotified: boolean
  /** 映像の供給が止まっている（全トラックが muted）と分かった時刻。供給中は null */
  pausedSince: number | null
}

/** 見張りの周期 */
export const WATCHDOG_TICK_MS = 15_000

/**
 * これ以上見張りの時計が飛んだらスリープ明けとみなす。
 * 非表示タブではタイマーが 1 分刻みに丸められる（Chrome の間引き）ため、1 分より十分長くする
 */
export const WAKE_GAP_MS = 3 * 60_000

/** 映像の供給が止まっている（ディスプレイのスリープ・画面ロック等）間は、この時間を超えて止まったときだけ知らせる */
export const PAUSED_STALL_MS = 10 * 60_000

export function initialWatchdogState(now: number): WatchdogState {
  return { lastTickAt: now, lastFrameAt: now, stalledNotified: false, pausedSince: null }
}

/** フレームを取れたときに呼ぶ */
export function recordFrame(state: WatchdogState, now: number): WatchdogState {
  return { ...state, lastFrameAt: now, stalledNotified: false }
}

/** 停滞とみなすまでの時間。キャプチャ間隔の 3 回分（ただし最低 90 秒） */
export function stallThresholdMs(captureIntervalMs: number): number {
  return Math.max(3 * captureIntervalMs, 90_000)
}

export function evaluateWatchdog(
  state: WatchdogState,
  now: number,
  captureIntervalMs: number,
  options: { paused?: boolean } = {},
): { wokeFromSleep: boolean; stalled: boolean; next: WatchdogState } {
  // スリープ中はタイマーが止まるので、復帰した直後の 1 回だけ間が大きく空く
  const wokeFromSleep = now - state.lastTickAt > WAKE_GAP_MS
  const paused = options.paused === true
  let { lastFrameAt, stalledNotified, pausedSince } = state
  if (wokeFromSleep) {
    // スリープ中に取れなかった分を停滞と数えない。呼び出し側がすぐ共有の状態を確かめて 1 枚撮るので、
    // ここからの通常の窓で改めて見る
    lastFrameAt = now
    stalledNotified = false
  }
  if (paused && pausedSince == null) pausedSince = now
  if (!paused && pausedSince != null) {
    // 映像が戻った。ここから改めて通常の窓で見る（戻ったのにフレームが来ない、が本当に知らせたい故障）
    pausedSince = null
    lastFrameAt = now
    stalledNotified = false
  }
  const threshold = paused ? PAUSED_STALL_MS : stallThresholdMs(captureIntervalMs)
  const since = paused && pausedSince != null ? Math.max(pausedSince, lastFrameAt) : lastFrameAt
  const stalled = !stalledNotified && now - since > threshold
  return {
    wokeFromSleep,
    stalled,
    next: { lastTickAt: now, lastFrameAt, stalledNotified: stalledNotified || stalled, pausedSince },
  }
}
