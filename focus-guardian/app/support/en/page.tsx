import type { Metadata } from "next"
import Link from "next/link"
import { DOWNLOAD_FONT, FEEDBACK_URL } from "@/lib/download-info"
import { SUPPORT_COMPANY, SUPPORT_EMAIL } from "@/lib/support-info"

// Support page (App Store Connect "Support URL"). English version of /support.
export const metadata: Metadata = {
  title: "Support | FlowNudge",
  description: "FlowNudge contact, FAQ and account deletion",
}

const linkClass = "text-[#c46800] hover:underline"

export default function SupportPageEn() {
  return (
    <div className="min-h-screen bg-white text-[#1c1c1c]" style={DOWNLOAD_FONT}>
      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between text-sm">
          <Link href="/" className={linkClass}>
            ← FlowNudge home
          </Link>
          <Link href="/support" className={linkClass}>
            日本語
          </Link>
        </div>

        <h1 className="mt-8 text-3xl font-bold">FlowNudge Support</h1>
        <p className="mt-3 text-[#484848] leading-relaxed">
          How to contact us about FlowNudge (Web, Mac, and iPhone and iPad), and answers to common questions.
        </p>

        <section className="mt-10">
          <h2 className="text-xl font-semibold mb-3">Contact</h2>
          <p className="text-[#484848] leading-relaxed">
            For problems, questions about using the app, requests about your personal data, or complaints, please email us. Writing from the email address you sign in with helps us confirm it is you.
          </p>
          <p className="mt-3">
            <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClass}>
              {SUPPORT_EMAIL}
            </a>
          </p>
          {FEEDBACK_URL ? (
            <p className="mt-3 text-[#484848]">
              You can also send feedback and requests through{" "}
              <a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
                this form
              </a>
              .
            </p>
          ) : null}
          <p className="mt-3 text-sm text-[#686868]">Operated by {SUPPORT_COMPANY.en}</p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold mb-3">Frequently asked questions</h2>
          <dl className="space-y-5 text-[#484848] leading-relaxed">
            <div>
              <dt className="font-semibold text-[#1c1c1c]">Are images of my screen sent anywhere?</dt>
              <dd className="mt-1">
                No. The Mac app analyzes your screen with AI that runs on your Mac, and does not send screen images, on-screen text, window titles or URLs off your Mac. See the{" "}
                <Link href="/download/en" className={linkClass}>
                  download page
                </Link>{" "}
                and the{" "}
                <Link href="/privacy/en" className={linkClass}>
                  Privacy Policy
                </Link>{" "}
                for details.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#1c1c1c]">Which Macs can run the Mac app?</dt>
              <dd className="mt-1">
                A Mac with Apple silicon (M1 or later) and macOS 15 or later. Installation and first-time setup are on the{" "}
                <Link href="/download/en" className={linkClass}>
                  download page
                </Link>
                .
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#1c1c1c]">The Mac app won&apos;t open.</dt>
              <dd className="mt-1">
                Trial builds have not yet been notarized by Apple. The first time you open the app, press &quot;Open Anyway&quot; in System Settings &gt; Privacy &amp; Security. The steps are under &quot;Install&quot; on the{" "}
                <Link href="/download/en" className={linkClass}>
                  download page
                </Link>
                .
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#1c1c1c]">How do I update?</dt>
              <dd className="mt-1">
                For the Mac app, quit FlowNudge, then replace it with the new .dmg from the download page. Your records and settings are kept. The iPhone and iPad app updates through the App Store.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#1c1c1c]">How do I stop using the Mac app?</dt>
              <dd className="mt-1">
                Follow &quot;Uninstall&quot; on the download page: sign out, then remove the app. We cannot delete the data stored on your Mac.
              </dd>
            </div>
          </dl>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold mb-3">Deleting your account and data</h2>
          <ul className="list-disc list-inside space-y-2 text-[#484848] leading-relaxed">
            <li>
              <strong>From the iPhone or iPad app:</strong> Request deletion from the account deletion option in the app&apos;s settings (&quot;アカウントを削除する&quot; in Japanese). We delete your data within 30 days of the request and let you know at the email address you sign in with.
            </li>
            <li>
              <strong>From the Mac app or the Web version:</strong> Email{" "}
              <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Account deletion request")}`} className={linkClass}>
                {SUPPORT_EMAIL}
              </a>{" "}
              from the email address you sign in with, saying you want your account deleted. After you reply to our confirmation email, we delete your data within 30 days and let you know.
            </li>
            <li>There is no fee. The data we delete, and how to delete data on your Mac, are listed in section 6 of the Privacy Policy.</li>
          </ul>
        </section>

        <section className="mt-10 border-t border-[#dcdcdc] pt-6 text-sm">
          <Link href="/privacy/en" className={linkClass}>
            Privacy Policy
          </Link>
          <span className="mx-2 text-[#686868]">·</span>
          <Link href="/terms/en" className={linkClass}>
            Terms of Service
          </Link>
          <span className="mx-2 text-[#686868]">·</span>
          <Link href="/download/en" className={linkClass}>
            Download
          </Link>
        </section>
      </div>
    </div>
  )
}
