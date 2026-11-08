// lib/nudge-local.ts のテスト（node:test。localStorage は偽物）
import { test } from "node:test"
import assert from "node:assert/strict"
// window は呼び出し時に参照されるので、import の後に偽物を置けばよい
import { readLocalNudgePreferences, writeLocalNudgePreferences, clearLocalNudgePreferences } from "./nudge-local.ts"

const store = new Map<string, string>()
;(globalThis as any).window = {
  localStorage: {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  },
}


test("nudge-local: 書いた設定（無操作 5 分）を本人のキーで読み戻せ、他人のキーには出ない", () => {
  const prefs = { breakEnabled: true, breakMinutes: 90, idleEnabled: true, idleMinutes: 5 }
  assert.equal(writeLocalNudgePreferences("user-a", prefs), true)
  assert.deepEqual(readLocalNudgePreferences("user-a"), prefs)
  assert.equal(readLocalNudgePreferences("user-b"), null)
})

test("nudge-local: 消すと null。壊れた値・空の userId は null", () => {
  clearLocalNudgePreferences("user-a")
  assert.equal(readLocalNudgePreferences("user-a"), null)
  store.set("flownudge_nudge_prefs_user-c", "{broken")
  assert.equal(readLocalNudgePreferences("user-c"), null)
  assert.equal(readLocalNudgePreferences(""), null)
  assert.equal(writeLocalNudgePreferences("", { breakEnabled: true, breakMinutes: 90, idleEnabled: true, idleMinutes: 5 }), false)
})

test("nudge-local: 保存できない環境（setItem が例外）では false を返す", () => {
  const orig = (globalThis as any).window.localStorage.setItem
  ;(globalThis as any).window.localStorage.setItem = () => { throw new Error("QuotaExceeded") }
  assert.equal(writeLocalNudgePreferences("user-d", { breakEnabled: true, breakMinutes: 90, idleEnabled: true, idleMinutes: 5 }), false)
  ;(globalThis as any).window.localStorage.setItem = orig
})
