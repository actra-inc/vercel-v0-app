import type { Metadata } from "next"
import Link from "next/link"
import { DownloadHero } from "@/components/download-hero"
import { IOS_APP_STORE_URL, MAC_DOWNLOAD_URL, MAC_NOTARIZED, MAC_VERSION, RELEASES_LIST_URL } from "@/lib/download-info"

// アルファの間は検索に出さない（URL は配る相手に伝える。2026-12-10 関口さんの決定）
export const metadata: Metadata = {
  title: "ダウンロード | FlowNudge",
  description: "FlowNudge の Mac 版と iPhone・iPad 版",
  robots: { index: false, follow: false },
}

export default function DownloadPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between text-sm">
          <Link href="/" className="text-blue-600 hover:underline">
            ← FlowNudge トップへ
          </Link>
          <Link href="/download/en" className="text-blue-600 hover:underline">
            English
          </Link>
        </div>

        <h1 className="mt-8 text-3xl font-bold text-gray-900">FlowNudge をダウンロード</h1>
        <p className="mt-3 text-gray-700 leading-relaxed">
          作業中の脱線に気づかせる、集中のためのアプリです。画面の解析は、お使いの Mac の中だけで行い、画面の画像や文字を外に送りません。
        </p>

        <div className="mt-8">
          <DownloadHero lang="ja" />
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          <section className="rounded-lg border border-gray-200 p-5">
            <h2 className="text-lg font-semibold text-gray-900">Mac 版</h2>
            <p className="mt-2 text-sm text-gray-600">
              {MAC_VERSION}
              {MAC_NOTARIZED ? "" : "（試し配布の版）"}
            </p>
            <a href={MAC_DOWNLOAD_URL} className="mt-3 inline-block text-blue-600 hover:underline">
              ダウンロード（.dmg）
            </a>
          </section>
          <section className="rounded-lg border border-gray-200 p-5">
            <h2 className="text-lg font-semibold text-gray-900">iPhone・iPad 版</h2>
            {IOS_APP_STORE_URL ? (
              <a
                href={IOS_APP_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-blue-600 hover:underline"
              >
                App Store で入手
              </a>
            ) : (
              <p className="mt-2 text-sm text-gray-600">準備中です。</p>
            )}
          </section>
        </div>

        <div className="mt-12 space-y-8 text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">動作環境（Mac 版）</h2>
            <ul className="list-disc list-inside space-y-1">
              <li>macOS 15 以降</li>
              <li>Apple シリコンの Mac（M1 以降）。Intel の Mac では動きません。</li>
              <li>メモリ 16GB 以上をおすすめします（8GB でも、軽量の設定なら動きます）。</li>
              <li>FlowNudge のアカウント（Google でログインします）</li>
              <li>
                初回に、判定に使う AI モデルを 1 回だけダウンロードします（軽量 約 1.6GB、標準 約 3.0GB、高精度 約
                5.8GB）。インターネットにつながった状態で始めてください。
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">インストール</h2>
            <ol className="list-decimal list-inside space-y-1">
              <li>ダウンロードした .dmg をダブルクリックします。</li>
              <li>開いた窓で、FlowNudge のアイコンを「Applications」フォルダへドラッグします。</li>
              <li>「アプリケーション」フォルダの FlowNudge を開きます。</li>
            </ol>
            {!MAC_NOTARIZED && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm space-y-2">
                <p className="font-semibold text-gray-900">はじめて開くとき（試し配布の版）</p>
                <p>
                  この版は、Apple の確認（公証）を受ける前の版です。はじめて開くと「開発元を検証できないため開けません」と出ます。次の手順で 1
                  回だけ許可してください。公証を受けた版に替わったら、この手順は要らなくなります。
                </p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>出てきた確認で「完了」を押して閉じます。</li>
                  <li>
                    システム設定 &gt; プライバシーとセキュリティ を開き、下のほうの「セキュリティ」に出る「"FlowNudge"
                    は開発元を確認できないため、使用がブロックされました」の横の「このまま開く」を押します。
                  </li>
                  <li>もう一度 FlowNudge を開き、出てきた確認で「このまま開く」を押します。</li>
                </ol>
                <p>新しい版に入れ替えたときも、同じ手順が 1 回要ります。キーチェーンの確認が出たら「常に許可」を押してください。</p>
              </div>
            )}
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">はじめての設定</h2>
            <p>
              アプリの案内に従って、ログイン、画面収録・アクセシビリティの許可、AI モデルのダウンロードを行います。作業ログの保存先（この Mac
              に保存／サーバーに保存）もここで選びます。お仕事で患者さん・お客さまの情報が画面に映る方は「この Mac に保存」をおすすめします。
            </p>
          </section>

          <section className="text-sm text-gray-600 space-y-1 border-t border-gray-200 pt-6">
            <p>
              <a href={RELEASES_LIST_URL} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                すべての版と変更点・SHA-256
              </a>
            </p>
            <p>
              <Link href="/privacy" className="text-blue-600 hover:underline">
                プライバシーポリシー
              </Link>
              {" ・ "}
              <Link href="/terms" className="text-blue-600 hover:underline">
                利用規約
              </Link>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
