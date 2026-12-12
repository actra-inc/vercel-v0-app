// ダウンロードページ（/download・/download/en）に出す版とリンク。
// .dmg は配布用の公開リポジトリ actra-inc/flownudge-releases の GitHub Releases に置く。
// ボタンは「最新の Release の、決まった名前のファイル」を指すので、版を上げてもこの URL は変わらない
// （Release に Pre-release の印を付けると latest から外れるので付けない）。版を上げたら MAC_VERSION だけ直す。

export const RELEASES_REPO_URL = "https://github.com/actra-inc/flownudge-releases"

/** 最新の Mac 版（.dmg）。Release ごとに FlowNudge-mac.dmg という名前でも置く */
export const MAC_DOWNLOAD_URL = `${RELEASES_REPO_URL}/releases/latest/download/FlowNudge-mac.dmg`

/** すべての版（変わったこと・SHA-256 は各 Release の本文に書く） */
export const RELEASES_LIST_URL = `${RELEASES_REPO_URL}/releases`

/** いま配っている Mac 版の版 */
export const MAC_VERSION = "0.2.43"

/** 公証つきの版か（false のあいだは、はじめて開くときの手順をページに出す。true にすると、試し配布の版から入れ替えた人への案内に替わる） */
export const MAC_NOTARIZED = false

/**
 * いま配っている Mac 版に「新しい版があります」の知らせ（1 日 1 回、GitHub から最新の版の番号だけを読む）が入っているか。
 * 0.2.43 には入っていない。入った版を配るときに、MAC_VERSION と一緒に true にする（ページの「送るもの」に 1 行出る）
 */
export const MAC_UPDATE_CHECK = false

/** iPhone・iPad 版のリンク（App Store。配布が始まるまでは null で「準備中」と出す） */
export const IOS_APP_STORE_URL: string | null = null

/** 不具合・感想の Google フォーム（Vercel の環境変数。/alpha のときと同じ名前。未設定なら「準備中」と出す） */
export const FEEDBACK_URL = process.env.NEXT_PUBLIC_ALPHA_FEEDBACK_URL ?? ""

/**
 * ダウンロードページの色と字体は、デスクトップ版（flownudge-desktop の tailwind.config.ts・src/styles.css）にそろえる（2026-12-10 関口さん）。
 * 白い地・墨の文字 #1c1c1c・基本の色 #ffd700（ダウンロードのボタン。地に載せる文字は墨）・青みのない灰色（線 #dcdcdc・薄い面 #f6f6f6・
 * 説明の文字 #484848／#686868）・リンクはアクセントのオレンジの読める濃さ #c46800。色はページの中にクラスで直書きしている
 */
export const DOWNLOAD_FONT = {
  fontFamily: '-apple-system, BlinkMacSystemFont, "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Segoe UI", sans-serif',
} as const

export type Platform = "mac" | "ios" | "other"

/** ブラウザの情報から端末の種類を決める（純関数）。iPad の Safari は Mac と名乗ることがあるので、触れる画面なら iOS とみなす */
export function detectPlatform(userAgent: string, maxTouchPoints: number): Platform {
  if (/iPhone|iPad|iPod/.test(userAgent)) return "ios"
  if (/Macintosh|Mac OS X/.test(userAgent)) return maxTouchPoints > 1 ? "ios" : "mac"
  return "other"
}
