// lib/login-providers.ts の純関数テスト（node:test）
import { test } from "node:test"
import assert from "node:assert/strict"
import {
  appleLoginEnabled,
  calendarTokenFor,
  displayName,
  forgetLoginProvider,
  lastLoginProvider,
  parseEnabledProviders,
  rememberLoginProvider,
  signedInWithAppleOnly,
} from "./login-providers.ts"

const google = { email: "a@example.com", app_metadata: { provider: "google", providers: ["google"] }, user_metadata: { full_name: "山田 太郎" } }
const apple = { email: "x1@privaterelay.appleid.com", app_metadata: { provider: "apple", providers: ["apple"] }, user_metadata: { full_name: "山田 太郎" } }
const both = { email: "a@example.com", app_metadata: { provider: "google", providers: ["google", "apple"] }, user_metadata: { full_name: "山田 太郎" } }

function fakeStorage(init: Record<string, string> = {}) {
  const items = new Map(Object.entries(init))
  return {
    items,
    getItem: (k: string) => items.get(k) ?? null,
    setItem: (k: string, v: string) => void items.set(k, v),
    removeItem: (k: string) => void items.delete(k),
  }
}

test("有効なログインの方法: Supabase の公開の設定から、Google と Apple だけを取り出す。形が違えば例外", () => {
  assert.deepEqual(parseEnabledProviders({ external: { google: true, apple: true, github: true, email: true } }), ["google", "apple"])
  assert.deepEqual(parseEnabledProviders({ external: { google: true, apple: false } }), ["google"])
  assert.deepEqual(parseEnabledProviders({ external: { google: true, apple: "true" } }), ["google"], "true そのものだけを有効と見る")
  assert.throws(() => parseEnabledProviders({}))
  assert.throws(() => parseEnabledProviders(null))
  assert.throws(() => parseEnabledProviders("ok"))
})

test("Apple のボタンを出すか: 設定で Apple が有効なときだけ。読めない・形が違う・断られたときは出さない", async () => {
  const calls: Array<{ url: string; apikey: unknown }> = []
  const answer = (status: number, body: unknown) => async (url: string, init?: { headers?: Record<string, string> }) => {
    calls.push({ url, apikey: init?.headers?.apikey })
    return { ok: status >= 200 && status < 300, json: async () => body }
  }
  assert.equal(await appleLoginEnabled("https://ref.supabase.co/", "anon", answer(200, { external: { google: true, apple: true } })), true)
  assert.deepEqual(calls, [{ url: "https://ref.supabase.co/auth/v1/settings", apikey: "anon" }], "公開の設定を、公開用のキーで読むだけ")
  assert.equal(await appleLoginEnabled("https://ref.supabase.co", "anon", answer(200, { external: { google: true, apple: false } })), false)
  assert.equal(await appleLoginEnabled("https://ref.supabase.co", "anon", answer(401, { external: { apple: true } })), false)
  assert.equal(await appleLoginEnabled("https://ref.supabase.co", "anon", answer(200, { nope: 1 })), false)
  assert.equal(
    await appleLoginEnabled("https://ref.supabase.co", "anon", async () => {
      throw new Error("offline")
    }),
    false,
  )
  assert.equal(await appleLoginEnabled("", "anon", answer(200, { external: { apple: true } })), false, "接続先が無ければ読まない")
})

test("Apple だけで入った人か: Google と結び付けた人は含めない", () => {
  assert.equal(signedInWithAppleOnly(apple), true)
  assert.equal(signedInWithAppleOnly(google), false)
  assert.equal(signedInWithAppleOnly(both), false)
  assert.equal(signedInWithAppleOnly({ app_metadata: { provider: "apple" } }), true, "一覧が無ければ、最初の方法で見る")
  assert.equal(signedInWithAppleOnly(null), false)
  assert.equal(signedInWithAppleOnly({}), false)
})

test("画面に出す名前: Apple だけで入った人は、Apple から受け取ったお名前を出さない（メールアドレスを出す）", () => {
  assert.equal(displayName(google), "山田 太郎")
  assert.equal(displayName(both), "山田 太郎")
  assert.equal(displayName(apple), "x1@privaterelay.appleid.com")
  assert.equal(displayName({ email: "b@example.com", app_metadata: { providers: ["google"] }, user_metadata: {} }), "b@example.com")
  assert.equal(displayName({ app_metadata: { providers: ["google"] }, user_metadata: { full_name: 3 } }), "")
  assert.equal(displayName(null), "")
})

test("最後に押したログインの方法: 覚える・読む・忘れる。置き場が使えなくても落ちない", () => {
  const s = fakeStorage()
  assert.equal(lastLoginProvider(s), null)
  rememberLoginProvider(s, "apple")
  assert.equal(lastLoginProvider(s), "apple")
  rememberLoginProvider(s, "google")
  assert.equal(lastLoginProvider(s), "google")
  forgetLoginProvider(s)
  assert.equal(lastLoginProvider(s), null)
  assert.equal(lastLoginProvider(fakeStorage({ "flownudge:login-with": "github" })), null, "知らない値は無いものとする")
  const broken = {
    getItem: () => {
      throw new Error("denied")
    },
    setItem: () => {
      throw new Error("denied")
    },
    removeItem: () => {
      throw new Error("denied")
    },
  }
  assert.equal(lastLoginProvider(broken), null)
  rememberLoginProvider(broken, "apple")
  forgetLoginProvider(broken)
  assert.equal(lastLoginProvider(undefined), null)
})

test("カレンダーに使うトークン: Google で入ったセッションのものだけ。Apple のトークンは Google に送らない", () => {
  // Google で入った人
  assert.deepEqual(calendarTokenFor({ provider_token: "ya29.g", user: google }, "google"), { token: "ya29.g" })
  assert.deepEqual(calendarTokenFor({ provider_token: "ya29.g", user: google }, null), { token: "ya29.g" }, "前からログインしたままの人（印が無い）は、今までどおり")
  assert.deepEqual(calendarTokenFor({ provider_token: null, user: google }, "google"), { reason: "no-token" })
  // Apple だけの人: セッションにあるのは Apple のトークン。送らない。Google で入り直す案内もしない（別のアカウントになる）
  assert.deepEqual(calendarTokenFor({ provider_token: "apple-access-token", user: apple }, "apple"), { reason: "apple-only" })
  assert.deepEqual(calendarTokenFor({ provider_token: "apple-access-token", user: apple }, null), { reason: "apple-only" })
  // 結び付けた人が、今回は Apple で入った: Apple のトークンは送らない。Google で入り直せば同じアカウントなので、今までの案内を出す
  assert.deepEqual(calendarTokenFor({ provider_token: "apple-access-token", user: both }, "apple"), { reason: "no-token" })
  // 結び付けた人が、今回は Google で入った
  assert.deepEqual(calendarTokenFor({ provider_token: "ya29.g", user: both }, "google"), { token: "ya29.g" })
  // 結び付けた人で、どちらで入ったかの印が無い（置き場が使えない・消えた）: Apple のトークンかもしれないので送らない（Google で入り直す案内）
  assert.deepEqual(calendarTokenFor({ provider_token: "unknown-token", user: both }, null), { reason: "no-token" })
  // セッションが無い
  assert.deepEqual(calendarTokenFor(null, null), { reason: "no-token" })
})
