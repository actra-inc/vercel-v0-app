import type { Metadata } from "next"
import Link from "next/link"
import { DownloadHero } from "@/components/download-hero"
import { SUPPORT_EMAIL } from "@/lib/support-info"
import { DOWNLOAD_FONT, FEEDBACK_URL, IOS_APP_STORE_URL, MAC_DOWNLOAD_URL, MAC_NOTARIZED, MAC_UPDATE_CHECK, MAC_VERSION, RELEASES_LIST_URL } from "@/lib/download-info"

// アルファの間は検索に出さない（URL は配る相手に伝える。2026-12-10 関口さんの決定）
export const metadata: Metadata = {
  title: "ダウンロード | FlowNudge",
  description: "FlowNudge の Mac 版と iPhone・iPad 版",
  robots: { index: false, follow: false },
}

export default function DownloadPage() {
  return (
    <div className="min-h-screen bg-white text-[#1c1c1c]" style={DOWNLOAD_FONT}>
      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between text-sm">
          <Link href="/" className="text-[#c46800] hover:underline">
            ← FlowNudge トップへ
          </Link>
          <Link href="/download/en" className="text-[#c46800] hover:underline">
            English
          </Link>
        </div>

        <h1 className="mt-8 text-3xl font-bold text-[#1c1c1c]">FlowNudge をダウンロード</h1>
        <p className="mt-3 text-[#484848] leading-relaxed">
          作業中の脱線に気づかせる、集中のためのアプリです。画面の解析は、お使いの Mac の中の AI で行います。撮った画面の画像は Mac の外に送りません。
        </p>

        <div className="mt-8">
          <DownloadHero lang="ja" />
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          <section className="rounded-lg border border-[#dcdcdc] p-5">
            <h2 className="text-lg font-semibold text-[#1c1c1c]">Mac 版</h2>
            <p className="mt-2 text-sm text-[#686868]">
              {MAC_VERSION}
              {MAC_NOTARIZED ? "" : "（試し配布の版）"}
            </p>
            <a href={MAC_DOWNLOAD_URL} className="mt-3 inline-block text-[#c46800] hover:underline">
              ダウンロード（.dmg）
            </a>
          </section>
          <section className="rounded-lg border border-[#dcdcdc] p-5">
            <h2 className="text-lg font-semibold text-[#1c1c1c]">iPhone・iPad 版</h2>
            {IOS_APP_STORE_URL ? (
              <a
                href={IOS_APP_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-[#c46800] hover:underline"
              >
                App Store で入手
              </a>
            ) : (
              <p className="mt-2 text-sm text-[#686868]">準備中です。</p>
            )}
          </section>
        </div>

        <div className="mt-12 space-y-8 text-[#484848] leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-[#1c1c1c] mb-3">動作環境（Mac 版）</h2>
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
            <h2 className="text-xl font-semibold text-[#1c1c1c] mb-3">インストール</h2>
            <ol className="list-decimal list-inside space-y-1">
              <li>ダウンロードした .dmg をダブルクリックします。</li>
              <li>開いた窓で、FlowNudge のアイコンを「Applications」フォルダへドラッグします。</li>
              <li>
                「アプリケーション」フォルダの FlowNudge を開きます。
                {MAC_NOTARIZED && "「インターネットからダウンロードされたアプリです。開いてもよろしいですか？」と出たら「開く」を押します。"}
              </li>
            </ol>
            {/* 公証つきの版に替えたあと: 試し配布の版から入れ替えた人だけ、許可とキーチェーンの確認が 1 回要る（デスクトップ版 docs/install-guide.md の「公証つきの版」） */}
            {MAC_NOTARIZED && (
              <div className="mt-4 p-4 bg-[#f6f6f6] border border-[#dcdcdc] rounded-lg text-sm space-y-2">
                <p className="font-semibold text-[#1c1c1c]">試し配布の版から入れ替えた方へ</p>
                <p>
                  この版は、Apple の確認（公証）を受けた版です。試し配布の版から入れ替えたときだけ、次の 2 つが 1 回要ります。次の版からは要りません。
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>画面収録・アクセシビリティの許可の出し直し：FlowNudge の設定の「権限」で、外れているものの「許可する」を押し、システム設定で FlowNudge をオンにします。</li>
                  <li>キーチェーンの確認：Mac のログインのパスワードを入れて「常に許可」を押します。</li>
                </ul>
              </div>
            )}
            {!MAC_NOTARIZED && (
              <div className="mt-4 p-4 bg-[#fffbe0] border border-[#ffd700] rounded-lg text-sm space-y-2">
                <p className="font-semibold text-[#1c1c1c]">はじめて開くとき（試し配布の版）</p>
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
            <h2 className="text-xl font-semibold text-[#1c1c1c] mb-3">はじめての設定</h2>
            <p>
              アプリの案内に従って、ログイン、画面収録・アクセシビリティ・オートメーション（ブラウザの URL を読むため）の許可、AI モデルのダウンロードを行います。作業ログの保存先（この Mac
              に保存／サーバーに保存）もここで選びます。お仕事で患者さん・お客さまの情報が画面に映る方は「この Mac に保存」をおすすめします。
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1c1c1c] mb-3">作業ログの保存先は選べます</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[28rem] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#dcdcdc] text-left text-[#1c1c1c]">
                    <th className="py-2 pr-3 font-semibold"></th>
                    <th className="py-2 pr-3 font-semibold">この Mac に保存</th>
                    <th className="py-2 font-semibold">サーバーに保存</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[#dcdcdc] align-top">
                    <td className="py-2 pr-3 text-[#1c1c1c]">作業ログの置き場所</td>
                    <td className="py-2 pr-3">この Mac の中だけ</td>
                    <td className="py-2">当社のサーバー（あなたと、運営者が技術的に見られる状態）</td>
                  </tr>
                  <tr className="border-b border-[#dcdcdc] align-top">
                    <td className="py-2 pr-3 text-[#1c1c1c]">Web のダッシュボード</td>
                    <td className="py-2 pr-3">使えません</td>
                    <td className="py-2">使えます</td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-2 pr-3 text-[#1c1c1c]">Mac を替えたとき</td>
                    <td className="py-2 pr-3">引き継がれません</td>
                    <td className="py-2">引き継がれます</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3">
              作業ログは、AI が画面を見て書く短い説明文（例：「資料作成」）と、使ったアプリ・サイトの名前です。説明文には、画面に映っていた人の名前や文書の題名などが入ることがあります。「サーバーに保存」では、これがサーバーに保存されます。お仕事で患者さん・お客さまの情報が画面に映る方は「この Mac に保存」を選んでください。保存先は、あとから設定で変えられます。
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1c1c1c] mb-3">Mac の外に送るもの・送らないもの</h2>
            <p className="font-semibold text-[#1c1c1c]">送らないもの</p>
            <ul className="mt-1 list-disc list-inside space-y-1">
              <li>撮った画面の画像</li>
              <li>ウィンドウの題名、表示していたページの URL 全体</li>
              <li>キーボードで打った内容</li>
            </ul>
            <p className="mt-4 font-semibold text-[#1c1c1c]">送るもの</p>
            <ul className="mt-1 list-disc list-inside space-y-1">
              <li>「サーバーに保存」を選んだ場合：作業ログ（上の説明文と、アプリ・サイトの名前）</li>
              <li>
                利用状況の数字（解析した回数と時間など。アカウントに結び付きます）。どのアプリやサイトを見たかは含みません。初期設定でオンで、設定で止められます。
              </li>
              <li>ログインと設定の情報（Google アカウントのメールアドレスなど）</li>
              <li>Google カレンダーへの書き込みをオンにした場合・計画で予定を動かした場合：作業の名前と時刻、動かした予定の時刻を、あなたのカレンダーへ</li>
              <li>Toggl と連携した場合：作業の名前と計測の時刻を Toggl へ。Toggl の API トークンは、当社のサーバーに保存します</li>
              <li>初回だけ：AI モデルの取得のため、Hugging Face へのファイルの要求（画面の情報は送りません）</li>
              {MAC_UPDATE_CHECK && (
                <li>1 日 1 回：新しい版があるかを確かめるため、GitHub へ最新の版の番号の問い合わせ（アカウントや記録の情報は送りません。設定で止められます）</li>
              )}
            </ul>
            <p className="mt-3 text-sm">
              くわしくは
              <Link href="/privacy" className="text-[#c46800] hover:underline">
                プライバシーポリシー
              </Link>
              をご覧ください。
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1c1c1c] mb-3">困ったとき・感想</h2>
            <p>「ここで分からなくなった」「これはいらない」が一番ありがたいです。短くてかまいません。</p>
            <div className="mt-3">
              {FEEDBACK_URL ? (
                <a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer" className="text-[#c46800] hover:underline">
                  不具合・感想を送る（フォーム）
                </a>
              ) : (
                <p className="text-sm text-[#686868]">フォームは準備中です。</p>
              )}
              <p className="mt-1 text-sm">
                {FEEDBACK_URL ? "メールでも受け付けます：" : "メールで受け付けます："}
                <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#c46800] hover:underline">
                  {SUPPORT_EMAIL}
                </a>
              </p>
            </div>
            <ul className="mt-3 list-disc list-inside space-y-1 text-sm">
              <li>
                Mac が重い → 設定の「端末内 AI」で「軽量」にします。それでも重いときは、同じ画面の「解析方法」を「画面を見ない（軽量）」にします（画面を撮らず、AI
                も動かしません）。使わない間は「解析停止」を押します。
              </li>
              <li>AI モデルの取得が止まった → もう一度「モデルを取得」を押すと、続きから取ります。</li>
              <li>
                許可したのに「未許可」のまま → 設定の「権限」で「許可する」を押し直し、システム設定に出た FlowNudge をオンにします。変わらなければ、FlowNudge
                を終了して、開き直します。
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1c1c1c] mb-3">やめるとき</h2>
            <ol className="list-decimal list-inside space-y-1">
              <li>FlowNudge の窓の右上の「ログアウト」を押します（この Mac に置いたログインの情報が消えます）。</li>
              <li>設定の「一般」の「ログイン時に起動」をオフにします。</li>
              <li>FlowNudge を終了し、「アプリケーション」フォルダの FlowNudge をゴミ箱に入れます。</li>
              <li>Mac の中の記録と AI モデル（数 GB）も消すときは、Finder の「移動」→「フォルダへ移動」で次の 3 つのフォルダを削除します。</li>
            </ol>
            <ul className="mt-2 space-y-1 text-sm">
              <li><code className="break-all rounded bg-[#f6f6f6] px-1.5 py-0.5">~/Library/Application Support/com.flownudge.desktop</code></li>
              <li><code className="break-all rounded bg-[#f6f6f6] px-1.5 py-0.5">~/Library/Caches/com.flownudge.desktop</code></li>
              <li><code className="break-all rounded bg-[#f6f6f6] px-1.5 py-0.5">~/Library/WebKit/com.flownudge.desktop</code></li>
            </ul>
            <p className="mt-3 text-sm">
              サーバーにある記録（「サーバーに保存」を選んでいた場合の作業ログ、設定、利用状況の数字）は、この手順では消えません。消したいときは、メール（
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#c46800] hover:underline">
                {SUPPORT_EMAIL}
              </a>
              ）で、「サーバーの記録を消したい」と、ログインに使ったメールアドレスを書いてお知らせください。
            </p>
          </section>

          <section className="text-sm text-[#686868] space-y-1 border-t border-[#dcdcdc] pt-6">
            <p>
              <a href={RELEASES_LIST_URL} target="_blank" rel="noopener noreferrer" className="text-[#c46800] hover:underline">
                すべての版と変更点・SHA-256
              </a>
            </p>
            <p>
              <Link href="/privacy" className="text-[#c46800] hover:underline">
                プライバシーポリシー
              </Link>
              {" ・ "}
              <Link href="/terms" className="text-[#c46800] hover:underline">
                利用規約
              </Link>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
