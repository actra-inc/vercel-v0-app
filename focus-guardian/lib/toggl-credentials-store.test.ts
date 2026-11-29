import assert from "node:assert/strict"
import { randomBytes } from "node:crypto"
import { test } from "node:test"
import { decryptSecret, togglAad } from "./secret-box.ts"
import { migrateEnabled, readTogglCredentials, writeTogglCredentials, type SettingsDb } from "./toggl-credentials-store.ts"

type Row = Record<string, any>
/** user_settings の 1 つの表だけを持つ、偽の Supabase（select / update / insert を user_id で絞る） */
function fakeDb(rows: Row[], opts: { failSelect?: boolean; failUpdate?: boolean } = {}): SettingsDb & { rows: Row[] } {
  const api = {
    rows,
    from() {
      return {
        select() {
          return { eq: (_c: string, id: string) => ({ limit: async () => (opts.failSelect ? { data: null, error: { message: "boom" } } : { data: rows.filter((r) => r.user_id === id), error: null }) }) }
        },
        update(payload: Row) {
          return {
            eq: (_c: string, id: string) => ({
              select: async () => {
                if (opts.failUpdate) return { data: null, error: { code: "42501", message: "rls" } }
                const hit = rows.filter((r) => r.user_id === id)
                hit.forEach((r) => Object.assign(r, payload))
                return { data: hit.map((r) => ({ user_id: r.user_id })), error: null }
              },
            }),
          }
        },
        insert(row: Row) {
          return {
            select: async () => {
              rows.push({ ...row })
              return { data: [{ user_id: row.user_id }], error: null }
            },
          }
        },
      }
    },
  }
  return api
}

const key = randomBytes(32)
const TOKEN = "0123456789abcdef0123456789abcdef"

test("書く: 暗号文を入れて平文の列を空にする。読むと元のトークンが返る。データベースに平文は残らない", async () => {
  const db = fakeDb([{ user_id: "u1", toggl_api_token: TOKEN, toggl_workspace_id: "111" }])
  assert.deepEqual(await writeTogglCredentials(db, "u1", key, TOKEN, "222"), { ok: true })
  const row = db.rows[0]
  assert.equal(row.toggl_api_token, null)
  assert.equal(row.toggl_workspace_id, "222")
  assert.ok(!JSON.stringify(row).includes(TOKEN))
  assert.equal(decryptSecret(row.toggl_api_token_enc, key, togglAad("u1")), TOKEN)
  assert.deepEqual(await readTogglCredentials(db, "u1", key), { source: "enc", apiToken: TOKEN, workspaceId: "222" })
})

test("書く: 行が無ければ作る。空のトークンはつなぎを外す（鍵が無くても外せる）。鍵が無ければ書かずに no-key", async () => {
  const db = fakeDb([])
  assert.deepEqual(await writeTogglCredentials(db, "u1", key, TOKEN, "5"), { ok: true })
  assert.equal(db.rows.length, 1)
  assert.deepEqual(await writeTogglCredentials(db, "u1", null, TOKEN, "5"), { ok: false, reason: "no-key" })
  assert.deepEqual(await writeTogglCredentials(db, "u1", null, "", null), { ok: true })
  assert.deepEqual([db.rows[0].toggl_api_token_enc, db.rows[0].toggl_api_token, db.rows[0].toggl_workspace_id], [null, null, null])
  assert.deepEqual(await readTogglCredentials(db, "u1", key), { source: "none", workspaceId: undefined })
  const failing = fakeDb([{ user_id: "u1" }], { failUpdate: true })
  assert.deepEqual(await writeTogglCredentials(failing, "u1", key, TOKEN, "5"), { ok: false, reason: "write-failed", code: "42501" })
})

test("読む: 前の平文はそのまま使う。移し替えは migrate のときだけ（鍵があるとき）", async () => {
  const db = fakeDb([{ user_id: "u1", toggl_api_token: TOKEN, toggl_workspace_id: 111 }])
  assert.deepEqual(await readTogglCredentials(db, "u1", key), { source: "plain", apiToken: TOKEN, workspaceId: "111" })
  assert.equal(db.rows[0].toggl_api_token, TOKEN, "migrate でなければ触らない")
  assert.deepEqual(await readTogglCredentials(db, "u1", null, { migrate: true }), { source: "plain", apiToken: TOKEN, workspaceId: "111" })
  assert.equal(db.rows[0].toggl_api_token, TOKEN, "鍵が無ければ移さない")
  assert.deepEqual(await readTogglCredentials(db, "u1", key, { migrate: true }), { source: "plain", apiToken: TOKEN, workspaceId: "111" })
  assert.equal(db.rows[0].toggl_api_token, null)
  assert.deepEqual(await readTogglCredentials(db, "u1", key), { source: "enc", apiToken: TOKEN, workspaceId: "111" })
})

test("読む: 暗号文があるのに鍵が無い・鍵が違う・別の人の行は decryptFailed（未設定にしない・平文に戻らない）。読み取りの失敗は queryFailed", async () => {
  const db = fakeDb([{ user_id: "u1" }, { user_id: "u2" }])
  await writeTogglCredentials(db, "u1", key, TOKEN, "9")
  assert.deepEqual(await readTogglCredentials(db, "u1", null), { source: "enc", workspaceId: "9", decryptFailed: true })
  assert.deepEqual(await readTogglCredentials(db, "u1", randomBytes(32)), { source: "enc", workspaceId: "9", decryptFailed: true })
  db.rows[1].toggl_api_token_enc = db.rows[0].toggl_api_token_enc // 別の人の行へ写す
  assert.equal((await readTogglCredentials(db, "u2", key)).decryptFailed, true)
  assert.deepEqual(await readTogglCredentials(fakeDb([], { failSelect: true }), "u1", key), { source: "none", queryFailed: true })
})

test("migrateEnabled は CREDENTIALS_ENC_MIGRATE=1 のときだけ", () => {
  assert.equal(migrateEnabled({}), false)
  assert.equal(migrateEnabled({ CREDENTIALS_ENC_MIGRATE: "true" }), false)
  assert.equal(migrateEnabled({ CREDENTIALS_ENC_MIGRATE: "1" }), true)
})
