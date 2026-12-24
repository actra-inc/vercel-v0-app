import type { Metadata } from "next"
import Link from "next/link"
import { DownloadHero } from "@/components/download-hero"
import { SUPPORT_EMAIL } from "@/lib/support-info"
import { DOWNLOAD_FONT, FEEDBACK_URL, IOS_APP_STORE_URL, MAC_DOWNLOAD_URL, MAC_NOTARIZED, MAC_UPDATE_CHECK, MAC_VERSION, RELEASES_LIST_URL } from "@/lib/download-info"

// Not indexed during the alpha (the URL is shared with the people we invite).
export const metadata: Metadata = {
  title: "Download | FlowNudge",
  description: "FlowNudge for Mac and for iPhone and iPad",
  robots: { index: false, follow: false },
}

export default function DownloadPageEn() {
  return (
    <div className="min-h-screen bg-white text-[#1c1c1c]" style={DOWNLOAD_FONT}>
      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between text-sm">
          <Link href="/" className="text-[#c46800] hover:underline">
            ← Back to FlowNudge
          </Link>
          <Link href="/download" className="text-[#c46800] hover:underline">
            日本語
          </Link>
        </div>

        <h1 className="mt-8 text-3xl font-bold text-[#1c1c1c]">Download FlowNudge</h1>
        <p className="mt-3 text-[#484848] leading-relaxed">
          An app that helps you stay focused by noticing when you drift away from your work. Screen analysis is done by an AI on your
          Mac. Screen images are never sent off your Mac.
        </p>

        <div className="mt-8">
          <DownloadHero lang="en" />
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          <section className="rounded-lg border border-[#dcdcdc] p-5">
            <h2 className="text-lg font-semibold text-[#1c1c1c]">Mac</h2>
            <p className="mt-2 text-sm text-[#686868]">
              {MAC_VERSION}
              {MAC_NOTARIZED ? "" : " (trial build)"}
            </p>
            <a href={MAC_DOWNLOAD_URL} className="mt-3 inline-block text-[#c46800] hover:underline">
              Download (.dmg)
            </a>
          </section>
          <section className="rounded-lg border border-[#dcdcdc] p-5">
            <h2 className="text-lg font-semibold text-[#1c1c1c]">iPhone and iPad</h2>
            {IOS_APP_STORE_URL ? (
              <a
                href={IOS_APP_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-[#c46800] hover:underline"
              >
                Get it on the App Store
              </a>
            ) : (
              <p className="mt-2 text-sm text-[#686868]">Coming soon.</p>
            )}
          </section>
        </div>

        <div className="mt-12 space-y-8 text-[#484848] leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-[#1c1c1c] mb-3">Requirements (Mac)</h2>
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
            <h2 className="text-xl font-semibold text-[#1c1c1c] mb-3">Install</h2>
            <ol className="list-decimal list-inside space-y-1">
              <li>Double-click the downloaded .dmg.</li>
              <li>In the window that opens, drag the FlowNudge icon to the Applications folder.</li>
              <li>
                Open FlowNudge from the Applications folder.
                {MAC_NOTARIZED && " If macOS says it is an app downloaded from the Internet and asks whether to open it, press \"Open\"."}
              </li>
            </ol>
            {/* After switching to notarized builds: only people who replace a trial build need to re-allow permissions and confirm the Keychain prompt once (docs/install-guide.md in the desktop repository) */}
            {MAC_NOTARIZED && (
              <div className="mt-4 p-4 bg-[#f6f6f6] border border-[#dcdcdc] rounded-lg text-sm space-y-2">
                <p className="font-semibold text-[#1c1c1c]">If you are replacing a trial build</p>
                <p>
                  This build is notarized by Apple. Only when you replace a trial build with it, you need to do the following two things once. You
                  won&apos;t need them for later versions.
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>
                    Allow Screen Recording and Accessibility again: in FlowNudge, open Settings &gt; Permissions, press &quot;Allow&quot; for the
                    ones that are off, and turn on FlowNudge in System Settings.
                  </li>
                  <li>Keychain prompt: enter your Mac login password and press &quot;Always Allow&quot;.</li>
                </ul>
              </div>
            )}
            {!MAC_NOTARIZED && (
              <div className="mt-4 p-4 bg-[#fffbe0] border border-[#ffd700] rounded-lg text-sm space-y-2">
                <p className="font-semibold text-[#1c1c1c]">Opening it for the first time (trial build)</p>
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
            <h2 className="text-xl font-semibold text-[#1c1c1c] mb-3">First-time setup</h2>
            <p>
              Follow the steps in the app to sign in, allow Screen Recording, Accessibility, and Automation (to read browser URLs), and download the AI model. You also choose where
              work logs are kept (on this Mac or on the server). If information about patients or customers appears on your screen at work, we
              recommend &quot;Keep on this Mac&quot;.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1c1c1c] mb-3">You choose where work logs are kept</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[28rem] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#dcdcdc] text-left text-[#1c1c1c]">
                    <th className="py-2 pr-3 font-semibold"></th>
                    <th className="py-2 pr-3 font-semibold">Keep on this Mac</th>
                    <th className="py-2 font-semibold">Keep on the server</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[#dcdcdc] align-top">
                    <td className="py-2 pr-3 text-[#1c1c1c]">Where work logs are kept</td>
                    <td className="py-2 pr-3">Only on this Mac</td>
                    <td className="py-2">On our servers (you, and the operator can technically access them)</td>
                  </tr>
                  <tr className="border-b border-[#dcdcdc] align-top">
                    <td className="py-2 pr-3 text-[#1c1c1c]">Web dashboard</td>
                    <td className="py-2 pr-3">Not available</td>
                    <td className="py-2">Available</td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-2 pr-3 text-[#1c1c1c]">When you switch Macs</td>
                    <td className="py-2 pr-3">Not carried over</td>
                    <td className="py-2">Carried over</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3">
              A work log is a short description the AI writes after looking at your screen (for example, &quot;Writing a report&quot;) and the
              names of the apps and sites you used. The description may include names of people or document titles shown on your screen. With
              &quot;Keep on the server&quot;, this is stored on our servers. If information about patients or customers appears on your screen at
              work, choose &quot;Keep on this Mac&quot;. You can change this later in Settings.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1c1c1c] mb-3">What leaves your Mac and what doesn&apos;t</h2>
            <p className="font-semibold text-[#1c1c1c]">Never sent</p>
            <ul className="mt-1 list-disc list-inside space-y-1">
              <li>Screen images</li>
              <li>Window titles and full page URLs</li>
              <li>What you type</li>
            </ul>
            <p className="mt-4 font-semibold text-[#1c1c1c]">Sent</p>
            <ul className="mt-1 list-disc list-inside space-y-1">
              <li>If you choose &quot;Keep on the server&quot;: work logs (the descriptions above and app and site names)</li>
              <li>
                Usage figures (such as how many times and how long analysis ran; linked to your account). They don&apos;t include which apps or
                sites you used. On by default; you can turn this off in Settings.
              </li>
              <li>Sign-in and settings data (such as your Google account email address)</li>
              <li>If you turn on writing to Google Calendar, or move an event on the Plan timeline: task names and times, and the new time of the moved event, to your own calendar</li>
              <li>If you connect Toggl: task names and timer start and stop times, to Toggl. Your Toggl API token is stored on our server</li>
              <li>First time only: requests for the AI model files to Hugging Face (no screen information)</li>
              {MAC_UPDATE_CHECK && (
                <li>
                  Once a day: a request to GitHub for the latest version number, to check for a new version (no account or record information; you
                  can turn this off in Settings)
                </li>
              )}
            </ul>
            <p className="mt-3 text-sm">
              For details, see the{" "}
              <Link href="/privacy/en" className="text-[#c46800] hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1c1c1c] mb-3">Help and feedback</h2>
            <p>Tell us where you got stuck or what you don&apos;t need. Short notes are fine.</p>
            <div className="mt-3">
              {FEEDBACK_URL ? (
                <a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer" className="text-[#c46800] hover:underline">
                  Send a bug report or feedback (form)
                </a>
              ) : (
                <p className="text-sm text-[#686868]">The form is coming soon.</p>
              )}
              <p className="mt-1 text-sm">
                {FEEDBACK_URL ? "You can also email us: " : "Please email us: "}
                <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#c46800] hover:underline">
                  {SUPPORT_EMAIL}
                </a>
              </p>
            </div>
            <ul className="mt-3 list-disc list-inside space-y-1 text-sm">
              <li>
                Your Mac feels slow → In Settings &gt; On-device AI, choose &quot;Light&quot;. If it is still slow, set &quot;How to analyze&quot; on the
                same screen to &quot;Don&apos;t look at the screen (light)&quot; (no screen capture and no AI). Press &quot;Stop analysis&quot; while you
                are not using it.
              </li>
              <li>The AI model download stopped → Press &quot;Download model&quot; again; it continues from where it stopped.</li>
              <li>
                Still shows &quot;Not allowed&quot; after you allowed it → In Settings &gt; Permissions, press &quot;Allow&quot; again and turn on
                FlowNudge in System Settings. If nothing changes, quit FlowNudge and open it again.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#1c1c1c] mb-3">Uninstall</h2>
            <ol className="list-decimal list-inside space-y-1">
              <li>Press &quot;Log out&quot; at the top right of the FlowNudge window (this removes the sign-in data kept on this Mac).</li>
              <li>In Settings &gt; General, turn off &quot;Launch at login&quot;.</li>
              <li>Quit FlowNudge and move FlowNudge from the Applications folder to the Trash.</li>
              <li>
                To also delete the records on your Mac and the AI model (several GB), use Finder &gt; Go &gt; Go to Folder and delete these three
                folders:
              </li>
            </ol>
            <ul className="mt-2 space-y-1 text-sm">
              <li><code className="break-all rounded bg-[#f6f6f6] px-1.5 py-0.5">~/Library/Application Support/com.flownudge.desktop</code></li>
              <li><code className="break-all rounded bg-[#f6f6f6] px-1.5 py-0.5">~/Library/Caches/com.flownudge.desktop</code></li>
              <li><code className="break-all rounded bg-[#f6f6f6] px-1.5 py-0.5">~/Library/WebKit/com.flownudge.desktop</code></li>
            </ul>
            <p className="mt-3 text-sm">
              Records on the server (work logs if you chose &quot;Keep on the server&quot;, your settings, and usage figures) are not deleted by
              these steps. To have them deleted, email us at{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#c46800] hover:underline">
                {SUPPORT_EMAIL}
              </a>{" "}
              and tell us that you want your server records deleted, with the email address you signed in with.
            </p>
          </section>

          <section className="text-sm text-[#686868] space-y-1 border-t border-[#dcdcdc] pt-6">
            <p>
              <a href={RELEASES_LIST_URL} target="_blank" rel="noopener noreferrer" className="text-[#c46800] hover:underline">
                All versions, release notes and SHA-256
              </a>
            </p>
            <p>
              <Link href="/privacy/en" className="text-[#c46800] hover:underline">
                Privacy Policy
              </Link>
              {" · "}
              <Link href="/terms/en" className="text-[#c46800] hover:underline">
                Terms of Service
              </Link>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
