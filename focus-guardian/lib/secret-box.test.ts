import assert from "node:assert/strict"
import { randomBytes } from "node:crypto"
import { test } from "node:test"
import { decryptSecret, encryptSecret, keyFromEnv, parseKey, SecretBoxError, togglAad } from "./secret-box.ts"

const key = randomBytes(32)
const reason = (fn: () => unknown) => {
  try {
    fn()
  } catch (e) {
    return e instanceof SecretBoxError ? e.reason : `other:${String(e)}`
  }
  return "no-throw"
}

test("暗号化して復号すると元に戻る。暗号文に平文は含まれず、毎回違う", () => {
  const token = "abcdef0123456789abcdef0123456789"
  const a = encryptSecret(token, key, togglAad("u1"))
  const b = encryptSecret(token, key, togglAad("u1"))
  assert.equal(decryptSecret(a, key, togglAad("u1")), token)
  assert.notEqual(a, b)
  assert.ok(!a.includes(token))
  assert.match(a, /^v1:[\w-]+:[\w-]+:[\w-]+$/)
})

test("別の人の aad・別の鍵・書き換えた暗号文では復号できない", () => {
  const box = encryptSecret("secret-token-1234", key, togglAad("u1"))
  assert.equal(reason(() => decryptSecret(box, key, togglAad("u2"))), "decrypt-failed")
  assert.equal(reason(() => decryptSecret(box, randomBytes(32), togglAad("u1"))), "decrypt-failed")
  const parts = box.split(":")
  const body = Buffer.from(parts[3], "base64url")
  body[0] ^= 1
  assert.equal(reason(() => decryptSecret([...parts.slice(0, 3), body.toString("base64url")].join(":"), key, togglAad("u1"))), "decrypt-failed")
})

test("形の違う暗号文は bad-format", () => {
  for (const bad of ["", "plain-token", "v2:a:b:c", "v1:a:b", "v1:AAAA:AAAA:AAAA"]) assert.equal(reason(() => decryptSecret(bad, key, "x")), "bad-format", bad)
})

test("鍵: base64 の 32 バイトだけを受ける。環境変数が無ければ null（まだ暗号化しない）", () => {
  assert.equal(parseKey(key.toString("base64")).equals(key), true)
  assert.equal(parseKey(key.toString("base64url")).equals(key), true)
  assert.equal(reason(() => parseKey("")), "no-key")
  assert.equal(reason(() => parseKey("short")), "bad-key")
  assert.equal(reason(() => parseKey(randomBytes(16).toString("base64"))), "bad-key")
  assert.equal(reason(() => parseKey("not base64 !!")), "bad-key")
  assert.equal(keyFromEnv({}), null)
  assert.equal(keyFromEnv({ CREDENTIALS_ENC_KEY: "  " }), null)
  assert.equal(keyFromEnv({ CREDENTIALS_ENC_KEY: key.toString("base64") })?.equals(key), true)
  assert.equal(reason(() => keyFromEnv({ CREDENTIALS_ENC_KEY: "bad" })), "bad-key")
})
