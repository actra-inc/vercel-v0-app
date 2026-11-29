import { NextResponse } from "next/server"
import { getRequestUser, isValidApiToken, isValidWorkspaceId } from "@/lib/toggl-server"
import { keyFromEnv } from "@/lib/secret-box"
import { migrateEnabled, readTogglCredentials, writeTogglCredentials } from "@/lib/toggl-credentials-store"

// Toggl の資格情報を、暗号化して保存する・本人に返す（2026-11-30 竹内さんの決定「暗号化してサーバーにおく」）。
// - 暗号化と復号はここ（サーバー側）だけ。鍵は環境変数 CREDENTIALS_ENC_KEY（lib/secret-box.ts）。
// - 本人だけ: クッキーのセッション（ブラウザ）か Authorization: Bearer（デスクトップ版）。RLS の下で自分の行だけ触る。
// - トークンは本文でだけ受け渡す（URL に載せない。アクセスログに残るため）。返事はキャッシュさせない。
// - 鍵がまだ無い環境: GET は前の平文をそのまま返す。PUT は 503 と code "enc-not-configured"（呼ぶ側は今までの道で保存する）。
// Node.js ランタイム（node:crypto とクッキーを使う）
export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const NO_STORE = { "Cache-Control": "no-store" }
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: NO_STORE })

function loadKey(): { key: Buffer | null; bad: boolean } {
  try {
    return { key: keyFromEnv(), bad: false }
  } catch {
    // 値はログに出さない
    console.error("[toggl] CREDENTIALS_ENC_KEY has an unexpected format")
    return { key: null, bad: true }
  }
}

/** 保存してある資格情報を本人に返す。{ configured, encrypted, apiToken, workspaceId } */
export async function GET(request: Request) {
  const { user, supabase } = await getRequestUser(request)
  if (!user) return json({ error: "Unauthorized" }, 401)
  const { key } = loadKey()
  const saved = await readTogglCredentials(supabase, user.id, key, { migrate: migrateEnabled() })
  if (saved.queryFailed) return json({ error: "Failed to load Toggl settings. Please retry.", code: "query-failed" }, 503)
  if (saved.decryptFailed) return json({ error: "Saved Toggl token could not be read. Please enter it again.", code: "decrypt-failed" }, 409)
  return json({
    configured: Boolean(saved.apiToken && saved.workspaceId),
    encrypted: saved.source === "enc",
    apiToken: saved.apiToken ?? null,
    workspaceId: saved.workspaceId ?? null,
  })
}

/** 保存する。本文 { apiToken, workspaceId }。両方が空ならつなぎを外す */
export async function PUT(request: Request) {
  const { user, supabase } = await getRequestUser(request)
  if (!user) return json({ error: "Unauthorized" }, 401)
  const body = await request.json().catch(() => null)
  const apiToken = typeof body?.apiToken === "string" ? body.apiToken : ""
  const workspaceId = typeof body?.workspaceId === "string" ? body.workspaceId : ""
  const clearing = !apiToken && !workspaceId
  if (!clearing && (!isValidApiToken(apiToken) || !isValidWorkspaceId(workspaceId))) return json({ error: "Invalid credentials format", code: "bad-format" }, 400)
  const { key, bad } = loadKey()
  if (!clearing && !key) return json({ error: "Encryption is not configured on this server.", code: bad ? "enc-bad-key" : "enc-not-configured" }, 503)
  const result = await writeTogglCredentials(supabase, user.id, key, apiToken, clearing ? null : workspaceId)
  if (!result.ok) return json({ error: "Failed to save Toggl settings.", code: result.reason, dbCode: result.code ?? null }, 500)
  return json({ ok: true, configured: !clearing, encrypted: !clearing })
}
