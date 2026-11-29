// 利用者から預かった資格情報（Toggl の API トークンなど）を、データベースに置く前に暗号化する（2026-11-30 竹内さんの決定
// 「暗号化してサーバーにおく」。デスクトップ版の docs/backlog.md 6-6）。
//
// - AES-256-GCM。鍵は Vercel の環境変数 CREDENTIALS_ENC_KEY（32 バイトを base64 にしたもの）。Supabase には置かない
//   （データベースだけが漏れても・管理画面を見ても読めない）。
// - 暗号文の形: "v1:<iv>:<tag>:<本体>"（それぞれ base64url）。v1 は鍵と方式の版（鍵を替えるときに v2 を足せるように）。
// - aad（付け足しの認証データ）に「何の・誰の」を入れる（例 "toggl:<user_id>"）。別の人の行・別の列に写しても復号できない。
// - 鍵・平文・暗号文をログに出さない。失敗は理由の記号だけを投げる。
// - サーバー側（API ルート）だけで使う。このファイルは node:crypto だけに依存する純粋な部品で、鍵は引数で受ける
//   （テストは lib/secret-box.test.ts。環境変数から鍵を読むのは keyFromEnv）。
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto"

export const ENC_KEY_ENV = "CREDENTIALS_ENC_KEY"
const VERSION = "v1"
const IV_BYTES = 12
const KEY_BYTES = 32

export type SecretBoxReason = "no-key" | "bad-key" | "bad-format" | "decrypt-failed"

export class SecretBoxError extends Error {
  readonly reason: SecretBoxReason
  constructor(reason: SecretBoxReason) {
    super(reason)
    this.name = "SecretBoxError"
    this.reason = reason
  }
}

/** base64（標準・url のどちらでも）の 32 バイトの鍵を読む。形が違えば bad-key */
export function parseKey(raw: string | undefined | null): Buffer {
  const text = (raw ?? "").trim()
  if (!text) throw new SecretBoxError("no-key")
  if (!/^[A-Za-z0-9+/_-]+={0,2}$/.test(text)) throw new SecretBoxError("bad-key")
  const key = Buffer.from(text.replace(/-/g, "+").replace(/_/g, "/"), "base64")
  if (key.length !== KEY_BYTES) throw new SecretBoxError("bad-key")
  return key
}

/** 環境変数の鍵。無ければ null（暗号化はまだ始めていない、の意味。呼ぶ側は今までどおり動かす） */
export function keyFromEnv(env: Record<string, string | undefined> = process.env): Buffer | null {
  const raw = env[ENC_KEY_ENV]
  if (!raw || !raw.trim()) return null
  return parseKey(raw)
}

export function encryptSecret(plain: string, key: Buffer, aad: string): string {
  const iv = randomBytes(IV_BYTES)
  const cipher = createCipheriv("aes-256-gcm", key, iv)
  cipher.setAAD(Buffer.from(aad, "utf8"))
  const body = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()])
  const tag = cipher.getAuthTag()
  return [VERSION, iv.toString("base64url"), tag.toString("base64url"), body.toString("base64url")].join(":")
}

export function decryptSecret(box: string, key: Buffer, aad: string): string {
  const parts = (box ?? "").split(":")
  if (parts.length !== 4 || parts[0] !== VERSION) throw new SecretBoxError("bad-format")
  const [iv, tag, body] = parts.slice(1).map((p) => Buffer.from(p, "base64url"))
  if (iv.length !== IV_BYTES || tag.length !== 16) throw new SecretBoxError("bad-format")
  try {
    const decipher = createDecipheriv("aes-256-gcm", key, iv)
    decipher.setAAD(Buffer.from(aad, "utf8"))
    decipher.setAuthTag(tag)
    return Buffer.concat([decipher.update(body), decipher.final()]).toString("utf8")
  } catch {
    // 鍵が違う・書き換えられた・別の人の行から写した
    throw new SecretBoxError("decrypt-failed")
  }
}

/** Toggl のトークンの aad（誰のものか） */
export const togglAad = (userId: string) => `toggl:${userId}`
