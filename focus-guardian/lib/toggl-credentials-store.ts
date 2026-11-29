// Toggl の資格情報を user_settings から読む・書く（サーバー側。暗号化つき）。2026-11-30 竹内さんの決定「暗号化してサーバーにおく」。
//
// 列: toggl_api_token_enc（暗号文。lib/secret-box.ts）・toggl_api_token（前の平文）・toggl_workspace_id（数字。秘密ではない）。
// - 読む: 暗号文があれば復号して使う。無ければ前の平文を使う（移し替えの前の人・鍵をまだ入れていない環境）。
// - 書く: 鍵があれば暗号文を入れて、平文の列を空にする。鍵が無ければ書かない（"no-key"。呼ぶ側は今までの道で保存する）。
// - 移し替え: 環境変数 CREDENTIALS_ENC_MIGRATE=1 のときだけ、読んだついでに平文 → 暗号文へ移す。
//   **平文の列を空にすると、その人の古いデスクトップ版（0.2.29 まで。平文の列をじかに読む）と、Web 版の main（前のクラウド版）は
//   Toggl を読めなくなる。** 新しいデスクトップ版が行き渡ってから入れる。
// - 鍵・平文・暗号文をログに出さない。
// Supabase のクライアントは引数で受ける（利用者のセッションのもの。RLS の下で自分の行だけ触る）。next に依存しない（テストは同名の .test.ts）。
import { decryptSecret, encryptSecret, SecretBoxError, togglAad } from "./secret-box.ts"

export const ENC_MIGRATE_ENV = "CREDENTIALS_ENC_MIGRATE"

/** この部品が使う Supabase の口（@supabase/supabase-js のクライアントがそのまま合う） */
export interface SettingsDb {
  from(table: "user_settings"): any
}

export interface TogglCredentialsRead {
  apiToken?: string
  workspaceId?: string
  /** どこから読んだか */
  source: "enc" | "plain" | "none"
  /** 読み取りそのものが失敗した（未設定と混同しない） */
  queryFailed?: boolean
  /** 暗号文はあるが復号できなかった（鍵が無い・鍵が違う・壊れている）。未設定として扱わず、入れ直しを案内する */
  decryptFailed?: boolean
}

const COLUMNS = "toggl_api_token, toggl_api_token_enc, toggl_workspace_id"

export async function readTogglCredentials(db: SettingsDb, userId: string, key: Buffer | null, opts: { migrate?: boolean } = {}): Promise<TogglCredentialsRead> {
  const { data, error } = await db.from("user_settings").select(COLUMNS).eq("user_id", userId).limit(1)
  if (error) {
    console.error("Failed to read Toggl credentials from user_settings:", error.message)
    return { source: "none", queryFailed: true }
  }
  const row = Array.isArray(data) && data.length > 0 ? data[0] : null
  const workspaceId = row?.toggl_workspace_id != null && String(row.toggl_workspace_id) ? String(row.toggl_workspace_id) : undefined
  const enc = typeof row?.toggl_api_token_enc === "string" && row.toggl_api_token_enc ? row.toggl_api_token_enc : null
  const plain = typeof row?.toggl_api_token === "string" && row.toggl_api_token ? row.toggl_api_token : null

  if (enc) {
    if (!key) return { source: "enc", workspaceId, decryptFailed: true }
    try {
      return { source: "enc", apiToken: decryptSecret(enc, key, togglAad(userId)), workspaceId }
    } catch (e) {
      console.error("Failed to decrypt Toggl credentials:", e instanceof SecretBoxError ? e.reason : "unknown")
      return { source: "enc", workspaceId, decryptFailed: true }
    }
  }
  if (plain) {
    if (key && opts.migrate) {
      // 読んだついでに移す。失敗しても、いま読んだ平文で続ける（次に読むときにもう一度試す）
      const moved = await writeTogglCredentials(db, userId, key, plain, workspaceId ?? null)
      if (!moved.ok) console.error("Failed to migrate Toggl credentials:", moved.reason)
    }
    return { source: "plain", apiToken: plain, workspaceId }
  }
  return { source: "none", workspaceId }
}

export type TogglCredentialsWrite = { ok: true } | { ok: false; reason: "no-key" | "write-failed" | "no-row-written"; code?: string }

/**
 * 暗号化して保存する。apiToken が空ならつなぎを外す（3 つの列を空に）。行が無ければ作る。
 * 鍵が無いときは書かずに no-key（平文で書くかどうかは呼ぶ側が決める）
 */
export async function writeTogglCredentials(db: SettingsDb, userId: string, key: Buffer | null, apiToken: string, workspaceId: string | null): Promise<TogglCredentialsWrite> {
  const clearing = !apiToken
  if (!clearing && !key) return { ok: false, reason: "no-key" }
  const payload = {
    toggl_api_token_enc: clearing ? null : encryptSecret(apiToken, key!, togglAad(userId)),
    toggl_api_token: null,
    toggl_workspace_id: clearing ? null : workspaceId,
    updated_at: new Date().toISOString(),
  }
  const updated = await db.from("user_settings").update(payload).eq("user_id", userId).select("user_id")
  if (updated.error) return { ok: false, reason: "write-failed", code: updated.error.code }
  if (Array.isArray(updated.data) && updated.data.length > 0) return { ok: true }
  // 行がまだ無い（初めての保存）
  const inserted = await db.from("user_settings").insert({ user_id: userId, ...payload }).select("user_id")
  if (inserted.error) return { ok: false, reason: "write-failed", code: inserted.error.code }
  if (!Array.isArray(inserted.data) || inserted.data.length === 0) return { ok: false, reason: "no-row-written" }
  return { ok: true }
}

export const migrateEnabled = (env: Record<string, string | undefined> = process.env) => env[ENC_MIGRATE_ENV] === "1"
