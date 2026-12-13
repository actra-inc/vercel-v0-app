import type { Metadata } from "next"
import Link from "next/link"
import { DOWNLOAD_FONT, FEEDBACK_URL } from "@/lib/download-info"
import { SUPPORT_COMPANY, SUPPORT_EMAIL } from "@/lib/support-info"

// サポートのページ（App Store Connect の「サポート URL」。2026-12-13）。
// 色と字体はダウンロードページ（/download）にそろえる。文はプライバシーポリシーの「6. ユーザーの権利」と実装に合わせる。
export const metadata: Metadata = {
  title: "サポート | FlowNudge",
  description: "FlowNudge のお問い合わせ先・よくある質問・アカウントの削除",
}

const linkClass = "text-[#c46800] hover:underline"

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-white text-[#1c1c1c]" style={DOWNLOAD_FONT}>
      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between text-sm">
          <Link href="/" className={linkClass}>
            ← FlowNudge トップへ
          </Link>
          <Link href="/support/en" className={linkClass}>
            English
          </Link>
        </div>

        <h1 className="mt-8 text-3xl font-bold">FlowNudge サポート</h1>
        <p className="mt-3 text-[#484848] leading-relaxed">
          FlowNudge（Web 版・Mac 版・iPhone・iPad 版）についてのお問い合わせ先と、よくある質問です。
        </p>

        <section className="mt-10">
          <h2 className="text-xl font-semibold mb-3">お問い合わせ</h2>
          <p className="text-[#484848] leading-relaxed">
            不具合・使い方のご質問・個人データについてのご請求・苦情は、次のメールアドレスへご連絡ください。ログインに使っているメールアドレスから送っていただくと、ご本人の確認が早く済みます。
          </p>
          <p className="mt-3">
            <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClass}>
              {SUPPORT_EMAIL}
            </a>
          </p>
          {FEEDBACK_URL ? (
            <p className="mt-3 text-[#484848]">
              感想・ご要望は、
              <a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
                フォーム
              </a>
              からも送れます。
            </p>
          ) : null}
          <p className="mt-3 text-sm text-[#686868]">運営：{SUPPORT_COMPANY.ja}</p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold mb-3">よくある質問</h2>
          <dl className="space-y-5 text-[#484848] leading-relaxed">
            <div>
              <dt className="font-semibold text-[#1c1c1c]">画面の画像は、外に送られますか？</dt>
              <dd className="mt-1">
                送りません。Mac 版は、画面の解析をお使いの Mac の中の AI で行い、撮った画面の画像・画面の文字・ウィンドウの題名・URL を Mac の外に送りません。詳しくは
                <Link href="/download" className={linkClass}>
                  ダウンロードのページ
                </Link>
                と
                <Link href="/privacy" className={linkClass}>
                  プライバシーポリシー
                </Link>
                をご覧ください。
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#1c1c1c]">Mac 版はどの Mac で使えますか？</dt>
              <dd className="mt-1">
                Apple シリコン（M1 以降）の Mac で、macOS 15 以降が必要です。入れ方とはじめての設定は
                <Link href="/download" className={linkClass}>
                  ダウンロードのページ
                </Link>
                にあります。
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#1c1c1c]">Mac 版が開けません。</dt>
              <dd className="mt-1">
                試し配布の版は、Apple の確認（公証）を受ける前の版です。はじめて開くときは、システム設定 &gt; プライバシーとセキュリティ の「このまま開く」を押してください。手順は
                <Link href="/download" className={linkClass}>
                  ダウンロードのページ
                </Link>
                の「インストール」にあります。
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#1c1c1c]">新しい版はどう入れますか？</dt>
              <dd className="mt-1">
                Mac 版は、FlowNudge を終了してから、ダウンロードのページの新しい .dmg で入れ替えます。記録と設定は残ります。iPhone・iPad 版は App Store から更新します。
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#1c1c1c]">Mac 版をやめるときは？</dt>
              <dd className="mt-1">
                ダウンロードのページの「やめるとき」の手順で、ログアウトしてから Mac 版を削除してください。お使いの Mac の中の記録は、当社では削除できません。
              </dd>
            </div>
          </dl>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold mb-3">アカウントとデータの削除</h2>
          <ul className="list-disc list-inside space-y-2 text-[#484848] leading-relaxed">
            <li>
              <strong>iPhone・iPad 版から：</strong> アプリの設定の「アカウントを削除する」から削除を依頼できます。依頼を受けてから 30 日以内に削除し、完了をログインに使っているメールアドレスにお知らせします。
            </li>
            <li>
              <strong>Mac 版・Web 版から：</strong> ログインに使っているメールアドレスから、
              <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("アカウントの削除を希望")}`} className={linkClass}>
                {SUPPORT_EMAIL}
              </a>
              へ「アカウントの削除を希望」とご連絡ください。ご本人の確認のメールにご返信いただいてから 30 日以内に削除し、完了をお知らせします。
            </li>
            <li>手数料はかかりません。削除するデータの一覧と、Mac の中のデータの消し方は、プライバシーポリシーの「6. ユーザーの権利」に記載しています。</li>
          </ul>
        </section>

        <section className="mt-10 border-t border-[#dcdcdc] pt-6 text-sm">
          <Link href="/privacy" className={linkClass}>
            プライバシーポリシー
          </Link>
          <span className="mx-2 text-[#686868]">·</span>
          <Link href="/terms" className={linkClass}>
            利用規約
          </Link>
          <span className="mx-2 text-[#686868]">·</span>
          <Link href="/download" className={linkClass}>
            ダウンロード
          </Link>
        </section>
      </div>
    </div>
  )
}
