import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Terms of Service | FlowNudge",
  description: "FlowNudge Terms of Service",
}

export default function TermsEnPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-10">
          <Link href="/" className="text-sm text-blue-600 hover:underline">
            ← Back to FlowNudge
          </Link>
          <h1 className="mt-4 text-3xl font-bold text-gray-900">Terms of Service</h1>
          <p className="mt-2 text-sm text-gray-500">Last updated: October 3, 2026</p>
        </div>

        <div className="space-y-8 text-gray-700 leading-relaxed">
          {/* Article 1 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Article 1 (General Provisions)</h2>
            <p>
              These Terms of Service (the "Terms") govern the use of "FlowNudge" (the "Service") provided by
              Actra Inc. (the "Company"). By accessing or using the Service, you (the "User") agree to be
              bound by these Terms.
            </p>
          </section>

          {/* Article 2 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Article 2 (Service Overview)</h2>
            <p>The Service provides the following features:</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>Authentication and login via Google account</li>
              <li>Fetching and displaying today's events from Google Calendar</li>
              <li>Fetching and displaying tracked time via Toggl Track integration</li>
              <li>Detecting off-task behavior through on-device screen analysis (browser built-in AI) and sending notifications</li>
              <li>Recording and managing work logs</li>
              <li>Optional weekly report delivery summarizing your work logs (email or Slack)</li>
              <li>On-device screen analysis (by an AI running on your device) and on-device recording of time spent per app and site, through the macOS desktop application (the "Desktop version")</li>
            </ul>
          </section>

          {/* Article 3 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Article 3 (Eligibility)</h2>
            <ol className="list-decimal list-inside space-y-2">
              <li>The Service is available to individuals or entities who agree to these Terms.</li>
              <li>
                Minors must obtain consent from a parent or legal guardian before using the Service.
              </li>
              <li>
                The Company may restrict or suspend a User's access without prior notice if the User is
                found to:
                <ul className="mt-2 ml-6 list-disc space-y-1">
                  <li>Violate these Terms</li>
                  <li>Engage in fraudulent or unauthorized access</li>
                  <li>Otherwise act in a manner the Company deems inappropriate</li>
                </ul>
              </li>
            </ol>
          </section>

          {/* Article 4 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Article 4 (Google Account and Apple ID Integration)</h2>
            <p className="mb-3">You can sign in to the Service with a Google account or with an Apple ID ("Sign in with Apple"). These Terms apply in the same way whichever you use. Google Calendar integration is available only when you connect a Google account.</p>
            <ol className="list-decimal list-inside space-y-2">
              <li>
                The Service integrates with the User's Google account via Google OAuth 2.0. The following
                permissions are requested:
                <ul className="mt-2 ml-6 list-disc space-y-1">
                  <li>
                    <strong>Google account basic profile</strong> (name, email address, profile picture):
                    used for login identification and on-screen display.
                  </li>
                  <li>
                    <strong>Google Calendar read access</strong> (event title, start/end time,
                    description): used to fetch today's schedule for task planning display.
                  </li>
                  <li>Creating, changing and deleting Google Calendar events (only in the Desktop version, when you turn this on in Settings or when you move an event on the Planner timeline yourself): used to write planned tasks and tracked records as events, and to change the time of events you move.</li>
                  <li>The Desktop version reads the Google calendars you select in Settings (only your primary calendar by default). If you choose Google Calendar as the source of your current task, we read events within the next 8 hours (event title, start and end time, etc.) and use the event in progress as your current task for screen analysis, on your device. If you turn on the "Planner" feature, we also read and show the events in the days or week shown on the planner's timeline (including past days). Events are created, changed or deleted only through features you turn on in Settings (adding planned blocks or tracked records to Google Calendar; off by default) and when you move an event on the planner timeline yourself (Article 6-2, [TO CONFIRM: items 7 and 8; items 9 and 10 in the consolidated Article 6-2 of the 12-09 draft]).</li>
                </ul>
              </li>
              <li>
                Google data accessed by the Service is used solely for the purposes described above. The
                Company will never sell, share with third parties, or use this data for advertising
                purposes.
              </li>
              <li>The Web version only reads Google Calendar. The Desktop version creates, changes or deletes calendar events only in the cases set out in Article 6-2, items 9 and 10.</li>
              <li>
                Users may revoke the Service's access at any time from the{" "}
                <a
                  href="https://myaccount.google.com/permissions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Google Account Permissions page
                </a>
                . Upon revocation, the Service stops fetching your Google Calendar events. Account information
                already stored by the Company (name, email address, etc.) is deleted through the account deletion
                procedure described in the Privacy Policy.
              </li>
              <li>
                The Company's use of Google data complies with the{" "}
                <a
                  href="https://developers.google.com/terms/api-services-user-data-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Google API Services User Data Policy
                </a>
                , including the Limited Use requirements.
              </li>
            </ol>
          </section>

          {/* Article 5 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Article 5 (Toggl Track Integration)</h2>
            <ol className="list-decimal list-inside space-y-2">
              <li>
                The Service uses a Toggl Track API token and workspace ID voluntarily provided by the User
                to retrieve current time-tracking records.
              </li>
              <li>
                Your Toggl Track API token is encrypted on our server and stored, together with your workspace ID, in our database (Supabase) with row-level security (RLS) applied, in a form accessible only to you. The Desktop version also stores the API token in your Mac's Keychain. Only in
                environments where this database storage is unavailable do we temporarily keep a copy in the
                User's browser local storage so that the integration keeps working.
              </li>
              <li>
                Toggl Track integration is optional. The core features of the Service remain available
                without it.
              </li>
              <li>In the Desktop version, if you choose Toggl Track as the source of your current task, the app queries the Toggl Track API directly from your device to fetch your running time entry, the list of your time entries from the last 7 days, and your projects. At your request, it may start, stop, edit or delete Toggl Track time entries. Your API token is encrypted on our server and stored in your account, and the Desktop version also stores it in your Mac's Keychain.</li>
            </ol>
          </section>

          {/* Article 6 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Article 6 (Screen Analysis Feature)</h2>
            <ol className="list-decimal list-inside space-y-2">
              <li>
                The distraction-detection feature analyzes a screenshot captured through the User's own action,
                together with the User's configured "current task", on the User's device using the AI model built
                into the User's browser (Google Chrome).
              </li>
              <li>
                Screenshots and screen content are never sent to the Company's servers or to any external AI
                service. The Company stores only the resulting text (activity name, category, focus score,
                application names, and a short summary), uses it solely to provide the Service's features, and
                never shares it with third parties.
              </li>
              <li>
                This feature requires an environment that supports the browser's built-in AI (desktop Google
                Chrome and sufficient device capability). The feature is unavailable in unsupported environments.
              </li>
            </ol>
          </section>

          {/* Article 6-2 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Article 6-2 (Desktop Version)</h2>
            <ol className="list-decimal list-inside space-y-2">
              <li>While you have analysis running, the Desktop version periodically captures images of your screen, the name and window title of the frontmost app, the URL of the page shown in your browser, and your idle time, and analyzes them on your device using an AI runtime running on your Mac (the AI runtime built into the Desktop version (llama.cpp), or Ollama if you have installed it). Images, screen content, window titles and URLs are never sent to our servers or to any external AI service. Temporary image files are deleted after each analysis. So that you can review them in the app, the latest screen and the screens of the 30 most recent work logs are kept in the app's memory only, and cleared when you quit the app, sign out, or turn off the display in Settings.</li>
              <li>To record time spent per app and site, the Desktop version stores the time, app name, site host name and window title (unless you turn this off) on your Mac. These records are kept for 90 days by default and are deleted automatically after that. Timer time entries and projects, daily reports and Plan tasks are also stored only on your Mac. They have no retention period and stay until you delete them. On-device data is not removed by signing out or removing the app. How to delete it is set out in the Privacy Policy.</li>
              <li>Work logs of the Desktop version (analysis text and summary reports) are stored where you choose (on your Mac or on our servers). What we store on our servers is: work logs if you choose "Keep on the server" (including if you have used the app since before you could choose), your settings, and the aggregate usage figures (on by default; can be turned off in Settings) and survey answers described in the Privacy Policy. We do not store timer time entries and projects, daily reports or Plan tasks.</li>
              <li>The Desktop version requires a Mac with Apple silicon running macOS 15 or later, a downloaded AI model (first time only; an internet connection is required), and the Screen Recording, Accessibility and Automation permissions. Without the required permissions, or if your device does not have enough free memory, some or all of the features may be unavailable.</li>
              <li>We distribute the Desktop version. It does not auto-update and does not send crash reports. You update it by obtaining a new version.</li>
              <li>Please note that other people's personal or confidential information may appear on your screen while the Desktop version is analyzing it, and use the app in accordance with your organization's rules. If you use it where patient information or other sensitive personal information appears on screen, such as at a medical institution, you are responsible for choosing "Keep on this Mac" as the storage location for work logs and, as needed, setting "Screens not to record". The Desktop version cannot distinguish content in windows that are not frontmost, content on another display, or screens that are not registered.</li>
              <li>The Desktop version's "Chat with Claude in the plan" feature uses Claude Code that you installed on your own Mac and your own Anthropic account. Anthropic's terms apply to your use of this feature, and any fees and limits follow your agreement with Anthropic. We do not guarantee the accuracy or completeness of Claude's responses or of the changes Claude makes to your Plan tasks.</li>
              <li>The Desktop version's "Phone watch" feature is a trial feature and communicates with devices on the same network over an unencrypted connection. You shall use this feature only on a trusted network. We are not liable for damage arising from the use of this feature, except in cases of our willful misconduct or gross negligence. We may change or discontinue this feature.</li>
              <li>The Desktop version's "Also add planned blocks to Google Calendar" and "Also add tracked records to Google Calendar" features write, update and delete events in the Google Calendar you choose. Who can see those events follows that calendar's sharing settings. We are not liable for events written, updated or deleted by these features, except in cases of our willful misconduct or gross negligence.</li>
              <li>When you move a Google Calendar event on the Desktop version's Planner timeline, the event's time also changes on the calendars of its other guests. Update emails are sent to guests by Google only if you choose to send them. We are not liable for these changes, except in cases of our willful misconduct or gross negligence.</li>
              <li>If several people use one Mac, you shall create a separate macOS user for each person. If several accounts are used within the same macOS user, on-device data can be read by each other. We are not liable for damage arising from this, except in cases of our willful misconduct or gross negligence.</li>
              <li>[TO CONFIRM: item number n] Communication between the iPhone and iPad app and the desktop version is relayed through our servers and encrypted with a key held only by your devices. We cannot read what is placed on the relay and are not responsible for its content. If you lose a device or a third party sees the QR code, promptly disconnect the device in the desktop version's settings.</li>
            </ol>
          </section>

          {/* Article 7 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Article 7 (Prohibited Conduct)</h2>
            <p>Users must not engage in any of the following when using the Service:</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>Any act that violates applicable laws or public policy</li>
              <li>
                Any act that infringes the intellectual property rights, privacy rights, or reputation of
                the Company or any third party
              </li>
              <li>
                Unauthorized access, reverse engineering, or tampering with the Service's systems
              </li>
              <li>Any act intended to deceive other Users or third parties</li>
              <li>Unauthorized commercial resale or redistribution of the Service</li>
              <li>Any other act the Company reasonably deems inappropriate</li>
            </ul>
          </section>

          {/* Article 8 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Article 8 (Intellectual Property)</h2>
            <p>
              All intellectual property rights in the Service, including software, design, and text,
              belong to the Company or their respective rights holders. The license granted under these
              Terms does not constitute a transfer of any such rights.
            </p>
          </section>

          {/* Article 9 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Article 9 (Disclaimer)</h2>
            <ol className="list-decimal list-inside space-y-2">
              <li>
                The Company makes no warranties regarding the accuracy, completeness, or continuity of
                the Service. Except in cases of the Company's willful misconduct or gross negligence, the
                Company shall not be liable for any damages arising from the use of the Service.
              </li>
              <li>
                The Service integrates with external services such as the Google Calendar API and Toggl
                API. The Company shall not be liable for any unavailability of the Service caused by
                failures or specification changes in those external services.
              </li>
              <li>
                The Company shall not be liable for any outcome resulting from decisions or actions taken
                by the User based on information obtained through the Service.
              </li>
              <li>The accuracy and speed of the Desktop version's analysis vary with your device's performance, free memory and the selected AI model. We do not guarantee the accuracy of the results. We are not responsible if the feature is unavailable due to defects in or changes to the AI runtime built into the Desktop version (llama.cpp) or third-party software you have installed, such as Ollama.</li>
            </ol>
          </section>

          {/* Article 10 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">
              Article 10 (Changes, Suspension, and Termination)
            </h2>
            <p>
              The Company may modify, suspend, or terminate the Service without prior notice to Users.
              The Company shall not be liable for any damages incurred by Users as a result of such
              actions.
            </p>
          </section>

          {/* Article 11 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Article 11 (Amendments to Terms)</h2>
            <p>
              The Company may amend these Terms as necessary. Amendments take effect when posted on this
              page. Continued use of the Service after an amendment constitutes the User's acceptance of
              the revised Terms. Material changes will be communicated within the Service or by email.
            </p>
          </section>

          {/* Article 12 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">
              Article 12 (Governing Law and Jurisdiction)
            </h2>
            <p>
              These Terms shall be governed by and construed in accordance with the laws of Japan. Any
              disputes arising from the Service shall be subject to the exclusive jurisdiction of the
              Tokyo District Court as the court of first instance.
            </p>
          </section>

          {/* Article 13 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Article 13 (Contact)</h2>
            <p>For inquiries regarding these Terms, please contact us at:</p>
            <div className="mt-3 p-4 bg-gray-50 rounded-lg text-sm">
              <p className="font-medium text-gray-900">Actra Inc.</p>
              <p className="mt-1">
                Email:{" "}
                <a
                  href="mailto:claude-admin@actra.co.jp"
                  className="text-blue-600 hover:underline"
                >
                  claude-admin@actra.co.jp
                </a>
              </p>
            </div>
          </section>

          {/* Footer links */}
          <div className="pt-6 border-t border-gray-200 flex gap-6 text-sm">
            <Link href="/privacy/en" className="text-blue-600 hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-blue-600 hover:underline">
              日本語版
            </Link>
            <Link href="/" className="text-blue-600 hover:underline">
              Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
