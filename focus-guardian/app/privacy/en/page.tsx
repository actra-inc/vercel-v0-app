import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Privacy Policy | FlowNudge",
  description: "FlowNudge Privacy Policy",
}

export default function PrivacyEnPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-10">
          <Link href="/" className="text-sm text-blue-600 hover:underline">
            ← Back to FlowNudge
          </Link>
          <h1 className="mt-4 text-3xl font-bold text-gray-900">Privacy Policy</h1>
          <p className="mt-2 text-sm text-gray-500">Last updated: December 24, 2026</p>
        </div>

        <div className="space-y-8 text-gray-700 leading-relaxed">
          {/* Introduction */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">Introduction</h2>
            <p>
              Actra, Inc. (the "Company") describes in this Privacy Policy how personal information and
              Google user data collected through "FlowNudge" (the "Service") are handled.
            </p>
            <p className="mt-3">
              Data obtained through Google API Services is handled in accordance with the{" "}
              <a
                href="https://developers.google.com/terms/api-services-user-data-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                Google API Services User Data Policy
              </a>
              , including its Limited Use requirements.
            </p>
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm space-y-1">
              <p className="font-semibold text-gray-900">Limited Use of Google API Data</p>
              <p>User data obtained through Google APIs is used only for the following purposes:</p>
              <ul className="mt-2 list-disc list-inside space-y-1">
                <li>Providing and improving the Service features for the user</li>
                <li>Complying with applicable laws and regulations</li>
              </ul>
              <p className="mt-2">
                User data obtained through Google OAuth APIs (e.g. Calendar) will <strong>never be used by FlowNudge to develop, train, or improve generalized AI or machine learning models.</strong>{" "}
                Such data will not be sold, shared, or transferred to any third party for any purpose.
              </p>
            </div>
            <p className="mt-3">This Privacy Policy applies both to the Service used in a web browser (the "Web version") and to the macOS desktop application "FlowNudge Desktop" (the "Desktop version"). Handling specific to the Desktop version is described under "Desktop version" in each section.</p>
            <p className="mt-3">In the Desktop version, "work logs" are stored where you choose (on your Mac or on our servers). Which information leaves your Mac is described in each section of this Policy and in section 1-7 and the following sections.</p>
          </section>

          {/* 1. Information We Collect */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Information We Collect</h2>

            <h3 className="text-base font-semibold text-gray-800 mt-4 mb-2">
              1-1. Google Account Information (collected during Google OAuth sign-in)
            </h3>
            <p>When you sign in with a Google account, the following OAuth scopes are requested:</p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">OAuth Scope</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Data Accessed</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2"><code className="bg-gray-100 px-1 rounded">openid</code></td>
                    <td className="border border-gray-200 px-4 py-2">Google Account ID</td>
                    <td className="border border-gray-200 px-4 py-2">User authentication and unique account identification</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2"><code className="bg-gray-100 px-1 rounded">profile</code></td>
                    <td className="border border-gray-200 px-4 py-2">Name, profile picture URL</td>
                    <td className="border border-gray-200 px-4 py-2">Display the logged-in user's name and avatar in the UI</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2"><code className="bg-gray-100 px-1 rounded">email</code></td>
                    <td className="border border-gray-200 px-4 py-2">Email address</td>
                    <td className="border border-gray-200 px-4 py-2">Account identification and login management</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-1-2. Sign-in Methods (Google and Apple)
            </h3>
            <p>You can sign in to the Service with a Google account or with an Apple ID ("Sign in with Apple").</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li><strong>If you sign in with Google:</strong> We receive your email address, name, profile picture, and Google account identifier from Google.</li>
              <li><strong>If you sign in with Apple:</strong> We receive your email address and Apple account identifier from Apple. If you choose to share your name on Apple's screen the first time you sign in, we also receive your name (we store it as account information and do not display it). If you choose Apple's "Hide My Email", we receive only a forwarding address created by Apple, not your actual email address.</li>
              <li><strong>Linking sign-in methods:</strong> In the desktop version's settings, you can link the other sign-in method (Google or Apple) to your current account. After linking, signing in with either method opens the same account (the same work logs and settings). We link methods only when you do so yourself.</li>
              <li>If you sign in with Apple, you can still use Google Calendar integration by connecting a Google account separately (see "1-2").</li>
            </ul>
            <p className="mt-3">We use this information only to sign you in and identify your account.</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-2. Google Calendar Data (collected when Calendar integration is active)
            </h3>
            <p>
              The Web version uses the{" "}
              <code className="bg-gray-100 px-1 rounded text-sm">
                https://www.googleapis.com/auth/calendar.readonly
              </code>{" "}
              scope to fetch today's events from your primary calendar. The range read by the Desktop version is described under "Desktop version" below.
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Data</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Event title</td>
                    <td className="border border-gray-200 px-4 py-2">Display today's schedule list</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Start and end time</td>
                    <td className="border border-gray-200 px-4 py-2">Show event times and detect the currently active event</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Event description</td>
                    <td className="border border-gray-200 px-4 py-2">Display event details</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Color ID</td>
                    <td className="border border-gray-200 px-4 py-2">Visual categorization using calendar colors</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm bg-blue-50 border border-blue-100 rounded p-3">
              Calendar data is used solely for display purposes and is never persistently stored on our
              servers.
            </p>

            <p className="mt-3"><strong>Desktop version:</strong> The Desktop version uses the same scope (<code className="bg-gray-100 px-1 rounded text-sm">calendar.readonly</code>) to read Google Calendar directly from your device. It reads the calendars you select in Settings (only your primary calendar by default; up to 10). If you choose Google Calendar as the source of your current task, it fetches the events that fall within the next 8 hours (event title, start and end time, color, event type and response status), and uses the event in progress as your "current task" for screen analysis. If you have turned on the "Planner" feature (off by default), it also fetches and shows the events in the days or week shown on the planner's timeline (including past days). In addition, so that you can choose which calendars to read in Settings, it fetches the list of your calendars (calendar names and colors). To show the connected Google account in Settings, it also obtains that account's email address and stores it in your Mac's Keychain. Attendee information is used on your Mac only to determine whether you are in a meeting and whether you have declined an event, and is not stored. For reading, what is sent to Google is only your authorization, which calendars to read, and the time range requested (the Desktop version creates, changes or deletes events only through features you turn on in Settings and when you move an event on the planner timeline yourself, as described in the items on adding planned blocks, adding tracked records and moving events below). The events and the calendar list themselves are not stored on our servers. However, an event title used as your current task may appear in the summary of the analysis result (the “details” of a work log), in which case it is saved as part of that work log. You connect your calendar separately from signing in, on Google's consent screen. The token used to access your calendar and the token used to renew it (refresh token) are stored in your Mac's Keychain, and renewal is done directly between your device and Google (it does not go through our servers, and we never receive these tokens). Signing out deletes these tokens from your device. You can revoke the connection on Google's side from "Third-party apps & services" in your Google Account.</p>
            <p className="mt-3">In addition, if you have granted access to Google Calendar (whichever task source you use), the Desktop version fetches the events at the current time only when a "Notify me when analysis is off" reminder (on by default) is due, and checks on your Mac whether an event in progress has attendees other than you (that is, whether you are in a meeting). If you are, the reminder is not shown. Also, if "Ask to pause notifications during meetings" (on by default) is enabled, while screen analysis is running it fetches the events within the next 30 minutes every 10 minutes (when Google Calendar is your task source, it uses the events already fetched for your current task), and when an event with attendees other than you starts, it asks whether to pause notifications (or analysis) until the event ends. The events and attendee information used for these checks are neither stored nor sent to us.</p>
            <p className="mt-3"><strong>When the Desktop version writes to your calendar:</strong> The Desktop version creates, changes or deletes events in the calendars of the Google account you connected only in the following three cases. For this, we ask for permission to create, change and delete Google Calendar events (https://www.googleapis.com/auth/calendar.events).</p>
            <ol className="mt-3 list-decimal list-inside space-y-1">
              <li>If you turn on "Also add planned blocks to Google Calendar" (off by default): it writes the name and start and end times of tasks placed on the Planner timeline as events, and updates or deletes them when you move, rename or delete the task.</li>
              <li>If you turn on "Also add tracked records to Google Calendar" (off by default): it writes the description and start and end times of records you stop in the timer as events, and updates or deletes them when you edit or delete the record.</li>
              <li>If you move an existing event or change its length on the Planner timeline: it changes only that event's start and end times. For events with other guests, a confirmation is shown before the move, and Google sends an update email to the guests only if you choose to.</li>
            </ol>
            <p className="mt-3">Only the task name, the start and end times, and a marker that identifies events created by the Desktop version (not shown to others) are written. Project names, estimates, due dates, priorities, focus scores, screen content and work logs are not written. Events written this way are visible to anyone the calendar is shared with. Details of each feature are described in "1-6".</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-3. Toggl Track Data (optional integration)
            </h3>
            <p>If you choose to connect Toggl Track, we access the following:</p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Data</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Purpose</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Storage</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Toggl API token</td>
                    <td className="border border-gray-200 px-4 py-2">Toggl API authentication</td>
                    <td className="border border-gray-200 px-4 py-2">Encrypted on our server and stored in your account (Supabase). The Desktop version also stores it in your Mac's Keychain</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Workspace ID</td>
                    <td className="border border-gray-200 px-4 py-2">Toggl API authentication</td>
                    <td className="border border-gray-200 px-4 py-2">Your account (Supabase, accessible only to you)</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Current time entry (task name, start time)</td>
                    <td className="border border-gray-200 px-4 py-2">Display the work timer</td>
                    <td className="border border-gray-200 px-4 py-2">Not stored on our servers</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="mt-3">Your Toggl Track API token is encrypted (AES-256-GCM) on our server (Vercel) before being stored in your account (Supabase). The encryption key is kept only on our server, not in the database. The token is decrypted on our server and returned only when an app you are signed in to requests it. The Desktop version also stores the token it receives in your Mac's Keychain (deleted when you sign out) and uses it when our server cannot be reached.</p>
            <p className="mt-3"><strong>Desktop version:</strong> If you choose Toggl Track as the source of your current task, the Desktop version queries the Toggl Track API directly from your device to fetch your running time entry (description, project name, start time), the list of your time entries from the last 7 days (description, project, start and end time), and your projects (name, color). The running entry is used as your current task, and the list is shown on the app's time entries screen. When you operate it, the Desktop version also starts, stops, edits (description, project, start and end time) and deletes Toggl Track time entries. Your API token is encrypted on our server (Vercel) and stored in your account (Supabase) together with your workspace ID; it is decrypted on our server and returned only when the app you are signed in to requests it. The Desktop version also stores the token in your Mac's Keychain (deleted when you sign out) and uses it when our server cannot be reached. The fetched time entries themselves are not stored on our servers. However, the description of an entry used as your current task may appear in the summary of the analysis result (the “details” of a work log), in which case it is saved as part of that work log.</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-4. Screen Analysis Data (when distraction detection is used)
            </h3>
            <p>
              When you use the distraction-detection feature, a screenshot captured after your own start
              action (downscaled in your browser) and your configured "current task" are{" "}
              <strong>analyzed on your device by the AI model built into your Chrome browser (Gemini Nano).</strong>{" "}
              The screenshot and the content shown on your screen are never sent to our servers or to any
              external AI service, including Google (per Chrome, no data is sent to Google or any third party
              when the built-in model is used). The image is never saved anywhere; it is only held temporarily in
              your browser's memory to display the work log list and disappears when you close the page. We store
              only the resulting text (activity name, category, work type, confidence, focus score, application
              names, and a short summary of roughly 40 characters in Japanese or 80 in English) as a work log in
              your account (Supabase). Summary reports and daily reports are also generated on your device from
              your stored work logs, and the generated text is stored alongside your work logs. If you turn on the
              optional weekly report, our server compiles a summary from your work logs (total work time, average
              focus, share of productive logs, number of distractions, the activity names of your top three
              distractions, and time by work type) and sends it to the Slack Incoming Webhook you registered
              (delivery by email is not currently offered). It never includes images or the summary text of your
              work logs.
            </p>

            <p className="mt-3"><strong>About the text of work logs:</strong> The activity name and summary of a work log are short descriptions written by the AI after reading your screen. They may therefore include names of people or titles of documents or emails that were shown on your screen (up to about 40 characters in Japanese and about 80 characters in English). In the Desktop version, if you choose "Keep on this Mac" as the storage location for work logs, they are not sent to our servers and are stored only on your Mac ("1-6"). If your work involves showing other people's personal information on screen, we recommend "Keep on this Mac" ("1-9"). If you have used the Service since before the storage location could be chosen, the app works as "Keep on the server" until you choose.</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-5. Work Log Data
            </h3>
            <p>
              Work logs recorded within the Service (task name, category, timestamp, notes, etc.) are
              stored in Supabase (our database). Only you can access your own log data.
            </p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-6. Information Processed on Your Device by the Desktop Version
            </h3>
            <p>To detect distractions and track your time, the Desktop version collects the following information from your Mac. <strong>It is processed on your device and is never sent to any external AI service. The only part stored on our servers (in your account) is the text of the analysis result described below, which may include app names and site names or host names.</strong></p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Information</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Purpose</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Storage</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Images of your screen (all connected displays)</td>
                    <td className="border border-gray-200 px-4 py-2">Determining what you are working on; showing them in the app (the latest screen and recent work logs)</td>
                    <td className="border border-gray-200 px-4 py-2">Processed temporarily in memory and in the app's cache on your device. Cached files are deleted after each analysis. To show them in the app, the latest screen and the screens of the 30 most recent work logs are kept in the app's memory only and cleared when you quit the app, sign out, or turn off “Show captured screens in the app” in Settings. Never written to disk or sent</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Name and identifier of the frontmost app</td>
                    <td className="border border-gray-200 px-4 py-2">Determining what you are working on; time per app</td>
                    <td className="border border-gray-200 px-4 py-2">Stored in the on-device timeline</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Title of the frontmost window</td>
                    <td className="border border-gray-200 px-4 py-2">Determining what you are working on; timeline display</td>
                    <td className="border border-gray-200 px-4 py-2">Stored in the on-device timeline (you can turn this off in Settings)</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">URL of the page shown in your browser</td>
                    <td className="border border-gray-200 px-4 py-2">Determining what you are working on (identifying the site); time per site</td>
                    <td className="border border-gray-200 px-4 py-2">The full URL is not stored. Only the site's host name (e.g. <code className="bg-gray-100 px-1 rounded text-sm">www.youtube.com</code>) is stored in the on-device timeline. The site's host name (e.g. <code className="bg-gray-100 px-1 rounded text-sm">docs.google.com</code>) may also be saved in your account as the "applications" field of a work log (see below)</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Idle time (seconds since your last keyboard or mouse input)</td>
                    <td className="border border-gray-200 px-4 py-2">Break and idle reminders; excluding idle time from totals</td>
                    <td className="border border-gray-200 px-4 py-2">Only whether you were idle is stored in the on-device timeline. The content of your keystrokes is never collected</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3"><strong>Features that run only when you turn them on</strong></p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li><strong>App and site usage limits:</strong> The apps and sites you chose (targets) and their usage time for the current day are stored only on your Mac, separately for each signed-in user, and are not sent to our servers. If another user signs in on the same Mac, they cannot see other users' targets or usage time (however, targets and that day's usage time saved by an earlier version, before they were separated per user, are carried over once to the first user who signs in after the update). Usage time is not counted while you are signed out.</li>
              <li><strong>Meeting check:</strong> When an event with other attendees starts while analysis is running, the Desktop version reads your Google Calendar events (start and end times and whether other attendees are present) to ask whether to pause notifications or analysis. These are kept only in the app's memory and are not stored or sent.</li>
              <li><strong>Adding planned blocks to Google Calendar:</strong> If you turn on "Also add planned blocks to Google Calendar" in the Desktop version's settings (off by default), the Desktop version writes the name and start and end times of tasks you place on the Plan timeline as events in the calendar you chose in the Google account you connected, and updates or deletes those events when you move, rename, take off the timeline or delete the task. Each event carries a marker (the task number), not shown to others, so the Desktop version can recognize events it created. Project names, estimates, due dates, priorities, screen content and work logs are not sent. For this feature we ask for permission to create, change and delete Google Calendar events (calendar.events). Events written this way are visible to anyone the calendar is shared with. The link between tasks and events (such as event IDs) is stored only on your Mac. Turning the feature off does not delete events already written (you can delete them in Google Calendar). Tasks added or changed through "Chat with Claude in the plan" or "Let AI apps work with your plan" are also subject to creating, updating and deleting events in the same way.</li>
              <li><strong>Adding tracked records to Google Calendar:</strong> If you turn on "Also add tracked records to Google Calendar" in the Desktop version's settings (off by default), the Desktop version writes the description and start and end times of records you stop in its timer (including breaks) as events in the calendar you chose in the Google account you connected, and updates or deletes those events when you edit or delete the record. Only records stopped or added after you turn the feature on are written. Each event carries a marker (the record number), not shown to others, so the Desktop version can recognize events it created. Project names, focus scores, screen content and work logs are not sent. Records tracked in Toggl are not written. This feature uses the same permission to create, change and delete Google Calendar events (calendar.events) as planned blocks. Events written this way are visible to anyone the calendar is shared with. The link between records and events (such as event IDs) is stored only on your Mac. Turning the feature off does not delete events already written (you can delete them in Google Calendar).</li>
              <li><strong>Moving Google Calendar events on the planner timeline:</strong> Only when you drag an existing Google Calendar event on the Desktop version's "Planner" timeline to move it or change its length, the Desktop version changes that event's start and end times in the calendar that holds it, in the Google account you connected. Only the new start and end times are sent; the event's title, description, guests and other details are not changed. For events with guests other than you, a confirmation is shown before the move, and Google sends an update email to the guests only if you choose "Send an update email to guests" in that confirmation (even if you do not, the event's time changes on the guests' calendars). Events organized by someone else and events on calendars you cannot write to are not changed. This feature uses the same permission to create, change and delete Google Calendar events (calendar.events) as planned blocks. Which events you moved is not stored.</li>
            </ul>
            <p className="mt-3"><strong>Diagnostic log:</strong> To help investigate problems, the Desktop version stores up to the latest 300 warning and error records (such as error types, counts and operation names; no screen content or task names) on your Mac. They reach us only if you copy them from the settings screen and send them to us. You can delete them at any time with "Clear" on the settings screen.</p>
            <p className="mt-3">Screen analysis is performed by an AI model running in an AI runtime on your Mac (the AI runtime built into the Desktop version (llama.cpp), or Ollama if you have installed it). Images, screen content, window titles and URLs are never sent to external AI services (see below for the site host name taken from a URL being included in work logs). The Desktop version refuses any AI runtime address other than your Mac itself (localhost).</p>
            <p className="mt-3">The on-device timeline (time, app name, site host name, window title (optional), and the current task and analysis result at that time) is stored only in a database on your Mac, and is kept for 90 days by default (configurable in Settings). Older entries are deleted automatically.</p>
            <p className="mt-3">Time entries recorded with the timer (description, project, start and end time), the timer's projects (name, color), your daily reports (full text), and tasks added with the "Planner" feature (off by default; task name, project name, estimate, scheduled date and time, due date, priority and completion) are also stored only in a database on your Mac, and are not stored on or sent to our servers. They have no retention period and stay on your device until you delete them. You can delete time entries one by one in the app. On-device records (the timeline, work logs kept on this Mac, daily reports, Plan tasks, timer records and so on) can be deleted all at once with "Delete this Mac's records" in Settings. When saving a work log to your account fails, the text of the analysis result is kept temporarily on your device until it can be saved.</p>
            <p className="mt-3">On-device data is not removed by signing out or removing the app. To delete all of it, delete the three folders <code className="bg-gray-100 px-1 rounded text-sm">~/Library/Application Support/com.flownudge.desktop</code>, <code className="bg-gray-100 px-1 rounded text-sm">~/Library/Caches/com.flownudge.desktop</code> and <code className="bg-gray-100 px-1 rounded text-sm">~/Library/WebKit/com.flownudge.desktop</code> in Finder. On-device data is also included in backups of your Mac (such as Time Machine), except for the AI model. If several people use one Mac, please create a separate macOS user for each person. If you only switch the Desktop version's account within the same macOS user, the on-device data can be read by each other as files (the on-device database is not encrypted).</p>
            <p className="mt-3">When the built-in AI runtime is used, the AI model is downloaded to your Mac from Hugging Face (huggingface.co) the first time you use it, and saved in the folder above (<code className="bg-gray-100 px-1 rounded text-sm">models</code>). No screen information is sent at that time.</p>
            <p className="mt-3">In the Desktop version, you can choose where your work logs (the analysis text and summary reports below) are kept: "Keep on this Mac" or "Keep on the server" (you choose during setup and can change it later in Settings; until you choose, the app works as "Keep on the server"). If you choose "Keep on this Mac", work logs are not sent to our servers and are stored only in a database on your Mac, separately for each signed-in user. No one else, including us, can view them. In this case, work logs do not appear on the Web version's dashboard or in the weekly email, and they are not carried over to another Mac. They are kept for the same period as the on-device timeline (90 days by default, configurable) and deleted automatically afterwards. If you change from "Keep on the server" to "Keep on this Mac", the work logs already stored in your account within the retention period are copied to your Mac (the copies in your account are not deleted; you can delete them from the Web version). If you change from "Keep on this Mac" to "Keep on the server", work logs stored on your Mac are not sent. Of the items stored outside your device listed below, work logs and summary reports apply only if you choose "Keep on the server".</p>
            <p className="mt-3">What the Desktop version stores outside your device (in your account on Supabase) is the same as the Web version: the text result of the analysis (activity name, category, work type, focus score, app or site names used, and a short summary of about 40 characters), summary reports and your settings. Besides app names, the app-name field may include the name of the site shown in your browser (e.g. YouTube) or the site's host name (e.g. <code className="bg-gray-100 px-1 rounded text-sm">docs.google.com</code>; for sites without a known name, such as internal systems, the host name itself). When the activity is determined from the kind of site, the activity name may also include that site name or host name. A full URL (page path, search terms, etc.) or a window title is never included. Timer time entries, timer projects, daily reports and planner tasks are not included, as described above. However, the name of the task that was selected as your "current planned task" at the time of analysis (a task being timed, a planner task, or a calendar event title) is used for the judgement and may appear in the short summary of a work log (for example, "Working on …").</p>
            <p className="mt-3"><strong>macOS Permissions Used by the Desktop Version</strong></p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Permission</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Screen Recording</td>
                    <td className="border border-gray-200 px-4 py-2">To capture images of your screen and determine on your device what you are working on; and to read the front window's name from the system window list when Accessibility is not granted or the app does not expose a title</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Accessibility</td>
                    <td className="border border-gray-200 px-4 py-2">To read the window title of the frontmost app and the URL of the page shown in your browser</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Automation (per browser)</td>
                    <td className="border border-gray-200 px-4 py-2">To get the URL of the current page from browsers whose URL cannot be read through Accessibility (only for browsers you allow in Settings)</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3">Information obtained with these permissions is processed only on your device, as described in "1-6". The Desktop version does not record what you type.</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-7. Usage Figures and Surveys (Desktop Version)
            </h3>
            <p>To improve the service and understand how many people keep using it (retention), the Desktop version stores the following aggregate usage figures on our servers (Supabase) every day, linked to the account you are signed in with. <strong>This is on by default.</strong> You can turn it off at any time with "Send usage figures" in Settings. We also tell you about it on the last screen of the initial setup, where you can turn it off on the spot (sending starts as soon as you sign in, even during setup).</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>The number and duration of analyses, the number of distractions, the median time to return from a distraction, and whether you used the Planner</li>
              <li>The times at which each setup step was first completed (first launch, permissions granted, AI model ready, first analysis)</li>
              <li>The app version</li>
              <li>A random number the app generates on first launch (not a device identifier; used to count each Mac separately when the same person uses several Macs)</li>
            </ul>
            <p className="mt-3">These figures never include screen content, on-screen text, window titles, URLs, app or site names, the names of your activities or tasks, the content of daily reports, or device identifiers (such as serial numbers). Because they are linked to your account, they are not anonymous statistics. If another account signs in on the same Mac, this setting is returned to its default (on) and the notice is shown again.</p>
            <p className="mt-3"><strong>Surveys:</strong> If you answer an in-app survey (optional), we store your answer (the option you chose and any text you write, up to 500 characters) linked to your account. Survey answers are sent only when you press "Send", regardless of the setting above. Please do not include personal information about yourself or others in the text.</p>
            <p className="mt-3">Usage figures and survey answers are used only to improve the service and understand retention, and are not used for advertising or provided to third parties. Retention periods are listed in "5. Data Retention and Deletion".</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-8. Connection with the iPhone and iPad App (Desktop Version)
            </h3>
            <p>Only if you connect the FlowNudge iPhone and iPad app by scanning the QR code shown under "Connect the iPhone app" in the Desktop version's Settings does the following apply. <strong>Unless you connect, nothing is sent or received.</strong></p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>From the FlowNudge app on your iPhone or iPad, the following is sent to the Desktop version on the connected Mac: app-limit events (attempts to open a limited app, lifting a limit or temporarily allowing an app, its length, ending that allowance earlier than planned, and the reason you entered, ending a block or a focus session (including ending it early and emergency unlocks), removing or loosening a target that is currently blocked, turning off the clock lock, Screen Time permission being removed, and disconnecting from the Mac — including the name you gave the limit or block, the kind of device (such as "iPhone"), and the time), and the time you used apps that have a limit that day. It does not send when apps without a limit are opened or closed, or the total usage of your iPhone or iPad.</li>
              <li>The Desktop version on your Mac returns to the iPhone or iPad whether tracking is running, the name of the task being tracked, and today's Planner schedule (task names and times).</li>
              <li>Only if you also turn on "Control tracking from iPhone" (off by default) can you start and stop tracking and edit today's records from your iPhone or iPad.</li>
              <li><strong>Communication with the iPhone and iPad app (relay):</strong> The FlowNudge iPhone and iPad app and the desktop version on your Mac exchange the information above through our servers (Supabase) as a relay. What is placed on the relay is <strong>encrypted with a key held only by your Mac and your iPhone or iPad</strong>. The key is handed over only when you scan the QR code shown on your Mac with your iPhone or iPad, and is never sent to our servers. <strong>We cannot read what is placed on the relay (task names, plans, app names, reasons, and so on).</strong></li>
              <li><strong>What we can know:</strong> To provide the relay, our servers record your account, a number for each connected device, the type of each exchange (events, usage time, tracking operations, Mac status, replies), the time it was sent, and the size of the encrypted content. While the desktop version is running, it rewrites its encrypted status about every 5 minutes so that your iPhone or iPad can show it. As a result, we can know the hours during which the desktop version is running. We use this only to provide the relay and to investigate problems.</li>
              <li><strong>Retention:</strong> Content placed on the relay is deleted when the other device receives it or when it is replaced with newer content, and automatically after at most 7 days even if it is not received (the Mac's status is rewritten about every 5 minutes while the Mac is running and is deleted at most 7 days after you stop using the Mac; tracking operations and their replies are deleted within about an hour even if they are not received). The record of connected devices (their numbers) is deleted when you disconnect the device or delete your account.</li>
              <li>The method of connecting directly on the same Wi‑Fi ("Phone watch", including notifications sent from the Shortcuts app on an iPhone or iPad) has been discontinued. The Desktop version does not accept connections from the same Wi‑Fi. Records left on your Mac before then are removed automatically after the period below.</li>
              <li><strong>What is recorded in work logs:</strong> If "Add iPhone events to the work log" (a setting within this feature; on by default) is enabled, the events above that occur on your iPhone or iPad while your Mac is tracking are recorded in your work logs. Work logs then include the device name (such as "Taro's iPhone", which often contains your name), app or target names, and the reason you entered (up to 60 characters). If your work logs are stored "on the server", these are also stored on our servers.</li>
            </ul>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-9. Using the App in Medical Institutions and Other Workplaces Handling Personal Information
            </h3>
            <p>If you use the Desktop version in a workplace where information about patients or customers appears on screen, such as a medical institution, please choose "Keep on this Mac" as the storage location for work logs. The initial setup and the settings screen also recommend this.</p>
            <p className="mt-3">The Desktop version does not show the AI, and does not keep the content of, screens of registered electronic medical record systems and screens that match the sites, apps or window-title words you have added under "Screens whose content is not recorded" in Settings (only a fixed phrase such as "Working on a private screen" is recorded). However, it cannot distinguish:</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>content shown in windows that are not frontmost, or on another display; and</li>
              <li>screens that are not registered and that you have not added.</li>
            </ul>
            <p className="mt-3">Descriptions of such screens may include names of patients or customers shown on the screen. If your work logs are stored "on the server", they are stored on our servers. Please follow your organization's rules and add "Screens whose content is not recorded" as needed.</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-10. Obtaining AI Models (Desktop Version)
            </h3>
            <p>When you use the AI runtime built into the Desktop version, the AI model used for screen analysis is downloaded once, the first time you use it, from a public repository on Hugging Face (huggingface.co, operated by Hugging Face, Inc.; Qwen's official repository). When you first use voice input, the transcription model is likewise downloaded from Hugging Face (the whisper.cpp repository). Only a request for the files is sent; no screen information, audio or work logs are sent. However, by the nature of the connection, your network's IP address reaches Hugging Face. The version and content (hash) of the downloaded files are fixed and checked within the app. If you use Ollama that you installed, models are obtained from Ollama's distribution service.</p>
            <p className="mt-3">To let you know when a new version is available, the Desktop version reads only the latest version number from a public repository on GitHub (GitHub, Inc., United States) about once a day. Only a fixed request is sent; your FlowNudge records, settings, account information and the version you use are not sent. However, by the nature of the connection, your network's IP address reaches GitHub. You can turn this check off in the Desktop version's settings ("Tell me about new versions").</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-11. Letting AI Apps Work with Your Plan and the Chat Box (Desktop Version)
            </h3>
            <ul className="list-disc list-inside space-y-1">
              <li><strong>Let AI apps work with your plan (off by default):</strong> When turned on, the Desktop version opens a receiver usable only within your Mac (127.0.0.1) so that AI apps you register yourself (MCP-compatible apps such as Claude or ChatGPT) can read and edit tasks in your Plan. If you have connected Google Calendar, the app can also read the events shown in your Plan (titles, start and end times); it cannot create, change or delete events. Task and event content is sent to the provider of that app and handled under its policies (it does not pass through our servers).</li>
              <li><strong>Chat with Claude in the plan (off by default):</strong> The text you type in the chat box, and the Plan tasks and Google Calendar events Claude reads, are sent to Anthropic, PBC <strong>through Claude Code on your own Mac and your own agreement (account) with Anthropic</strong>. We are not a party to this communication: it does not pass through our servers, and we do not hold an Anthropic API key.</li>
            </ul>
            <p className="mt-3">Neither feature sends screen images, on-screen text, window titles, URLs, work logs or daily reports. Details are described in "4. Sharing with Third Parties".</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-12. What Remains on Your Mac and How to Delete It (Desktop Version)
            </h3>
            <p>The Desktop version stores the following on your Mac. They are not removed when you sign out.</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>The on-device timeline (time, app name, site host name, window title (you can turn this off in Settings), and the current task and analysis result at that time): 90 days by default</li>
              <li>Work logs, if you chose "Keep on this Mac": the same period as the timeline</li>
              <li>Daily reports, Plan tasks, timer records and the app's settings: until you delete them</li>
              <li>The diagnostic log (app warnings and errors): the latest 300 records, up to 14 days</li>
              <li>Records received from your iPhone or iPad (if connected): 14 days</li>
              <li>Sign-in data and integration tokens: stored in the macOS Keychain and deleted when you sign out</li>
            </ul>
            <p className="mt-3">These are also included in backups of your Mac (such as Time Machine), except for the AI model.</p>
            <p className="mt-3"><strong>How to delete:</strong> Removing the app does not remove them. You can also delete on-device records (the timeline, work logs kept on this Mac, daily reports, Plan tasks, timer records, records received from your iPhone or iPad and the diagnostic log) all at once with "Delete this Mac's records" in the app's Settings (your settings and the AI model remain; records on our servers and events written to Google Calendar are not deleted). To delete everything, first sign out in the app, then delete the following three folders in Finder: <code className="bg-gray-100 px-1 rounded text-sm">~/Library/Application Support/com.flownudge.desktop</code>, <code className="bg-gray-100 px-1 rounded text-sm">~/Library/Caches/com.flownudge.desktop</code> and <code className="bg-gray-100 px-1 rounded text-sm">~/Library/WebKit/com.flownudge.desktop</code>. The steps are described under "Uninstall" in the installation guide. Copies in backups are removed according to your backup settings.</p>
            <p className="mt-3"><strong>If several people use one Mac:</strong> Please create a separate macOS user for each person. The Desktop version is designed for one person per macOS user. If a different account signs in within the same macOS user, the app asks whether to delete the previous account's on-device records from this Mac (you cannot continue without deleting them). Also, within the same macOS user, on-device records can be read by each other as files even if the app does not show them (the on-device database is not encrypted).</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-13. iPhone and iPad App
            </h3>
            <p>The FlowNudge app for iPhone and iPad (the "iPhone app") handles information as follows.</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>
                <strong>What stays on your device:</strong> The iPhone app keeps the following only on your iPhone or iPad.
                <ul className="mt-1 ml-5 list-disc space-y-1">
                  <li>Restriction settings (what to restrict and the rules of your blocks): until you delete them</li>
                  <li>Time used for items you set a limit on (in 5-minute steps): 14 days</li>
                  <li>Your review history (daily totals: focused time, blocked time and count, attempts to open a restricted app, and permissions and unlocks): 62 days</li>
                  <li>Events not yet sent to your Mac (attempts to open a restricted app, temporary permissions and their length, the reasons you entered, and the times): deleted once they reach the Mac; those that never reach it are deleted after 14 days</li>
                  <li>Marks for the current day only (such as "5 more minutes" or "unlocked for today"): no longer used after the day changes</li>
                </ul>
                <p className="mt-2">This information is included in backups of your iPhone or iPad (iCloud or a computer). Deleting the iPhone app deletes it.</p>
                <p className="mt-2">The key used to connect to the desktop app on your Mac is kept in the keychain of your iPhone or iPad with a "this device only" setting, so it does not move to another device through a backup. Because of how iOS works, the key may remain in the keychain on the device after you delete the iPhone app. If you reinstall the app on the same device, the previous sign-in data and this key are deleted the first time you open it (the old key is not used).</p>
              </li>
              <li><strong>App names:</strong> iOS (Screen Time) gives the iPhone app the apps and websites you choose for restrictions as opaque tokens. The iPhone app cannot learn the names of the apps you chose. iOS shows the real app names and icons on the iPhone app's screens, but the iPhone app cannot read them. The names shown in records and notifications are the names you gave your limits and blocks.</li>
              <li><strong>Usage time:</strong> Screen Time usage figures for your whole iPhone (per-app numbers) are displayed by iOS. The iPhone app cannot read those figures and does not send them off your device. The iPhone app only knows the approximate time used, in 5-minute steps, for items you set a limit on (this time is sent to the Mac you connected; see "1-8").</li>
              <li><strong>Information obtained through Screen Time:</strong> We do not use information the iPhone app obtains through Screen Time (such as Family Controls), such as attempts to open a restricted app, temporary permissions and their length, and the reasons you entered, for advertising, and we do not provide it to third parties. This information is handled on your iPhone or iPad and the Mac you connected, and is not stored on our servers in a form we can read. The relay to your Mac is encrypted so that we cannot read it (see "1-8"). If the desktop app on your Mac saves work logs to the server, the work log entries made from this information are encrypted with a key that only your devices hold before they are stored on our servers. We cannot read their contents (we can see only the owner, time, and size). They can be shown on your other Macs connected with the same account, but not in the web app, and they are not included in automatic work log summaries. If the key is lost on your iPhone or iPad and on all of your Macs, no one, including us, can read these entries, and we cannot restore them. We keep them for 62 days.</li>
              <li><strong>What the iPhone app sends to us:</strong> sign-in information ("1-1" and "1-1-2"), account deletion requests made in the iPhone app ("6"), and the encrypted contents of the relay with your Mac together with their type, time, and size ("1-8"). Requests include the app name, build number, and iOS version (User-Agent) and your device's language setting (Accept-Language). The iPhone app contains no third-party code for crash reporting, analytics, or advertising (if you agree in the iOS settings, crash reports collected by Apple may reach us).</li>
            </ul>
          </section>

          {/* 2. Information We Do NOT Collect */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Information We Do Not Collect</h2>
            <p>The Service does not collect or store the following data:</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>Past and future Google Calendar events in the Web version (the Web version fetches only today's events; the range fetched by the Desktop version is described in "1-2")</li>
              <li>Data from other Google services such as Contacts, Gmail, or Drive</li>
              <li>Detailed Toggl Track work history (displayed only, never stored)</li>
              <li>Screenshot images themselves (analyzed on your device, then discarded; never sent to our servers or to any external AI service)</li>
              <li>The raw text or data shown on your screen (it never leaves your device; only short analysis results are stored)</li>
              <li>Payment information such as credit card or bank account details</li>
              <li>Screen images, text shown on screen, window titles and full URLs obtained by the Desktop version (processed on your device and never sent off it; the site name or host name taken from a URL may be included in work logs, as described in 1-6)</li>
              <li>The content of your keystrokes (the Desktop version only measures the time since your last input)</li>
              <li>Crash reports from the Desktop version (it does not send them; aggregate usage figures are sent as described in a separate section, on by default and can be turned off in Settings)</li>
            </ul>
          </section>

          {/* 3. How We Use Your Information */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">3. How We Use Your Information</h2>
            <p>Collected information is used exclusively for the following purposes:</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>Providing login and authentication for the Service</li>
              <li>Displaying today's schedule via Google Calendar integration</li>
              <li>Displaying the work timer via Toggl Track integration</li>
              <li>Providing distraction detection and notification features</li>
              <li>Recording, managing, and generating summary reports of work logs</li>
              <li>Responding to service issues and improving service quality</li>
              <li>Totaling time per app and site and showing the timeline in the Desktop version (performed on your device)</li>
              <li>Aggregating usage figures to improve the service and understand retention ("1-7")</li>
              <li>Aggregating in-app survey answers ("1-7")</li>
              <li>Writing events to Google Calendar when you turn this on in Settings ("1-2")</li>
              <li>Investigating problems (using diagnostic logs you send us)</li>
            </ul>
            <p className="mt-3 font-medium text-gray-900">
              Data obtained from Google APIs will not be used for advertising, sold to third parties, or
              used for any purpose other than providing the Service to you.
            </p>
          </section>

          {/* 4. Sharing with Third Parties */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Sharing with Third Parties</h2>
            <p>
              The Company does not sell, rent, or share your personal information or Google user data
              with third parties, except in the following cases:
            </p>
            <ul className="mt-3 list-disc list-inside space-y-2">
              <li>
                <strong>Legal requirements:</strong> When we receive a legally binding disclosure order
                from a court or government authority.
              </li>
              <li>
                <strong>Service providers needed to provide the Service:</strong> To provide the Service, we entrust the handling of personal data to the following providers located outside Japan.
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-sm border-collapse border border-gray-200">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Provider</th>
                        <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Country</th>
                        <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">What we entrust</th>
                        <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Region where data is stored</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-gray-200 px-4 py-2">Supabase, Inc.</td>
                        <td className="border border-gray-200 px-4 py-2">United States</td>
                        <td className="border border-gray-200 px-4 py-2">Authentication and database (accounts, work logs, settings including the encrypted Toggl Track API token, usage figures and survey answers), relay with the iPhone and iPad app (encrypted content)</td>
                        <td className="border border-gray-200 px-4 py-2">Japan (Tokyo)</td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="border border-gray-200 px-4 py-2">Vercel Inc.</td>
                        <td className="border border-gray-200 px-4 py-2">United States</td>
                        <td className="border border-gray-200 px-4 py-2">Hosting of the Web version, encryption and decryption of the Toggl Track API token, compiling weekly reports, and analytics (Vercel Web Analytics)</td>
                        <td className="border border-gray-200 px-4 py-2">United States (Washington, D.C.)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="mt-3">For an overview of the personal information protection system of the United States, see <a href="https://www.ppc.go.jp/enforcement/infoprovision/laws/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">the materials on foreign legal systems</a> published by Japan's Personal Information Protection Commission (in Japanese). We entrust handling to these providers under each provider's data processing terms, and use them after checking the security measures they take.</p>
                <p className="mt-3"><strong>External services you connect yourself:</strong> The following services are not our service providers; they are services you set up and connect yourself. If you connect them, the information each service needs reaches its provider and is handled under that provider's policies.</p>
                <ul className="mt-1 ml-5 list-disc space-y-1">
                  <li>Google (Google LLC, United States): sign-in, reading Google Calendar and, if you turn it on, writing to it ("1-2")</li>
                  <li>Toggl Track (Toggl OÜ, Estonia): reading and writing time entries ("1-3")</li>
                  <li>Anthropic (Anthropic, PBC, United States): only if you turn on "Chat with Claude in the plan" in the Desktop version, through your own Claude Code and your own agreement ("1-11")</li>
                  <li>The provider of an AI app you register: only if you turn on "Let AI apps work with your plan" in the Desktop version ("1-11")</li>
                  <li>Hugging Face (Hugging Face, Inc.): only when the Desktop version obtains an AI model; no screen information is sent ("1-10")</li>
                  <li>GitHub (GitHub, Inc., United States): only when the Desktop version checks for a new version; it only reads the version number and sends no records, settings or account information ("1-10")</li>
                  <li>Slack: only if you enable weekly report delivery to Slack (to the Incoming Webhook you registered)</li>
                  <li>Apple (Apple Inc., United States): when you sign in with "Sign in with Apple" (see "1-1-2")</li>
                </ul>
                If you enable weekly report delivery to Slack, the report body is sent to the Incoming Webhook of
                the Slack workspace you registered. Screen images and the data used for screen analysis (screenshots and
                the content shown on your screen) are never sent to any of these providers; the aggregated figures and
                top distraction activity names included in the weekly report body are described in 1-4.
              </li>
            </ul>
            <p className="mt-3">The Desktop version does not send screen images, window titles, URLs or the timeline to any of the providers above or to anyone else. The Desktop version's AI runtime (the AI runtime built into the Desktop version (llama.cpp), or Ollama if you have installed it) runs on your Mac and is not our service provider (when an AI model is first obtained, the model files are downloaded from Hugging Face for the built-in AI runtime, or from Ollama's distribution service for Ollama; no screen information is sent at that time).</p>
            <p className="mt-3">If you turn on "Let AI apps work with your plan" in the Desktop version's settings and register an AI app that supports MCP (such as Claude or ChatGPT) yourself, that app reads and edits the tasks in your "Plan" (task titles, project names, estimates, planned dates and times, due dates, priorities and completion status). If you have connected Google Calendar, it can also read the events shown in your Plan (titles, start and end times). Task and event content is sent to the provider of that app and handled under its privacy policy. It does not pass through our servers. Screen images, window titles, URLs, work logs and the timeline are not shared. This feature is off by default and can be turned off at any time in the settings.</p>
            <p className="mt-3">If you turn on "Chat with Claude in the plan" in the Desktop version's settings (off by default), the text you type in the chat box, and the planner tasks (title, project, estimate, planned date and time, due date, priority, status) and Google Calendar events (title, start and end time) that Claude reads to organize your tasks, are sent to Anthropic, PBC <strong>through Claude Code installed on your own Mac and your own Anthropic account</strong>, and are handled under Anthropic's privacy policy and terms. We are not a party to this communication: it does not pass through our servers, and we do not hold an Anthropic API key. Screen images, on-screen text, window titles, URLs, work logs and daily reports are not sent through this feature either. Claude can only view, add, change and complete planner tasks and view calendar events; it cannot delete anything or perform other operations. However, if "Also add planned blocks to Google Calendar" is on, blocks of tasks that Claude adds or changes are also created, updated or deleted as Google Calendar events by that feature (the event of a task taken off the timeline is deleted).</p>
          </section>

          {/* 5. Data Retention and Deletion */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Data Retention and Deletion</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Data Type</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Retention Period</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">Deletion Trigger</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Google account information</td>
                    <td className="border border-gray-200 px-4 py-2">While account is active</td>
                    <td className="border border-gray-200 px-4 py-2">Account deletion or Google access revocation</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Google Calendar data</td>
                    <td className="border border-gray-200 px-4 py-2">Not stored (display only)</td>
                    <td className="border border-gray-200 px-4 py-2">—</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Toggl API token (encrypted on our server; the Desktop version also stores it in your Mac's Keychain)</td>
                    <td className="border border-gray-200 px-4 py-2">Until you delete it</td>
                    <td className="border border-gray-200 px-4 py-2">When you clear it in Settings, or on account deletion. The Keychain copy: when you sign out of the Desktop version</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Work logs</td>
                    <td className="border border-gray-200 px-4 py-2">While account is active</td>
                    <td className="border border-gray-200 px-4 py-2">User deletes individual logs, clears all logs, or deletes the account</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Screen images and analysis data</td>
                    <td className="border border-gray-200 px-4 py-2">Not stored (processed on your device, never uploaded)</td>
                    <td className="border border-gray-200 px-4 py-2">—</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Desktop version screen images</td>
                    <td className="border border-gray-200 px-4 py-2">Not written to disk (cache deleted after analysis; the latest screen and 30 recent work logs' screens kept in app memory for display)</td>
                    <td className="border border-gray-200 px-4 py-2">Cache: after each analysis. Memory: when you quit the app, sign out, or turn off “Show captured screens in the app” in Settings</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Desktop version timeline (on device)</td>
                    <td className="border border-gray-200 px-4 py-2">90 days by default (configurable)</td>
                    <td className="border border-gray-200 px-4 py-2">Automatically after the period. Removing the app does not delete it; to delete everything, delete the <code className="bg-gray-100 px-1 rounded text-sm">~/Library/Application Support/com.flownudge.desktop</code> folder</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Desktop version sign-in data and integration tokens (on-device Keychain)</td>
                    <td className="border border-gray-200 px-4 py-2">Until you sign out or disconnect</td>
                    <td className="border border-gray-200 px-4 py-2">On sign-out or disconnection</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Desktop version timer time entries and projects (on device)</td>
                    <td className="border border-gray-200 px-4 py-2">No retention period (kept on your device until deleted)</td>
                    <td className="border border-gray-200 px-4 py-2">Entries: when you delete them one by one. When you delete the folder</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Desktop version daily reports (on device)</td>
                    <td className="border border-gray-200 px-4 py-2">No retention period (kept on your device until deleted)</td>
                    <td className="border border-gray-200 px-4 py-2">When you use "Delete this Mac's records" in Settings, or delete the folder</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Work logs (Desktop version, if "Keep on this Mac" is chosen; on your device)</td>
                    <td className="border border-gray-200 px-4 py-2">90 days by default (configurable)</td>
                    <td className="border border-gray-200 px-4 py-2">Automatically after the period; when the folder is deleted</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Usage figures (Desktop version)</td>
                    <td className="border border-gray-200 px-4 py-2">Until you delete your account</td>
                    <td className="border border-gray-200 px-4 py-2">On account deletion</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Survey answers (Desktop version)</td>
                    <td className="border border-gray-200 px-4 py-2">Until you delete your account</td>
                    <td className="border border-gray-200 px-4 py-2">On account deletion</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Weekly report settings (delivery email, Slack Webhook URL, etc.)</td>
                    <td className="border border-gray-200 px-4 py-2">Until you change or delete them</td>
                    <td className="border border-gray-200 px-4 py-2">When changed in Settings, or on account deletion</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Diagnostic log (Desktop version; on your device)</td>
                    <td className="border border-gray-200 px-4 py-2">Latest 300 records, up to 14 days</td>
                    <td className="border border-gray-200 px-4 py-2">Oldest removed automatically; "Clear" in Settings; when the folder is deleted</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Diagnostic logs and inquiries you send us</td>
                    <td className="border border-gray-200 px-4 py-2">1 year after the matter is closed</td>
                    <td className="border border-gray-200 px-4 py-2">After the period</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Records received from your iPhone or iPad (Desktop version; on your device; if connected)</td>
                    <td className="border border-gray-200 px-4 py-2">14 days</td>
                    <td className="border border-gray-200 px-4 py-2">Automatically after the period; when the folder is deleted</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Desktop version usage-limit records (on your device, per signed-in user, if the feature is on)</td>
                    <td className="border border-gray-200 px-4 py-2">Usage time: the current day. Targets (apps and sites): until you delete them</td>
                    <td className="border border-gray-200 px-4 py-2">Usage time: after the date changes, at the next app launch or the next count. Targets: when you delete them in settings. Both: when the folder is deleted</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Planner chat conversations (if the feature is on)</td>
                    <td className="border border-gray-200 px-4 py-2">Not stored by the app (gone when the screen is closed)</td>
                    <td className="border border-gray-200 px-4 py-2">Storage on the Claude Code and Anthropic side follows your Claude Code settings and Anthropic's policies</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Content placed on the relay with your iPhone or iPad (encrypted)</td>
                    <td className="border border-gray-200 px-4 py-2">Until the other device receives it or it is replaced with newer content; at most 7 days</td>
                    <td className="border border-gray-200 px-4 py-2">Automatically when received, when replaced, or when the period ends; when you disconnect the device; when you delete your account</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Record of connected devices (a number for each device)</td>
                    <td className="border border-gray-200 px-4 py-2">Until you disconnect the device</td>
                    <td className="border border-gray-200 px-4 py-2">When you disconnect the device; when you delete your account</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Relay keys (in your Mac's Keychain for the desktop version; on the device for the iPhone and iPad app)</td>
                    <td className="border border-gray-200 px-4 py-2">Until you disconnect the device</td>
                    <td className="border border-gray-200 px-4 py-2">When you disconnect the device; for other users' keys, when you use "Delete this Mac's records" in the desktop version</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Record of your deletion request (when you requested it, from which app, and when the "Sign in with Apple" connection was revoked)</td>
                    <td className="border border-gray-200 px-4 py-2">Until the deletion is complete</td>
                    <td className="border border-gray-200 px-4 py-2">When your account is deleted</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3">We do not take backups of the data on our servers. Deleted data therefore does not remain in any backup.</p>
          </section>

          {/* 6. Your Rights */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Your Rights</h2>
            <p>You can exercise the following rights at any time:</p>
            <ul className="mt-3 list-disc list-inside space-y-2">
              <li>
                <strong>Revoke Google access:</strong> Visit the{" "}
                <a
                  href="https://myaccount.google.com/permissions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Google Account Permissions page
                </a>{" "}
                to revoke the Service's access. After revocation, the Service stops fetching your Google Calendar
                events. To delete the account information we have stored (name, email address, etc.), use the
                account deletion process below.
              </li>
              <li>
                <strong>Delete work logs:</strong> You can delete individual logs, or delete all logs at once
                with "Clear all", directly within the Service.
              </li>
              <li><strong>Deleting on-device data of the Desktop version:</strong> The timeline is deleted automatically after its retention period. You can delete timer time entries one by one in the app. On-device records (the timeline, work logs kept on this Mac, daily reports, Plan tasks, timer records and so on) can be deleted all at once with "Delete this Mac's records" in Settings. All on-device data (timeline, timer entries, daily reports) is removed by deleting the <code className="bg-gray-100 px-1 rounded text-sm">~/Library/Application Support/com.flownudge.desktop</code> folder in Finder. Signing out deletes the sign-in data and tokens stored in the Keychain. Work logs stored in your account (in the cloud) can be deleted from the Web version (individually or all at once).</li>
              <li><strong>Revoking Desktop version permissions:</strong> You can revoke Screen Recording, Accessibility and Automation permissions at any time in macOS System Settings {">"} Privacy & Security. The related features will stop working.</li>
              <li>
                <strong>Deleting your account and data:</strong> If you use the iPhone and iPad app, you can request deletion from "Delete Account" in the app's settings. Because the request comes from you while signed in, we do not send a confirmation email. Within 30 days after receiving the request, we will delete the data listed below and notify you at the email address you use to sign in. After the request, the iPhone and iPad app signs you out automatically; please sign out of the desktop and Web versions yourself. To withdraw a request, contact us at the address below.
                <p className="mt-2">To delete your account from the desktop or Web version, please contact us at the address below from the email address you use to sign in, stating that you wish to delete your account. To confirm your identity, we will send a confirmation email to that address; please reply to it. Within 30 days after confirmation, we will delete the following data and notify you by email. There is no fee.</p>
                <ul className="mt-1 ml-5 list-disc space-y-1">
                  <li>Your account (sign-in information)</li>
                  <li>Work logs and summary reports stored on our servers</li>
                  <li>Your settings (including analysis rules, activity categories, the encrypted Toggl Track API token and weekly report settings)</li>
                  <li>Usage figures and survey answers</li>
                  <li>Content placed on the relay with your iPhone or iPad, and the record of connected devices</li>
                  <li>The record of your deletion request</li>
                  <li>The "Sign in with Apple" connection (if you signed in with Apple and request deletion from the iPhone and iPad app, we ask Apple to revoke the Service's connection at the time of the request; if it could not be revoked, or if you request deletion from the desktop or Web version, our completion notice explains how to remove it yourself)</li>
                </ul>
                <p className="mt-2">You can also remove the "Sign in with Apple" connection yourself: in iPhone Settings, open your Apple Account, then "Sign in with Apple".</p>
                <p className="mt-2">We cannot delete data on your Mac; please delete it as described in "1-12". Please sign out of the Desktop and Web versions before the deletion. You can disconnect your Google account from the Google Account permissions page.</p>
              </li>
              <li>
                <strong>Requests for disclosure, correction, suspension of use, etc.:</strong> If you wish us to notify you of the purposes of use of, disclose (including records of provision to third parties), correct, add to or delete, suspend the use of or erase, or stop providing to third parties, personal data about you that we hold, please contact us at the address below from the email address you use to sign in. After confirming your identity in the same way as above, we will respond within 30 days. There is no fee. Disclosure is, in principle, provided as electronic data (by email).
              </li>
            </ul>
          </section>

          {/* 7. Cookies and Local Storage */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Cookies and Local Storage</h2>
            <p>The Service uses cookies and local storage for the following purposes:</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>
                <strong>Session cookie:</strong> Maintaining your logged-in state (up to 30 days)
              </li>
              <li>
                <strong>Local storage:</strong> Storing user preferences such as the display language, backup
                copies of your work-type categories and break/idle reminder settings, and the history of task
                names you entered in the manual timer (Toggl credentials are kept here temporarily only when they
                cannot be saved to the database)
              </li>
              <li>
                <strong>Analytics:</strong> We use Vercel Web Analytics to measure page views in aggregate to
                improve the Service. It does not use cookies and does not collect personally identifying information.
              </li>
            </ul>
            <p className="mt-3">
              You may disable cookies in your browser settings, but this may prevent the login feature
              from working properly.
            </p>
          </section>

          {/* 8. Security */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">8. Security Measures We Take</h2>
            <p>To prevent leakage, loss or damage of personal data, we take the following measures.</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li><strong>Basic policy:</strong> We have established this Policy and handle personal data appropriately.</li>
              <li><strong>Organizational measures:</strong> We have appointed a person responsible for handling personal data (the Representative Director) and limit who can use the database dashboard.</li>
              <li><strong>Human measures:</strong> We inform those who handle personal data of the rules for handling it.</li>
              <li><strong>Physical measures:</strong> We limit the devices used to access the dashboard, and those devices use screen lock and disk encryption.</li>
              <li><strong>Technical measures:</strong> HTTPS encryption of communications; row-level security in the database (only your own rows can be read and written); encryption of the Toggl Track API token (the key is kept separately from the database); two-step verification for dashboard accounts; HttpOnly and SameSite attributes on session cookies; and a design that does not send screen images or analysis data off your device.</li>
              <li>Sign-in data and the Google Calendar and Toggl Track integration tokens of the Desktop version are stored in the macOS Keychain (if the Keychain cannot be written, they are kept only in memory until you quit the app, not written to a file). The Toggl Track API token is encrypted on our server and stored in your account</li>
              <li>The Desktop version only connects to an AI runtime on your Mac itself (localhost)</li>
              <li>The Desktop version does not auto-update and does not send crash reports (you update it by downloading a new version). Sending aggregate usage figures can be turned off in Settings</li>
              <li><strong>Understanding the external environment:</strong> We entrust the handling of personal data to providers in the United States ("4."). We take measures after understanding that country's personal information protection system.</li>
            </ul>
          </section>

          {/* 9. Children's Privacy */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">9. Children's Privacy</h2>
            <p>
              The Service is not directed at children under the age of 13, and we do not knowingly
              collect data from children under 13. If we become aware that data from a child under 13
              has been collected unintentionally, we will delete it promptly.
            </p>
          </section>

          {/* 10. Third-Party Privacy Policies */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">
              10. Third-Party Service Privacy Policies
            </h2>
            <p>
              Please review the privacy policies of the third-party services the Service integrates
              with:
            </p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Google Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="https://toggl.com/track/privacy-policy/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Toggl Track Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="https://supabase.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Supabase Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="https://huggingface.co/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Hugging Face Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="https://www.anthropic.com/legal/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Anthropic Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="https://vercel.com/legal/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Vercel Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  GitHub Privacy Statement
                </a>
              </li>
              <li>
                <a
                  href="https://www.apple.com/legal/privacy/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Apple
                </a>
              </li>
            </ul>
          </section>

          {/* 11. Changes to This Policy */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">11. Changes to This Policy</h2>
            <p>
              The Company may update this Privacy Policy from time to time. Material changes will be
              communicated within the Service or by email. The updated policy takes effect when posted
              on this page.
            </p>
            <p className="mt-3">Users of the Desktop version will also be notified on the app's screen or by email to their registered address.</p>
          </section>

          {/* 12. Contact */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">12. Business Information and Contact</h2>
            <p>For questions about this Policy, requests for disclosure, correction or deletion of personal data, and complaints, please contact us at:</p>
            <div className="mt-3 p-4 bg-gray-50 rounded-lg text-sm">
              <ul className="list-disc list-inside space-y-1">
                <li>Name of business: Actra, Inc.</li>
                <li>Address: Fukuoka Growth Next, 2-6-11 Daimyo, Chuo-ku, Fukuoka-shi, Fukuoka, Japan</li>
                <li>Representative: Hiroto Takeuchi, Representative Director</li>
                <li>Person responsible for personal data: Representative Director</li>
                <li>Contact and complaints: <a href="mailto:support-flownudge@actra.co.jp" className="text-blue-600 hover:underline">support-flownudge@actra.co.jp</a></li>
              </ul>
            </div>
            <p className="mt-3">How to make a request is described in "6. Your Rights".</p>
          </section>

          {/* Footer links */}
          <div className="pt-6 border-t border-gray-200 flex gap-6 text-sm">
            <Link href="/terms/en" className="text-blue-600 hover:underline">
              Terms of Service
            </Link>
            <Link href="/privacy" className="text-blue-600 hover:underline">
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
