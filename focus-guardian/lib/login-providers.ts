// ログインの方法（Google・Apple）の決まり（純関数。2026-12-12）。
//
// - 「Appleでサインイン」のボタンは、Supabase の側で Apple のログインが有効なときだけ出す。有効かは、Supabase の公開の設定
//   （GET /auth/v1/settings。公開用のキーで読める。利用者の情報は送らない）で見る。読めないときは出さない（Google だけ）。
//   デスクトップ版（src/core/supabase/auth.ts の parseEnabledProviders）と同じ決まり。
// - Google カレンダーに使うのは、Google で入ったセッションのトークンだけ。Apple で入ったセッションの provider_token は Apple の
//   ものなので、Google に送らない。Apple だけで入った人に「Google でログインし直す」とは案内しない（Google で入ると、結び付けるまで
//   別のアカウントになる）。
// - Apple から受け取ったお名前は、画面に出さない（プライバシーポリシー 1-1-2「表示には使いません」）。

export type LoginProvider = "google" | "apple"

const KNOWN: readonly LoginProvider[] = ["google", "apple"]

/** Supabase（GoTrue）の /auth/v1/settings の答えから、FlowNudge が使うログインの方法のうち有効なものを取り出す（形が違えば例外） */
export function parseEnabledProviders(body: unknown): LoginProvider[] {
  const external = (body as { external?: unknown } | null)?.external
  if (!external || typeof external !== "object") throw new Error("unexpected auth settings")
  const on = external as Record<string, unknown>
  return KNOWN.filter((p) => on[p] === true)
}

type SettingsFetch = (url: string, init?: { headers?: Record<string, string>; signal?: AbortSignal }) => Promise<{ ok: boolean; json(): Promise<unknown> }>

/** Apple のログインが有効か（読めない・形が違う・断られたときは false。5 秒で打ち切る） */
export async function appleLoginEnabled(supabaseUrl: string, anonKey: string, fetchFn: SettingsFetch = fetch, timeoutMs = 5000): Promise<boolean> {
  if (!supabaseUrl) return false
  const stop = typeof AbortController === "function" ? new AbortController() : null
  const timer = stop ? setTimeout(() => stop.abort(), timeoutMs) : null
  try {
    const res = await fetchFn(`${supabaseUrl.replace(/\/+$/, "")}/auth/v1/settings`, { headers: { apikey: anonKey }, signal: stop?.signal })
    if (!res.ok) return false
    return parseEnabledProviders(await res.json()).includes("apple")
  } catch {
    return false
  } finally {
    if (timer) clearTimeout(timer)
  }
}

type ProviderUser = {
  email?: string | null
  app_metadata?: { provider?: unknown; providers?: unknown } | null
  user_metadata?: { full_name?: unknown } | null
}

function providersOf(user: ProviderUser | null | undefined): unknown[] {
  const md = user?.app_metadata
  if (!md) return []
  return Array.isArray(md.providers) ? md.providers : md.provider !== undefined ? [md.provider] : []
}

/** Apple だけで入った人か（Google と結び付けた人は、Google でログインすれば同じアカウントなので含めない） */
export function signedInWithAppleOnly(user: ProviderUser | null | undefined): boolean {
  const providers = providersOf(user)
  return providers.includes("apple") && !providers.includes("google")
}

/** 画面に出す名前。Apple だけで入った人は、Apple から受け取ったお名前を出さず、メールアドレスを出す */
export function displayName(user: ProviderUser | null | undefined): string {
  const email = typeof user?.email === "string" ? user.email : ""
  if (signedInWithAppleOnly(user)) return email
  const name = user?.user_metadata?.full_name
  return typeof name === "string" && name ? name : email
}

/** 最後に押したログインの方法の置き場（このブラウザだけ。値は "google" か "apple"。サーバーには送らない） */
const LOGIN_WITH_KEY = "flownudge:login-with"

type KeyValueStore = { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }

/** ログインのボタンを押したときに覚える（ブラウザが置き場を断っても、ログインは止めない） */
export function rememberLoginProvider(storage: KeyValueStore | null | undefined, provider: LoginProvider): void {
  try {
    storage?.setItem(LOGIN_WITH_KEY, provider)
  } catch {
    // 置き場が使えない（プライベートブラウズなど）
  }
}

export function lastLoginProvider(storage: KeyValueStore | null | undefined): LoginProvider | null {
  try {
    const v = storage?.getItem(LOGIN_WITH_KEY)
    return v === "google" || v === "apple" ? v : null
  } catch {
    return null
  }
}

/** ログアウトのときに忘れる */
export function forgetLoginProvider(storage: KeyValueStore | null | undefined): void {
  try {
    storage?.removeItem(LOGIN_WITH_KEY)
  } catch {
    // 置き場が使えない
  }
}

type CalendarSession = { provider_token?: string | null; user?: ProviderUser | null }

/**
 * Google カレンダーを読むのに使うトークン。
 * - Apple だけで入った人: 使えない（reason: "apple-only"）。セッションの provider_token は Apple のものなので、Google に送らない
 * - 今回 Apple で入った人（結び付け済み）: 同じく送らない。Google で入り直せば同じアカウントで使える（reason: "no-token"）
 * - 結び付けた人で、どちらで入ったかの印が無い: 同じく送らない（reason: "no-token"。Google で入り直すと印が付く）
 * - それ以外: セッションの provider_token（無ければ reason: "no-token"）
 */
export function calendarTokenFor(session: CalendarSession | null | undefined, lastProvider: LoginProvider | null): { token: string } | { reason: "apple-only" | "no-token" } {
  if (signedInWithAppleOnly(session?.user)) return { reason: "apple-only" }
  if (lastProvider === "apple") return { reason: "no-token" }
  // 結び付けた人で、どちらで入ったかの印が無い（置き場が使えない・消えた）: セッションのトークンが Apple のものかもしれないので送らない
  if (providersOf(session?.user).includes("apple") && lastProvider !== "google") return { reason: "no-token" }
  const token = session?.provider_token
  return typeof token === "string" && token ? { token } : { reason: "no-token" }
}
