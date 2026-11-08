"use client"

// 休憩・無操作リマインドの設定のローカル退避。
// 正は DB（user_settings.nudge_preferences）で、ここに置くのは DB が受け付けない環境
// （列が無い等）での退避だけ。退避がないと保存に失敗して既定値（無操作 10 分）に戻り、
// 5 分などに変えられなかった（2026-11-08）。共有端末で他人の設定を拾わないよう、ユーザーIDで分ける

import { normalizeNudgePreferences, type NudgePreferences } from "./config.ts"

const scopedKey = (userId: string) => `flownudge_nudge_prefs_${userId}`

const storage = (): Storage | null => {
  if (typeof window === "undefined") return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/** 本人のキーに退避された設定（無ければ null） */
export function readLocalNudgePreferences(userId: string): NudgePreferences | null {
  if (!userId) return null
  try {
    const raw = storage()?.getItem(scopedKey(userId))
    return raw ? normalizeNudgePreferences(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

/** 退避して、実際に読み戻せたかを返す（プライベートモード等では保存されない） */
export function writeLocalNudgePreferences(userId: string, prefs: NudgePreferences): boolean {
  if (!userId) return false
  try {
    storage()?.setItem(scopedKey(userId), JSON.stringify(prefs))
  } catch {
    return false
  }
  const back = readLocalNudgePreferences(userId)
  return !!back && back.idleMinutes === prefs.idleMinutes && back.breakMinutes === prefs.breakMinutes
}

export function clearLocalNudgePreferences(userId: string): void {
  if (!userId) return
  try {
    storage()?.removeItem(scopedKey(userId))
  } catch {
    /* プライベートモード等では無視 */
  }
}
