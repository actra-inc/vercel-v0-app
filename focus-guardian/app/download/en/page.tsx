import type { Metadata } from "next"
import Link from "next/link"
import { DownloadHero } from "@/components/download-hero"
import { IOS_APP_STORE_URL, MAC_DOWNLOAD_URL, MAC_NOTARIZED, MAC_VERSION, RELEASES_LIST_URL } from "@/lib/download-info"

// Not indexed during the alpha (the URL is shared with the people we invite).
export const metadata: Metadata = {
  title: "Download | FlowNudge",
  description: "FlowNudge for Mac and for iPhone and iPad",
  robots: { index: false, follow: false },
}

export default function DownloadPageEn() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between text-sm">
          <Link href="/" className="text-blue-600 hover:underline">
            ← Back to FlowNudge
          </Link>
          <Link href="/download" className="text-blue-600 hover:underline">
            日本語
          </Link>
        </div>

        <h1 className="mt-8 text-3xl font-bold text-gray-900">Download FlowNudge</h1>
        <p className="mt-3 text-gray-700 leading-relaxed">
          An app that helps you stay focused by noticing when you drift away from your work. Screen analysis runs only on your Mac;
          screen images and on-screen text are never sent out.
        </p>

        <div className="mt-8">
          <DownloadHero lang="en" />
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          <section className="rounded-lg border border-gray-200 p-5">
            <h2 className="text-lg font-semibold text-gray-900">Mac</h2>
            <p className="mt-2 text-sm text-gray-600">
              {MAC_VERSION}
              {MAC_NOTARIZED ? "" : " (trial build)"}
            </p>
            <a href={MAC_DOWNLOAD_URL} className="mt-3 inline-block text-blue-600 hover:underline">
              Download (.dmg)
            </a>
          </section>
          <section className="rounded-lg border border-gray-200 p-5">
            <h2 className="text-lg font-semibold text-gray-900">iPhone and iPad</h2>
            {IOS_APP_STORE_URL ? (
              <a
                href={IOS_APP_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-blue-600 hover:underline"
              >
                Get it on the App Store
              </a>
            ) : (
              <p className="mt-2 text-sm text-gray-600">Coming soon.</p>
            )}
          </section>
        </div>

        <div className="mt-12 space-y-8 text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Requirements (Mac)</h2>
            <ul className="list-disc list-inside space-y-1">
              <li>macOS 15 or later</li>
              <li>A Mac with Apple silicon (M1 or later). It does not run on Intel Macs.</li>
              <li>16 GB of memory or more is recommended (8 GB works with the Light setting).</li>
              <li>A FlowNudge account (sign in with Google)</li>
              <li>
                On first use, the AI model used for analysis is downloaded once (Light about 1.6 GB, Standard about 3.0 GB, High accuracy about
                5.8 GB). Please start while connected to the internet.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Install</h2>
            <ol className="list-decimal list-inside space-y-1">
              <li>Double-click the downloaded .dmg.</li>
              <li>In the window that opens, drag the FlowNudge icon to the Applications folder.</li>
              <li>Open FlowNudge from the Applications folder.</li>
            </ol>
            {!MAC_NOTARIZED && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm space-y-2">
                <p className="font-semibold text-gray-900">Opening it for the first time (trial build)</p>
                <p>
                  This build has not yet been notarized by Apple, so the first time you open it, macOS says it cannot verify the developer. Allow
                  it once as follows. Once notarized builds are available, this step will no longer be needed.
                </p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Press &quot;Done&quot; to close the message.</li>
                  <li>
                    Open System Settings &gt; Privacy &amp; Security, and in the Security section near the bottom, press &quot;Open Anyway&quot;
                    next to the message that &quot;FlowNudge&quot; was blocked.
                  </li>
                  <li>Open FlowNudge again and press &quot;Open Anyway&quot; in the message that appears.</li>
                </ol>
                <p>You need to do this once again after replacing the app with a new version. If a Keychain prompt appears, press &quot;Always Allow&quot;.</p>
              </div>
            )}
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">First-time setup</h2>
            <p>
              Follow the steps in the app to sign in, allow Screen Recording and Accessibility, and download the AI model. You also choose where
              work logs are kept (on this Mac or on the server). If information about patients or customers appears on your screen at work, we
              recommend &quot;Keep on this Mac&quot;.
            </p>
          </section>

          <section className="text-sm text-gray-600 space-y-1 border-t border-gray-200 pt-6">
            <p>
              <a href={RELEASES_LIST_URL} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                All versions, release notes and SHA-256
              </a>
            </p>
            <p>
              <Link href="/privacy/en" className="text-blue-600 hover:underline">
                Privacy Policy
              </Link>
              {" · "}
              <Link href="/terms/en" className="text-blue-600 hover:underline">
                Terms of Service
              </Link>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
