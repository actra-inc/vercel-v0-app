import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/server-auth"
import { last7DaysRange, safeTimeZone } from "@/lib/log-stats"
import {
  buildWeeklyDigest,
  buildSubject,
  buildEmailHtml,
  buildSlackText,
  sendWeeklyEmail,
  sendWeeklySlack,
  isValidSlackWebhookUrl,
  normalizeReportLanguage,
} from "@/lib/weekly-report"
import { decideTestSend, TEST_LOG_KEY } from "@/lib/weekly-report-limit"

// 実行時間の上限（秒）。vercel.json の functions グロブは App Router の出力パスに
// 一致しない可能性があるため、Next.js 公式のルートセグメント設定で明示する
// （集計と配信の待ちが既定上限を超えてタイムアウトしないように）
export const maxDuration = 30

// テスト送信: 本人のセッション（RLS）で直近7日ぶんを集計し、
// 設定どおりのチャネルへ即時配信する。service role は使わない。
// 1 人あたりの回数の上限は lib/weekly-report-limit.ts（控えは本人の weekly_report に持つ）
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

export async function POST(request: Request) {
  const { user, supabase } = await getAuthenticatedUser()
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  }
  // メールアドレスの確認が済んでいない人には送らない
  if (!user.email_confirmed_at) {
    return NextResponse.json({ error: "email_unconfirmed" }, { status: 403 })
  }

  const { data: settings, error } = await supabase
    .from("user_settings")
    .select("capture_interval, weekly_report")
    .eq("user_id", user.id)
    .maybeSingle()
  if (error) {
    return NextResponse.json({ error: "settings_fetch_failed" }, { status: 503 })
  }

  const rawWr = (settings?.weekly_report ?? {}) as Record<string, unknown>
  const wr = rawWr as {
    channel?: string
    slackWebhookUrl?: string
    timezone?: string
    language?: string
  }
  const channel = wr.channel === "slack" || wr.channel === "both" ? wr.channel : "email"
  const tz = safeTimeZone(wr.timezone)

  // 本文の言語: リクエストで指定された今のUI言語を優先し、無ければ保存値（既定は日本語）
  let requestedLanguage: unknown
  try {
    requestedLanguage = (await request.json())?.language
  } catch {
    requestedLanguage = undefined
  }
  const lang =
    requestedLanguage === "ja" || requestedLanguage === "en"
      ? requestedLanguage
      : normalizeReportLanguage(wr.language)

  const now = new Date()

  // 回数の上限。送る前に控えを保存する（保存できなければ送らない）
  const decision = decideTestSend(rawWr[TEST_LOG_KEY], now.getTime())
  if (!decision.ok) {
    return NextResponse.json({ error: decision.error }, { status: 429 })
  }
  const { data: saved, error: saveError } = await supabase
    .from("user_settings")
    .update({ weekly_report: { ...rawWr, [TEST_LOG_KEY]: decision.nextLog } })
    .eq("user_id", user.id)
    .select("user_id")
  if (saveError || !saved || saved.length === 0) {
    return NextResponse.json({ error: "settings_save_failed" }, { status: 503 })
  }

  const range = last7DaysRange(now, tz)
  const prevRange = last7DaysRange(new Date(now.getTime() - WEEK_MS), tz)

  let digest
  try {
    digest = await buildWeeklyDigest(supabase, user.id, settings ?? {}, range, prevRange, lang)
  } catch (e) {
    console.error("Weekly digest build failed:", e instanceof Error ? e.message : e)
    return NextResponse.json({ error: "digest_failed" }, { status: 500 })
  }

  const result: { emailSent: boolean; slackSent: boolean; errors: string[] } = {
    emailSent: false,
    slackSent: false,
    errors: [],
  }

  if (channel === "email" || channel === "both") {
    const r = await sendWeeklyEmail(user.email ?? "", buildSubject(digest), buildEmailHtml(digest))
    result.emailSent = r.ok
    if (!r.ok) result.errors.push(r.reason === "missing_api_key" ? "no_email_key" : "email_failed")
  }
  if (channel === "slack" || channel === "both") {
    if (!isValidSlackWebhookUrl(wr.slackWebhookUrl)) {
      result.errors.push("no_slack_url")
    } else {
      const r = await sendWeeklySlack(wr.slackWebhookUrl, buildSlackText(digest))
      result.slackSent = r.ok
      if (!r.ok) result.errors.push("slack_failed")
    }
  }

  return NextResponse.json(result)
}
