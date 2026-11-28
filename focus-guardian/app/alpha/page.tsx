import type { Metadata } from "next"
import Link from "next/link"

// 招待制の α 版（macOS デスクトップ版）の案内ページ。ログイン不要。
// LINE などで送ったリンクからスマホで読まれる前提で、1 枚に短くまとめる。
// ダウンロードと感想フォームの URL は環境変数で渡す（未設定のときは「準備中」と出す）。
//   NEXT_PUBLIC_ALPHA_DMG_URL       … .dmg のダウンロード先
//   NEXT_PUBLIC_ALPHA_FEEDBACK_URL  … 不具合・感想の Google フォーム
//   NEXT_PUBLIC_ALPHA_VERSION       … 表示する版（例: 0.3.0）。任意
// このページに書いた「Mac の外に出るもの・出ないもの」は、配る版の実装とプライバシーポリシーに合わせること。

export const metadata: Metadata = {
  title: "FlowNudge α 版のご案内 | FlowNudge",
  description: "FlowNudge デスクトップ版（macOS）α 版の入れ方",
  // 招待した方だけに案内するページなので、検索に出さない
  robots: { index: false, follow: false },
}

const DMG_URL = process.env.NEXT_PUBLIC_ALPHA_DMG_URL ?? ""
const FEEDBACK_URL = process.env.NEXT_PUBLIC_ALPHA_FEEDBACK_URL ?? ""
const VERSION = process.env.NEXT_PUBLIC_ALPHA_VERSION ?? ""

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
        {n}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <div className="mt-1 space-y-2 text-gray-700">{children}</div>
      </div>
    </li>
  )
}

export default function AlphaPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-2xl px-5 py-10 sm:px-6 sm:py-12">
        {/* ヘッダー */}
        <div className="mb-8">
          <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            Alpha・招待制{VERSION ? `・${VERSION}` : ""}
          </span>
          <h1 className="mt-3 text-3xl font-bold text-gray-900">FlowNudge α 版へようこそ</h1>
          <p className="mt-4 leading-relaxed text-gray-700">
            FlowNudge は、作業中の「気づいたら別のことをしていた」をそっと教えてくれる Mac のアプリです。
            画面を見るのは<strong className="text-gray-900">あなたの Mac の中の AI だけ</strong>
            。画面の画像や中身が Mac の外に出ることはありません。
          </p>
        </div>

        <div className="space-y-10 leading-relaxed text-gray-700">
          {/* できること */}
          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">できること</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>予定の作業から外れたら、そっと知らせます（しつこく鳴らしません）</li>
              <li>今日なにに時間を使ったかを、自動でまとめます</li>
              <li>1 日の計画（タスクとカレンダー）を立てられます</li>
              <li>休憩のタイミングを知らせます</li>
            </ul>
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm">
              <p className="font-semibold text-gray-900">α 版について</p>
              <p className="mt-1">
                招待した方だけにお配りしている、作りかけの版です。動きや画面が変わることがあります。無料です。
              </p>
            </div>
          </section>

          {/* 必要な Mac */}
          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">必要な Mac</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong className="text-gray-900">M1 以降の Mac</strong>（Intel の Mac では動きません）
              </li>
              <li>macOS 15 以降</li>
              <li>メモリ 16GB 以上がおすすめ（8GB でも「軽量」の設定で動きます）</li>
              <li>空き容量 3〜5GB（AI のデータ用）</li>
              <li>Google アカウント（ログインに使います）</li>
            </ul>
            <p className="mt-3 text-sm text-gray-500">
              確かめ方：画面左上のアップルメニュー →「この Mac について」の「チップ」と「macOS」
            </p>
          </section>

          {/* 入れ方 */}
          <section>
            <h2 className="mb-1 text-xl font-semibold text-gray-900">入れ方</h2>
            <p className="mb-5 text-sm text-gray-500">
              10〜15 分ほど。最初に AI のデータを 1 回だけダウンロードするので、Wi‑Fi につないで Mac で開いてください。
            </p>
            <ol className="space-y-6">
              <Step n={1} title="ダウンロードする">
                {DMG_URL ? (
                  <a
                    href={DMG_URL}
                    className="inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                  >
                    FlowNudge をダウンロード（Mac 用）
                  </a>
                ) : (
                  <p className="rounded-lg bg-gray-100 px-4 py-3 text-sm text-gray-600">
                    ダウンロードは準備中です。招待した者からの連絡をお待ちください。
                  </p>
                )}
              </Step>
              <Step n={2} title="アプリケーションに入れる">
                <p>
                  ダウンロードしたファイルを開き、FlowNudge のアイコンを「Applications」フォルダへドラッグします。
                </p>
              </Step>
              <Step n={3} title="開く">
                <p>「アプリケーション」フォルダの FlowNudge を開きます。</p>
                <details className="rounded-lg border border-gray-200 p-3 text-sm">
                  <summary className="cursor-pointer font-medium text-gray-900">
                    「開発元を検証できないため開けません」と出たとき
                  </summary>
                  <ol className="mt-2 list-decimal space-y-1 pl-5">
                    <li>出た窓を閉じます。</li>
                    <li>
                      アップルメニュー →「システム設定」→「プライバシーとセキュリティ」を開きます。
                    </li>
                    <li>
                      下の方に出ている「<strong>このまま開く</strong>」を押し、もう一度 FlowNudge を開きます。
                    </li>
                  </ol>
                  <p className="mt-2 text-gray-500">最初の 1 回だけです。招待した者から受け取ったものにだけ行ってください。</p>
                </details>
              </Step>
              <Step n={4} title="画面の案内に沿って進める">
                <ul className="list-disc space-y-1 pl-5">
                  <li>Google でログイン</li>
                  <li>
                    3 つの許可（画面収録・アクセシビリティ・オートメーション）。「許可する」を押し、開いたシステム設定で
                    FlowNudge をオンにします
                  </li>
                  <li>AI のデータを取得（数分〜十数分。最初の 1 回だけ）</li>
                  <li>記録の保存先を選ぶ（下の表を見てください）</li>
                </ul>
                <p className="text-sm text-gray-500">
                  終わると、画面の上のメニューバーに FlowNudge のアイコンが出ます。ここから始めたり止めたりできます。
                </p>
              </Step>
            </ol>
          </section>

          {/* 保存先 */}
          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">記録の保存先は選べます</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[28rem] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-gray-300 text-left text-gray-900">
                    <th className="py-2 pr-3 font-semibold"></th>
                    <th className="py-2 pr-3 font-semibold">この Mac だけに保存</th>
                    <th className="py-2 font-semibold">サーバーにも保存</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-200 align-top">
                    <td className="py-2 pr-3 text-gray-900">記録を見られる人</td>
                    <td className="py-2 pr-3">あなただけ</td>
                    <td className="py-2">あなたと、運営者が技術的に見られる状態</td>
                  </tr>
                  <tr className="border-b border-gray-200 align-top">
                    <td className="py-2 pr-3 text-gray-900">Web のダッシュボード・週次メール</td>
                    <td className="py-2 pr-3">使えません</td>
                    <td className="py-2">使えます</td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-2 pr-3 text-gray-900">Mac を替えたとき</td>
                    <td className="py-2 pr-3">記録は引き継がれません</td>
                    <td className="py-2">引き継がれます</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3">
              どちらを選んでも、
              <strong className="text-gray-900">画面の画像・画面の文字・ウィンドウの題名・URL は Mac の外に出ません。</strong>
              あとから設定で変えられます。迷ったら「この Mac だけ」で大丈夫です。
            </p>
          </section>

          {/* 送っているもの */}
          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">Mac の外に送るもの</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                利用状況の数字（何回・何分使ったか、最初の設定がどこまで進んだか）。どのアプリやサイトを見たかは含みません。設定で止められます。
              </li>
              <li>
                「サーバーにも保存」を選んだ場合だけ、判定結果の文（例：「資料作成」）と、アプリ・サイトの名前。
              </li>
              <li>ログインと設定の情報（Google アカウントのメールアドレスなど）。</li>
            </ul>
            <p className="mt-3 text-sm">
              くわしくは{" "}
              <Link href="/privacy" className="text-blue-600 hover:underline">
                プライバシーポリシー
              </Link>
              {" "}と{" "}
              <Link href="/terms" className="text-blue-600 hover:underline">
                利用規約
              </Link>
              {" "}をご覧ください。
            </p>
          </section>

          {/* 感想 */}
          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">困ったとき・感想</h2>
            <p>「ここで分からなくなった」「これはいらない」が一番ありがたいです。短くてかまいません。</p>
            <div className="mt-4">
              {FEEDBACK_URL ? (
                <a
                  href={FEEDBACK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block rounded-lg border border-blue-600 px-5 py-3 font-semibold text-blue-600 hover:bg-blue-50"
                >
                  不具合・感想を送る（フォーム）
                </a>
              ) : (
                <p className="rounded-lg bg-gray-100 px-4 py-3 text-sm text-gray-600">
                  フォームは準備中です。招待した者に直接お知らせください。
                </p>
              )}
            </div>
            <div className="mt-5 space-y-2 text-sm">
              <p className="font-semibold text-gray-900">よくあること</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>Mac が重い → 設定の「端末内 AI」で「軽量」にします。使わない間は「解析停止」を押します。</li>
                <li>AI のデータの取得が止まった → もう一度「モデルを取得」を押すと、続きから取ります。</li>
                <li>許可したのに「未許可」のまま → FlowNudge を終了して、開き直します。</li>
              </ul>
            </div>
          </section>

          {/* やめるとき */}
          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">やめるとき</h2>
            <p>
              FlowNudge を終了し、「アプリケーション」フォルダから FlowNudge をゴミ箱に入れます。AI のデータ（数
              GB）と Mac の中の記録も消すときは、Finder の「移動」→「フォルダへ移動」で
              <code className="mx-1 break-all rounded bg-gray-100 px-1.5 py-0.5 text-sm">
                ~/Library/Application Support/com.flownudge.desktop
              </code>
              を開き、フォルダごと削除します。
            </p>
          </section>
        </div>

        <div className="mt-12 border-t border-gray-200 pt-6 text-sm text-gray-500">
          <p>株式会社Actra</p>
        </div>
      </div>
    </div>
  )
}
