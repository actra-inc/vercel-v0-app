import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "プライバシーポリシー | FlowNudge",
  description: "FlowNudge のプライバシーポリシー",
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* ヘッダー */}
        <div className="mb-10">
          <Link href="/" className="text-sm text-blue-600 hover:underline">
            ← FlowNudge トップへ
          </Link>
          <h1 className="mt-4 text-3xl font-bold text-gray-900">プライバシーポリシー</h1>
          <p className="mt-2 text-sm text-gray-500">最終更新日：2026年10月3日</p>
        </div>

        <div className="space-y-8 text-gray-700 leading-relaxed">
          {/* はじめに */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">はじめに</h2>
            <p>
              株式会社Actra（以下「当社」）は、「FlowNudge」（以下「本サービス」）において収集するユーザーの個人情報および Google
              ユーザーデータの取り扱いについて、本プライバシーポリシーに定めます。
            </p>
            <p className="mt-3">
              本サービスは、Google API サービスを通じて取得したデータを、
              <a
                href="https://developers.google.com/terms/api-services-user-data-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                Google API サービスのユーザーデータに関するポリシー
              </a>
              （Limited Use 要件を含む）に従って取り扱います。
            </p>
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm space-y-1">
              <p className="font-semibold text-gray-900">Google API データの利用制限（Limited Use）</p>
              <p>本サービスが Google API を通じて取得したユーザーデータは、以下の目的にのみ使用します。</p>
              <ul className="mt-2 list-disc list-inside space-y-1">
                <li>ユーザーへの本サービス機能の提供・改善</li>
                <li>適用される法令の遵守</li>
              </ul>
              <p className="mt-2">
                本サービス（FlowNudge）が Google OAuth API を通じて取得したユーザーデータ（カレンダー情報等）を、<strong>汎用的な AI モデルまたは機械学習モデルの開発・学習・改善を目的として使用することは一切ありません。</strong>
                また、当該データを第三者に販売・共有・転用することはありません。
              </p>
            </div>
            <p className="mt-3">本ポリシーは、Web ブラウザで利用する本サービス（以下「Web 版」）と、macOS 用のデスクトップアプリ「FlowNudge デスクトップ」（以下「デスクトップ版」）の両方に適用されます。デスクトップ版に固有の取り扱いは、各節の「デスクトップ版」の項に記載します。</p>
            <p className="mt-3">デスクトップ版の「作業ログ」は、ユーザーが選んだ保存先（お使いの Mac の中、または当社のサーバー）に保存します。どの情報がお使いの Mac の外に出るかは、本ポリシーの各節と「1-7」以降の節に記載します。</p>
          </section>

          {/* 1. 収集する情報 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">1. 収集する情報</h2>

            <h3 className="text-base font-semibold text-gray-800 mt-4 mb-2">
              1-1. Google アカウント情報（Google OAuth 認証時）
            </h3>
            <p>
              Google アカウントでログインする際、以下の OAuth スコープを通じて情報を取得します。
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">OAuth スコープ</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">取得するデータ</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">使用目的</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2"><code className="bg-gray-100 px-1 rounded">openid</code></td>
                    <td className="border border-gray-200 px-4 py-2">Google アカウント ID</td>
                    <td className="border border-gray-200 px-4 py-2">ユーザー認証・アカウントの一意識別</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2"><code className="bg-gray-100 px-1 rounded">profile</code></td>
                    <td className="border border-gray-200 px-4 py-2">氏名・プロフィール画像 URL</td>
                    <td className="border border-gray-200 px-4 py-2">ログイン中ユーザーの画面表示・アバター表示</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2"><code className="bg-gray-100 px-1 rounded">email</code></td>
                    <td className="border border-gray-200 px-4 py-2">メールアドレス</td>
                    <td className="border border-gray-200 px-4 py-2">アカウント識別・ログイン管理</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-1-2. ログインの方法（Google・Apple）
            </h3>
            <p>本サービスには、Google アカウント、または Apple ID（「Apple でサインイン」）でログインできます。</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li><strong>Google でログインした場合：</strong> Google から、メールアドレス・お名前・プロフィールの画像と、Google のアカウントの識別子を受け取ります。</li>
              <li><strong>Apple でサインインした場合：</strong> Apple から、メールアドレスと、Apple のアカウントの識別子を受け取ります。初めてサインインするときに、Apple の画面でお名前を共有することを選んだ場合は、お名前も受け取ります（アカウントの情報として保存し、表示には使いません）。Apple の「メールを非公開」を選んだ場合、当社が受け取るのは Apple が作る転送用のメールアドレスで、実際のメールアドレスは受け取りません。</li>
              <li><strong>方法の結び付け：</strong> デスクトップ版の設定で、いまのアカウントに、もう一方のログインの方法（Google または Apple）を結び付けることができます。結び付けると、どちらでログインしても同じアカウント（同じ作業ログ・設定）になります。結び付けは、ユーザーが操作した場合だけ行います。</li>
              <li>Apple でサインインした場合も、Google カレンダーの連携は、別に Google アカウントでつなぐことで使えます（「1-2」）。</li>
            </ul>
            <p className="mt-3">これらの情報は、ログインとアカウントの識別だけに使います。</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-2. Google カレンダーデータ（カレンダー連携時）
            </h3>
            <p>
              Web 版は <code className="bg-gray-100 px-1 rounded text-sm">https://www.googleapis.com/auth/calendar.readonly</code> スコープを使用して、ユーザーのプライマリカレンダーから当日の予定を取得します。デスクトップ版が読み取る範囲は、下記の「デスクトップ版」の項のとおりです。
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">取得するデータ</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">使用目的</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">イベントタイトル</td>
                    <td className="border border-gray-200 px-4 py-2">当日の予定一覧の表示</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">開始・終了日時</td>
                    <td className="border border-gray-200 px-4 py-2">予定の時刻表示・現在進行中の予定検知</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">イベントの説明文</td>
                    <td className="border border-gray-200 px-4 py-2">予定の詳細表示</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">カラー ID</td>
                    <td className="border border-gray-200 px-4 py-2">カレンダーカラーによる視覚的な分類表示</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm bg-blue-50 border border-blue-100 rounded p-3">
              カレンダーデータは表示目的のみに使用し、当社のサーバーに永続的に保存しません。
            </p>

            <p className="mt-3"><strong>デスクトップ版：</strong> デスクトップ版は同じスコープ（<code className="bg-gray-100 px-1 rounded text-sm">calendar.readonly</code>）で、Google カレンダーを端末から直接読み取ります。読み取るのは、ユーザーが設定で選んだカレンダー（既定はメインのカレンダーだけ。最大 10 個）です。ユーザーが予定作業の取得元として Google カレンダーを選んだ場合は、現在時刻から 8 時間以内の予定（イベントタイトル・開始・終了日時・色・種類・出欠の状態）を取得し、「いま進行中の予定」を予定作業として画面解析に使います。「計画」の機能（既定でオフ）を有効にしている場合は、計画の時間軸に表示する日・週の範囲（過去の日を含みます）の予定も取得して表示します。このほか、読み取るカレンダーを設定の画面で選べるようにするため、カレンダーの一覧（カレンダーの名前と色）を取得します。また、接続した Google アカウントを設定の画面に表示するため、そのアカウントのメールアドレスを取得し、お使いの Mac のキーチェーンに保存します。予定の参加者の情報は、会議中かどうかと、ユーザー自身が欠席と回答した予定かどうかを判断するためにだけ、お使いの Mac の中で使い、保存しません。読み取りのために Google に送るのは、認証の情報と、読み取るカレンダーの指定と、取得する時刻の範囲だけです（予定の作成・変更・削除は、ユーザーが設定でオンにした機能と、ユーザーが計画の時間軸で予定を動かしたときだけ行います。下記「計画の枠を Google カレンダーに入れる」ほか 3 つの項目のとおりです）。取得した予定・カレンダーの一覧そのものは当社のサーバーに保存しません。ただし、予定のタイトルが予定作業として判定の結果の要約（作業ログの「詳細」）に入ることがあり、その場合は作業ログの一部として保存されます。カレンダーへの接続は、ログインとは別に Google の同意画面で許可していただきます。カレンダーへのアクセスに使うトークンと、それを更新するためのトークン（リフレッシュトークン）は、お使いの Mac のキーチェーンに保存し、更新は端末から Google に直接行います（当社のサーバーを経由せず、当社が受け取ることもありません）。ログアウトすると、これらのトークンは端末から削除されます。Google 側で連携を取り消すには、Google アカウントの「サードパーティ製のアプリとサービス」から行えます。</p>
            <p className="mt-3">また、Google カレンダーへのアクセスを許可している場合（取得元に関わらず）、デスクトップ版は「解析していないときに知らせる」（既定でオン）の知らせを出す時刻が来たときにだけ、現在時刻にかかる予定を取得し、自分のほかに参加者がいるか（会議中か）をお使いの Mac の中で確かめます。会議中なら知らせを出しません。また、「会議の予定のときに通知を止めるか聞く」（既定でオン）を有効にしている場合は、画面の解析をしている間、10 分ごとに現在時刻から 30 分以内の予定を取得し（取得元が Google カレンダーのときは、予定作業のために取得した予定を使います）、自分のほかに参加者がいる予定が始まったら、その予定の終わりまで通知（または解析）を止めるかをお尋ねします。これらの確認に使った予定と参加者の情報は、保存も当社への送信もしません。</p>
            <p className="mt-3"><strong>デスクトップ版がカレンダーに書き込む場合：</strong> デスクトップ版は、次の 3 つの場合に限り、ユーザーが接続した Google アカウントのカレンダーに予定を作成・変更・削除します。このために、Google カレンダーの予定を作成・変更・削除する権限（https://www.googleapis.com/auth/calendar.events）をお願いします。</p>
            <ol className="mt-3 list-decimal list-inside space-y-1">
              <li>「計画の枠を Google カレンダーにも入れる」をオンにした場合（初期設定ではオフ）：「計画」の時間軸に置いた作業の名前と開始・終了の時刻を、予定として書き込み、作業を動かした・名前を変えた・削除したときに更新・削除します。</li>
              <li>「計測した記録を Google カレンダーにも入れる」をオンにした場合（初期設定ではオフ）：タイマーで計測を止めた記録の作業内容と開始・終了の時刻を、予定として書き込み、記録を直した・削除したときに更新・削除します。</li>
              <li>「計画」の時間軸で、ユーザーがもとからある予定を動かした・長さを変えた場合：その予定の開始・終了の時刻だけを書き換えます。ほかの参加者がいる予定では、動かす前に確認を表示し、ユーザーが選んだ場合に限り、Google から参加者に変更の案内メールが送られます。</li>
            </ol>
            <p className="mt-3">書き込むのは、作業の名前・開始と終了の時刻と、デスクトップ版が作った予定だと見分けるための印（ほかの人には表示されません）だけです。プロジェクト名・見積もり・期日・優先度・集中度・画面の内容・作業ログは書き込みません。書き込んだ予定は、そのカレンダーを共有している相手にも見えます。各機能の詳しい内容は「1-6」に記載します。</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-3. Toggl Track データ（任意連携）
            </h3>
            <p>ユーザーが任意で Toggl Track 連携を設定した場合、以下を取得します。</p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">取得するデータ</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">使用目的</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">保存場所</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Toggl API トークン</td>
                    <td className="border border-gray-200 px-4 py-2">Toggl API 認証</td>
                    <td className="border border-gray-200 px-4 py-2">当社のサーバーで暗号化して、ユーザーのアカウント（Supabase）に保存。デスクトップ版は、お使いの Mac のキーチェーンにも保存</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">ワークスペース ID</td>
                    <td className="border border-gray-200 px-4 py-2">Toggl API 認証</td>
                    <td className="border border-gray-200 px-4 py-2">ユーザーのアカウント（Supabase・本人のみアクセス可）</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">現在の作業記録（タスク名・開始時刻）</td>
                    <td className="border border-gray-200 px-4 py-2">作業タイマーの表示</td>
                    <td className="border border-gray-200 px-4 py-2">当社サーバーに保存しない</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="mt-3">Toggl Track の API トークンは、当社のサーバー（Vercel）で暗号化（AES-256-GCM）してから、ユーザーのアカウント（Supabase）に保存します。暗号化の鍵は当社のサーバーにだけ置き、データベースには置きません。ご本人がログインしているアプリから求められたときだけ、当社のサーバーで復号してお返しします。デスクトップ版は、受け取ったトークンをお使いの Mac のキーチェーンにも保存し（ログアウトすると削除します）、当社のサーバーにつながらないときはそれを使います。</p>
            <p className="mt-3"><strong>デスクトップ版：</strong> ユーザーが予定作業の取得元として Toggl Track を選んだ場合、デスクトップ版は端末から Toggl Track の API に直接問い合わせ、実行中の作業記録（説明・プロジェクト名・開始時刻）、直近 7 日分の作業記録の一覧（説明・プロジェクト・開始・終了時刻）、およびプロジェクト（名前・色）を取得します。実行中の作業記録は予定作業として使い、一覧はアプリ内の記録の画面に表示します。ユーザーが操作した場合は、Toggl Track の作業記録の開始・停止・書き換え（説明・プロジェクト・開始・終了時刻）・削除も行います。API トークンは、当社のサーバー（Vercel）で暗号化したうえで、ワークスペース ID とともにユーザーのアカウント（Supabase）に保存し、ご本人がログインしているアプリからの要求のときだけ、当社のサーバーで復号してお返しします。デスクトップ版は、お使いの Mac のキーチェーンにもトークンを保存し（ログアウトすると削除します）、当社のサーバーにつながらないときはそれを使います。取得した作業記録そのものは当社のサーバーに保存しません。ただし、作業記録の説明が予定作業として判定の結果の要約（作業ログの「詳細」）に入ることがあり、その場合は作業ログの一部として保存されます。</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-4. 画面解析データ（脱線検知機能使用時）
            </h3>
            <p>
              脱線検知機能を使用した際、ユーザーの開始操作によって取得した画面のスクリーンショット（ブラウザ内で縮小したもの）と、
              ユーザーが設定した「現在の予定作業」は、<strong>お使いの Chrome に内蔵された AI モデル（Gemini Nano）によって端末内で解析されます。</strong>
              スクリーンショット画像および画面に表示されていた内容は、当社のサーバーにも、Google を含む外部の AI サービスにも送信されません
              （Chrome の仕様上、内蔵モデルの利用時にデータが Google や第三者へ送られることはありません）。画像はどこにも保存されず、作業ログ一覧の表示用にブラウザのメモリ上で一時的に保持されるだけで、ページを閉じると消えます。
              当社が保存するのは、解析結果のテキスト（活動名・分類・作業種類・判定の確からしさ・集中度スコア・使用アプリ名・短い要約（日本語表示で40文字程度、英語表示で80文字程度））のみで、
              作業ログとしてユーザーのアカウント（Supabase）に保存されます。まとめレポート・日報の生成も、保存済みの作業ログを素材として端末内で行い、生成された文章は作業ログと同じ場所に保存されます。
              週次レポートの配信（任意。ユーザーが設定でオンにした場合のみ）では、当社のサーバーが作業ログから集計した内容（合計作業時間・平均集中度・生産的ログの割合・脱線回数・主な脱線先の活動名（上位3件）・作業種類ごとの時間）を本文に載せ、ユーザーの登録メールアドレス宛のメール（Resend 経由）、またはユーザーが登録した Slack の Incoming Webhook へ送信します。画像や作業ログの要約文は載せません。
            </p>

            <p className="mt-3"><strong>作業ログの説明文について：</strong> 作業ログの活動名・要約は、AI が画面を読んで書く短い説明文です。このため、画面に表示されていた人の名前や、文書・メールの題名などが含まれることがあります（長さは、日本語表示で 40 文字程度・英語表示で 80 文字程度までです）。デスクトップ版では、作業ログの保存先を「この Mac に保存（端末保存）」にすると、作業ログを当社のサーバーに送らず、お使いの Mac の中にだけ保存します（「1-6」）。お仕事で他の方の個人情報を画面に表示する方は、端末保存をおすすめします（「1-9」）。保存先を選ぶ前から本サービスをお使いの方は、選ぶまで「サーバーに保存」として動作します。</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-5. 作業ログデータ
            </h3>
            <p>
              ユーザーが本サービス内で記録した作業ログ（タスク名・カテゴリ・時刻・メモ等）は、
              Supabase（データベース）に保存されます。これらのデータはユーザー本人のみがアクセスできます。
            </p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-6. デスクトップ版で端末内に取得・処理する情報
            </h3>
            <p>デスクトップ版は、脱線検知とタイムトラッキングのために、以下の情報をお使いの Mac から取得します。<strong>これらは端末内で処理し、外部の AI サービスには送信しません。当社のサーバー（ユーザーのアカウント）に保存するのは、下記の解析結果のテキスト（アプリ名・サイトの名前やホスト名を含みます）だけです。</strong></p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">取得する情報</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">使用目的</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">保存</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">画面の画像（接続中のすべてのディスプレイ）</td>
                    <td className="border border-gray-200 px-4 py-2">作業内容の判定、アプリ内での表示（直近の画面・直近の作業ログの確認）</td>
                    <td className="border border-gray-200 px-4 py-2">端末内のメモリとアプリのキャッシュで一時的に処理します。キャッシュの画像は判定のたびに削除します。アプリ内に表示するため、直近の画面と直近 30 件の作業ログのときの画面をアプリのメモリに保持し、アプリの終了・ログアウト・表示を無効にしたときに消去します。ディスクへの保存・送信はしません</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">前面のアプリ名・アプリの識別子</td>
                    <td className="border border-gray-200 px-4 py-2">作業内容の判定、アプリ別の時間の集計</td>
                    <td className="border border-gray-200 px-4 py-2">端末内のタイムラインに保存</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">前面のウィンドウのタイトル</td>
                    <td className="border border-gray-200 px-4 py-2">作業内容の判定、タイムラインの表示</td>
                    <td className="border border-gray-200 px-4 py-2">端末内のタイムラインに保存（設定で保存しないようにできます）</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">ブラウザで表示中のページの URL</td>
                    <td className="border border-gray-200 px-4 py-2">作業内容の判定（サイトの判別）、サイトごとの時間の集計</td>
                    <td className="border border-gray-200 px-4 py-2">URL 全体は保存しません。サイトのホスト名（例：<code className="bg-gray-100 px-1 rounded text-sm">www.youtube.com</code>）だけを端末内のタイムラインに保存します。また、サイトのホスト名（例：<code className="bg-gray-100 px-1 rounded text-sm">docs.google.com</code>）を、作業ログの「使用アプリ名」の欄としてユーザーのアカウントに保存することがあります（下記）</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">無操作時間（最後にキーボード・マウスを操作してからの秒数）</td>
                    <td className="border border-gray-200 px-4 py-2">休憩・無操作のリマインド、無操作の時間を集計から除くため</td>
                    <td className="border border-gray-200 px-4 py-2">端末内のタイムラインに「無操作中かどうか」だけを保存。キー入力の内容は取得しません</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3"><strong>設定でオンにしたときだけ動く機能</strong></p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li><strong>アプリ・サイトの使用の制限：</strong> 決めたアプリ・サイト（対象）と、その日の使用時間を、ログインしているユーザーごとに分けて、お使いの Mac の中にだけ保存します。当社のサーバーには送信しません。同じ Mac で別のユーザーがログインしても、ほかのユーザーの対象や使用時間は表示されません（ただし、ユーザーごとに分ける前の版で保存した対象とその日の使用時間は、更新後に最初にログインしたユーザーに 1 回だけ引き継ぎます）。ログアウトしている間は、使用時間を数えません。</li>
              <li><strong>会議の予定のときの確認：</strong> 解析中にほかの参加者がいる予定が始まったとき、通知や解析を止めるかを確認するために、Google カレンダーの予定（開始・終了の時刻と参加者の有無）を読みます。読んだ予定はアプリのメモリにだけ置き、保存・送信しません。</li>
              <li><strong>計画の枠を Google カレンダーに入れる：</strong> デスクトップ版の設定で「計画の枠を Google カレンダーにも入れる」をオンにした場合（既定ではオフ）、「計画」の時間軸に置いた作業の名前と開始・終了の時刻を、ユーザーが接続した Google アカウントの、ユーザーが選んだカレンダーに予定として書き込み、作業を動かした・名前を変えた・時間軸から外した・削除したときに、その予定を更新・削除します。予定には、デスクトップ版が自分で作った予定だと見分けるための印（作業の番号）を、ほかの人には表示されない形で付けます。プロジェクト名・見積もり・期日・優先度・画面の内容・作業ログは送信しません。この機能のために、Google カレンダーの予定を作成・変更・削除する権限（calendar.events）をお願いします。書き込んだ予定は、そのカレンダーを共有している相手にも見えます。作業と予定の対応（予定の ID など）はお使いの Mac の中にだけ保存します。機能をオフにしても、書き込んだ予定は削除しません（Google カレンダーで削除できます）。「計画で Claude とチャットする」や「AI のアプリから計画を操作する」で追加・変更された作業も、同じように予定の作成・更新・削除の対象になります。</li>
              <li><strong>計測した記録を Google カレンダーに入れる：</strong> デスクトップ版の設定で「計測した記録を Google カレンダーにも入れる」をオンにした場合（既定ではオフ）、デスクトップ版のタイマーで計測を止めた記録（休憩を含みます）の作業内容と開始・終了の時刻を、ユーザーが接続した Google アカウントの、ユーザーが選んだカレンダーに予定として書き込み、記録を修正・削除したときに、その予定を更新・削除します。書き込むのは、機能をオンにした後に計測を止めた記録と、オンにした後に追加した記録だけです。予定には、デスクトップ版が自分で作った予定だと見分けるための印（記録の番号）を、ほかの人には表示されない形で付けます。プロジェクト名・集中度・画面の内容・作業ログは送信しません。Toggl で計測した記録は書き込みません。この機能には、計画の枠と同じ Google カレンダーの予定を作成・変更・削除する権限（calendar.events）を使います。書き込んだ予定は、そのカレンダーを共有している相手にも見えます。記録と予定の対応（予定の ID など）はお使いの Mac の中にだけ保存します。機能をオフにしても、書き込んだ予定は削除しません（Google カレンダーで削除できます）。</li>
              <li><strong>計画の時間軸で Google カレンダーの予定を動かす：</strong> デスクトップ版の「計画」の時間軸で、ユーザーが Google カレンダーの予定をドラッグして動かした場合、または長さを変えた場合に限り、その予定の開始・終了の時刻を、ユーザーが接続した Google アカウントの、その予定のあるカレンダーで書き換えます。送るのは新しい開始・終了の時刻だけで、予定のタイトル・説明・参加者などは変更しません。ユーザー以外の参加者がいる予定は、動かす前に確認を表示し、その確認の中でユーザーが「参加者に案内のメールを送る」を選んだ場合に限り、Google から参加者に変更の案内メールが送られます（選ばなかった場合も、参加者のカレンダー上の予定の時刻は変わります）。ほかの人が主催する予定や、書き込みの権限が無いカレンダーの予定は書き換えません。この機能には、計画の枠と同じ Google カレンダーの予定を作成・変更・削除する権限（calendar.events）を使います。どの予定を動かしたかは保存しません。</li>
            </ul>
            <p className="mt-3"><strong>診断ログ：</strong> デスクトップ版は、不具合の調査のため、アプリの注意・エラーの記録（エラーの種類・件数・処理の名前など。画面の内容や作業の名前は含みません）を、お使いの Mac の中に直近 300 件まで保存します。この記録は、ユーザーが設定画面からコピーして当社に送ったときだけ当社に届きます。設定画面の「消す」でいつでも削除できます。</p>
            <p className="mt-3">画面の判定は、お使いの Mac で動作する AI 実行環境（デスクトップ版に内蔵の AI 実行環境〈llama.cpp〉、またはユーザーが導入した Ollama）上の AI モデルで行います。画像・画面の内容・ウィンドウタイトル・URL を外部の AI サービスへ送ることはありません（URL から取り出したサイトのホスト名を作業ログに入れることについては下記）。デスクトップ版は、AI 実行環境の接続先としてお使いの Mac 自身（localhost）以外を受け付けません。</p>
            <p className="mt-3">端末内のタイムライン（時刻・アプリ名・サイトのホスト名・ウィンドウタイトル（任意）・その時点の予定作業と判定結果）は、お使いの Mac 内のデータベースにだけ保存し、保持期間は既定で 90 日です（設定で変更できます）。期間を過ぎたものは自動で削除します。</p>
            <p className="mt-3">タイマーの作業記録（作業内容・プロジェクト・開始・終了時刻）とプロジェクト（名前・色）、日報（日報の全文）、および「計画」の機能（既定でオフ）で登録した作業（作業名・プロジェクト名・見積もり・予定の日時・期日・優先度・完了の状態）も、お使いの Mac 内のデータベースにだけ保存し、当社のサーバーには保存・送信しません。これらには保持期間を設けておらず、ユーザーが削除するまで端末内に残ります。タイマーの作業記録はアプリから 1 件ずつ削除できます。端末内の記録（タイムライン・この Mac に保存した作業ログ・日報・計画の作業・タイマーの記録など）は、設定の「この Mac の記録を消す」でまとめて削除できます。作業ログをアカウントに保存できなかったときは、解析結果のテキストを、保存できるまで端末内に一時的に置きます。</p>
            <p className="mt-3">端末内のデータは、ログアウトやアプリの削除では消えません。すべて消すには、Finder で <code className="bg-gray-100 px-1 rounded text-sm">~/Library/Application Support/com.flownudge.desktop</code>・<code className="bg-gray-100 px-1 rounded text-sm">~/Library/Caches/com.flownudge.desktop</code>・<code className="bg-gray-100 px-1 rounded text-sm">~/Library/WebKit/com.flownudge.desktop</code> の 3 つのフォルダを削除してください。端末内のデータは、Mac のバックアップ（Time Machine など）にも含まれます（AI モデルを除きます）。1 台の Mac を複数の人で使う場合は、macOS のユーザーを人ごとに分けてください。同じ macOS のユーザーのままデスクトップ版のアカウントだけを替えた場合、端末内のデータはファイルとして互いに読めます（端末内のデータベースは暗号化していません）。</p>
            <p className="mt-3">内蔵の AI 実行環境を使う場合、AI モデルは初めて使うときに Hugging Face（huggingface.co）からお使いの Mac にダウンロードし、上記のフォルダ（<code className="bg-gray-100 px-1 rounded text-sm">models</code>）に保存します。このとき画面の情報は送信しません。</p>
            <p className="mt-3">デスクトップ版では、作業ログ（下記の解析結果のテキストとまとめレポート）の保存先を、「この Mac に保存（端末保存）」と「サーバーに保存（サーバー保存）」から選べます（初回の設定で選び、あとから設定で変更できます。選ぶまでは「サーバーに保存」として動作します）。「この Mac に保存」を選んだ場合、作業ログは当社のサーバーに送信せず、お使いの Mac 内のデータベースに、ログインしているユーザーごとに分けて保存します。当社を含め、ほかの人は閲覧できません。この場合、作業ログは Web 版のダッシュボードと週次メールには表示されず、別の Mac には引き継がれません。保持期間は端末内のタイムラインと同じ（既定 90 日・設定で変更可）で、期間を過ぎたものは自動で削除します。「サーバーに保存」から「この Mac に保存」に変更した場合、アカウントにすでに保存されている作業ログのうち保持期間内のものを、お使いの Mac に複写します（アカウント側の作業ログは削除されません。削除は Web 版から行えます）。「この Mac に保存」から「サーバーに保存」に変更しても、それまで Mac に保存した作業ログは送信しません。以下の「端末の外に保存するもの」のうち作業ログとまとめレポートは、「サーバーに保存」を選んだ場合だけです。</p>
            <p className="mt-3">デスクトップ版が端末の外（ユーザーのアカウント（Supabase））に保存するのは、Web 版と同じ解析結果のテキスト（活動名・分類・作業種類・集中度スコア・使用アプリ名やサイト名・40文字程度の短い要約）、まとめレポート、ユーザー設定です。使用アプリ名の欄には、アプリ名のほか、ブラウザで表示していたサイトの名前（例：YouTube）またはサイトのホスト名（例：<code className="bg-gray-100 px-1 rounded text-sm">docs.google.com</code>。社内システムなど、名前を持たないサイトはホスト名そのもの）を入れることがあります。サイトの種類から作業内容が決まった場合は、活動名にもそのサイトの名前・ホスト名が入ることがあります。URL 全体（ページのパスや検索語など）やウィンドウタイトルは入れません。タイマーの作業記録・プロジェクト・日報・計画の作業は、上記のとおり含みません。</p>
            <p className="mt-3"><strong>要望の入力バー（音声入力・設定の自動の変更）：</strong> デスクトップ版の画面上部の入力バーに、ユーザーが書いた要望を入れると、お使いの Mac で動作する AI 実行環境が読み取り、要望に合うように一部の設定（リマインドの間隔・通知の音など）を変えます。判定のルール（「この作業は脱線にしない」などの決まり）は、AI が案を出すだけで、ユーザーが画面で「足す」を押したときだけ足します。要望の文は AI に渡すだけで、保存も当社への送信もしません。マイクのボタンで音声入力を使う場合は、話しているあいだだけマイクの音声を録り、お使いの Mac の中の音声認識（デスクトップ版に同梱した whisper.cpp）で文字にします。音声も文字も保存せず、当社にも Apple などの外部にも送りません。初めて使うときに、macOS がマイクの許可を求め、文字にするためのモデル（約 190MB）を Hugging Face から一度だけ取得します（取得の際に送るのはファイルの要求だけです）。変えた設定のうち、リマインドの間隔・判定の間隔は、これまでどおりユーザーのアカウントの設定として保存されます。判定のルールは、ユーザーが「足す」を押したときだけ、ユーザーのアカウントの設定として保存されます（Web 版の判定にも使われます）。</p>
            <p className="mt-3"><strong>デスクトップ版で使う macOS の権限</strong></p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">権限</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">用途</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">画面収録</td>
                    <td className="border border-gray-200 px-4 py-2">画面の画像を取得し、端末内で作業内容を判定するため。アクセシビリティが許可されていない、またはアプリがタイトルを公開しないときに、前面のウィンドウの名前をシステムのウィンドウ一覧から読み取るため</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">アクセシビリティ</td>
                    <td className="border border-gray-200 px-4 py-2">前面のアプリのウィンドウタイトルと、ブラウザで表示中のページの URL を読み取るため</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">オートメーション（ブラウザごと）</td>
                    <td className="border border-gray-200 px-4 py-2">アクセシビリティで URL を読み取れないブラウザから、表示中のページの URL を取得するため（ユーザーが設定画面で許可したブラウザに限ります）</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3">これらの権限で取得した情報は、上記「1-6」のとおり端末内でのみ処理します。デスクトップ版はキーボードの入力内容を記録しません。</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-7. 利用状況の集計とアンケート（デスクトップ版）
            </h3>
            <p>デスクトップ版は、サービスの改善と、どのくらいの方が続けて使っているか（継続率）を把握するため、次の利用状況の集計値を、ログインしているアカウントに結び付けて、日ごとに当社のサーバー（Supabase）に保存します。<strong>この送信は初期設定でオンになっています。</strong> 設定の「利用状況の集計を送る」でいつでも止められます。初回の設定の最後の画面でもお知らせし、その場で止められます（送信は、初回の設定の途中でも、ログインした時点から始まります）。</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>解析した回数と時間、脱線の回数、脱線から戻るまでの時間の中央値、「計画」の機能を使ったか</li>
              <li>初回の設定の各段階を終えた時刻（初めて起動した・許可がそろった・AI モデルが使えるようになった・初めて判定できた）</li>
              <li>アプリの版</li>
              <li>アプリが初回の起動時に作るランダムな番号（機器の識別子ではありません。同じ方が複数の Mac で使っている場合に、Mac ごとに数えるためのものです）</li>
            </ul>
            <p className="mt-3">画面の内容、画面の文字、ウィンドウタイトル、URL、アプリやサイトの名前、作業やタスクの名前、日報の内容、機器の識別子（シリアル番号など）は含みません。これらの集計値はアカウントに結び付いているため、匿名の統計ではありません。同じ Mac で別のアカウントがログインした場合は、この設定を初期の状態（オン）に戻し、もう一度お知らせします。</p>
            <p className="mt-3"><strong>アンケート：</strong> アプリ内のアンケートにお答えいただいた場合（任意）は、その回答（選択肢と、ご記入いただいた 500 文字までの文）を、アカウントに結び付けて保存します。アンケートの回答は、上の設定に関係なく、「送る」を押したときだけ送信します。ご記入の文には、ご自身や他の方の個人情報を書かないでください。</p>
            <p className="mt-3">利用状況の集計値とアンケートの回答は、サービスの改善と継続率の把握にだけ使い、広告や第三者への提供には使いません。保存期間は「5. データの保持と削除」のとおりです。</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-8. スマホの見守り（デスクトップ版・試しの機能）
            </h3>
            <p>デスクトップ版の「スマホの見守り（iPhone・iPad。試し）」は、試しの機能で、<strong>初期設定ではオフ</strong>です。オンにした場合だけ、次のように動作します。</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>iPhone・iPad の「ショートカット」アプリ、または FlowNudge の iPhone・iPad 用アプリから、同じ Wi‑Fi にある Mac のデスクトップ版へ、決めたアプリを開いた・閉じたこと（端末の名前・アプリの名前・時刻）、アプリの使用の制限の出来事（制限したアプリを開こうとしたこと・制限を一時的に解除したこと、その長さと、ユーザーが入力した理由）、その日に使った時間を送ります。</li>
              <li>Mac のデスクトップ版から iPhone・iPad へ、計測中かどうか・計測中の作業の名前・今日の「計画」の時間割り（作業名と時刻）を返します。</li>
              <li>「iPhone から計測を操作する」を別にオンにした場合だけ（初期設定ではオフ）、iPhone・iPad から計測の開始・停止と、今日の記録の修正ができます。</li>
              <li><strong>iPhone・iPad 用アプリとの通信（中継）：</strong> FlowNudge の iPhone・iPad 用アプリと Mac のデスクトップ版は、当社のサーバー（Supabase）を中継して、上記の情報をやりとりします。中継に置く内容は、<strong>お使いの Mac と iPhone・iPad だけが持つ鍵で暗号化</strong>します。鍵は、Mac の画面に出る QR コードを iPhone・iPad で読み取ったときだけ受け渡され、当社のサーバーには送りません。<strong>当社は、中継に置かれた内容（作業の名前・計画・アプリの名前・理由など）を読むことができません。</strong></li>
              <li><strong>当社が知ることのできる情報：</strong> 中継のために、当社のサーバーには、ユーザーのアカウント、つないだ端末ごとの番号、やりとりの種類（出来事・使用時間・計測の操作・Mac の様子・返事）、送った時刻、暗号化した内容の大きさが記録されます。Mac のデスクトップ版は、動いている間、iPhone・iPad に様子を知らせるために、おおむね 5 分ごとに暗号化した様子を書き直します。このため、当社は、Mac のデスクトップ版が動いている時間帯を知ることができます。これらは、中継の提供と障害の調査のためだけに使います。</li>
              <li><strong>保存の期間：</strong> 中継に置いた内容は、相手の端末が受け取ったとき、または新しい内容に書き直したときに消し、受け取られなくても最長 7 日で自動で消します（Mac の様子は、Mac が動いている間おおむね 5 分ごとに書き直し、Mac を使わなくなってから最長 7 日で消します。計測の操作とその返事は、受け取られなくても 1 時間ほどで消します）。つないだ端末の記録（番号）は、つなぎを外したとき、またはアカウントを削除したときに消します。</li>
              <li>同じ Wi‑Fi の中で直接つなぐ方法（試し）は、【要確認: 中継の入った版で閉じる／残す。決めて書く】。</li>
              <li>受け口は、この機能をオンにしたユーザーがデスクトップ版にログインしている間だけ開きます。同じ Mac で別のユーザーがログインした場合は、この機能をオフにし、合言葉を作り直します。</li>
              <li><strong>作業ログに記録されるもの：</strong> 「計測中に開いたら作業ログに載せる」（この機能の中の設定。初期設定ではオン）が有効な場合、Mac で計測している間に iPhone・iPad で起きた上記の出来事を、作業ログに記録します。作業ログには、端末の名前（「〇〇の iPhone」など、お名前を含むことがあります）、アプリや対象の名前、ユーザーが入力した理由（60 文字まで）が入ります。作業ログの保存先が「サーバーに保存」の場合は、これらも当社のサーバーに保存されます。</li>
            </ul>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-9. 医療機関など、個人情報を扱う職場でお使いの場合
            </h3>
            <p>医療機関など、患者さん・お客さまの情報が画面に表示される職場でデスクトップ版をお使いの場合は、作業ログの保存先に「この Mac に保存（端末保存）」を選んでください。初回の設定と設定の画面でも、そのようにおすすめしています。</p>
            <p className="mt-3">デスクトップ版は、登録されている電子カルテの画面、およびユーザーが設定で「中身を記録しない画面」に足したサイト・アプリ・ウィンドウの題名の言葉に当たる画面を、AI に見せず、画面の内容を作業ログに残しません（「記録しない画面での作業」などの決まった文だけを記録します）。ただし、次の画面は見分けられません。</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>前面にないウィンドウや、別のディスプレイに表示されている内容</li>
              <li>登録されていない、またはユーザーが足していない画面</li>
            </ul>
            <p className="mt-3">これらの画面の説明文には、画面に表示されていた患者さん・お客さまの名前などが含まれることがあります。作業ログの保存先が「サーバーに保存」の場合は、当社のサーバーに保存されます。所属先の規程に従い、必要に応じて「中身を記録しない画面」を足してお使いください。</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-10. AI モデルの取得（デスクトップ版）
            </h3>
            <p>デスクトップ版に内蔵の AI 実行環境を使う場合、画面の判定に使う AI モデルを、初めて使うときに一度だけ、Hugging Face（huggingface.co。Hugging Face, Inc. が運営）にある公開の置き場（Qwen の公式の置き場）からダウンロードします。音声入力を初めて使うときも、文字起こしのモデルを同じく Hugging Face（whisper.cpp の置き場）からダウンロードします。このとき送るのはファイルの要求だけで、画面の情報・音声・作業ログは送りません。ただし、通信の性質上、お使いの回線の IP アドレスが Hugging Face に届きます。取得するファイルの版と中身（ハッシュ値）は、アプリの中で固定して確かめています。ユーザーが導入した Ollama を使う場合は、Ollama の配布元からモデルを取得します。</p>
            <p className="mt-3">デスクトップ版は、新しい版が出たことをお知らせするため、1 日に 1 回ほど、GitHub（GitHub, Inc.。アメリカ合衆国）の公開の置き場から、最新の版の番号だけを読み取ります。このとき送るのは決まった要求だけで、FlowNudge の記録・設定・アカウントの情報・お使いの版は送りません。ただし、通信の性質上、お使いの回線の IP アドレスが GitHub に届きます。この確認は、デスクトップ版の設定（「新しい版を知らせる」）で止められます。</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-11. 計画を AI のアプリから操作する機能・チャット欄（デスクトップ版）
            </h3>
            <ul className="list-disc list-inside space-y-1">
              <li><strong>AI のアプリから計画を操作する（初期設定ではオフ）：</strong> オンにすると、デスクトップ版は、お使いの Mac の中だけで使える受け口（127.0.0.1）を開き、ユーザーが自分で登録した AI のアプリ（Claude、ChatGPT など MCP に対応したもの）が「計画」の作業を読み書きできるようにします。作業の内容は、そのアプリの提供元に送られ、その提供元のポリシーに従って取り扱われます（当社のサーバーは通りません）。</li>
              <li><strong>計画で Claude とチャットする（初期設定ではオフ）：</strong> チャット欄に入力した文と、Claude が読み取った「計画」の作業・Google カレンダーの予定は、<strong>ユーザー自身の Mac に入っている Claude Code と、ユーザー自身の Anthropic との契約（アカウント）を通じて</strong>、Anthropic, PBC に送られます。当社はこの通信の当事者ではなく、当社のサーバーを通らず、当社は Anthropic の API キーを持ちません。</li>
            </ul>
            <p className="mt-3">どちらの機能でも、画面の画像・画面の文字・ウィンドウタイトル・URL・作業ログ・日報は送りません。詳しくは「4. 第三者への情報提供」に記載します。</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-12. お使いの Mac に残るもの・消し方（デスクトップ版）
            </h3>
            <p>デスクトップ版は、次の情報をお使いの Mac の中に保存します。これらはログアウトしても消えません。</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>端末内のタイムライン（時刻・アプリ名・サイトのホスト名・ウィンドウタイトル〈設定で保存しないようにできます〉・その時点の予定作業と判定の結果）：既定で 90 日</li>
              <li>「この Mac に保存」を選んだ場合の作業ログ：タイムラインと同じ期間</li>
              <li>日報・「計画」の作業・タイマーの記録・端末の設定：削除するまで</li>
              <li>診断ログ（アプリの注意・エラーの記録）：直近 300 件・14 日まで</li>
              <li>スマホの見守りの記録（オンにした場合）：14 日</li>
              <li>ログイン情報と連携用のトークン：macOS のキーチェーンに保存し、ログアウトすると削除します</li>
            </ul>
            <p className="mt-3">これらは、お使いの Mac のバックアップ（Time Machine など）にも含まれます（AI モデルは除きます）。</p>
            <p className="mt-3"><strong>消し方：</strong> アプリを削除しても、これらは残ります。アプリの設定の「この Mac の記録を消す」でも、端末内の記録（タイムライン・この Mac に保存した作業ログ・日報・計画・タイマー・スマホの見守りの記録・診断ログ）をまとめて消せます（設定と AI モデルは残ります。当社のサーバーにある記録と、Google カレンダーに書き込んだ予定は消えません）。すべて消すには、先にアプリでログアウトしてから、Finder で次の 3 つのフォルダを削除してください：<code className="bg-gray-100 px-1 rounded text-sm">~/Library/Application Support/com.flownudge.desktop</code>・<code className="bg-gray-100 px-1 rounded text-sm">~/Library/Caches/com.flownudge.desktop</code>・<code className="bg-gray-100 px-1 rounded text-sm">~/Library/WebKit/com.flownudge.desktop</code>。手順はインストールの案内の「アンインストール」に記載しています。バックアップに残った分は、バックアップの設定に従って消えます。</p>
            <p className="mt-3"><strong>1 台の Mac を複数の人で使う場合：</strong> macOS のユーザーを人ごとに分けてください。デスクトップ版は、1 つの macOS ユーザーを 1 人で使う前提で作っています。同じ macOS ユーザーのまま別のアカウントでログインした場合は、前のアカウントの端末内の記録をこの Mac から消すかをお尋ねします（消さずに続けることはできません）。また、同じ macOS ユーザーの中では、アプリの画面に表示しなくても、端末内の記録はファイルとして互いに読めます（端末内のデータベースは暗号化していません）。</p>

            <h3 className="text-base font-semibold text-gray-800 mt-6 mb-2">
              1-13. iPhone・iPad 用アプリ
            </h3>
            <p>FlowNudge の iPhone・iPad 用アプリ（以下「iPhone 版」）は、次のように情報を扱います。</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>
                <strong>端末の中に置くもの：</strong> iPhone 版は、次の情報を、お使いの iPhone・iPad の中だけに置きます。
                <ul className="mt-1 ml-5 list-disc space-y-1">
                  <li>使用の制限の設定（制限する対象・ブロックの決まり）：ユーザーが消すまで</li>
                  <li>上限を決めた対象の、使った時間の記録（5 分刻み）：14 日</li>
                  <li>振り返りの記録（日ごとの、集中した時間とブロックの時間・回数、制限したアプリを開こうとした回数、許可・解除した回数）：62 日</li>
                  <li>Mac に送る前の出来事（制限したアプリを開こうとしたこと・一時的な許可とその長さ・ユーザーが入力した理由・時刻）：Mac に届いたら消します。届かないままのものは 14 日で消します</li>
                  <li>その日だけの印（「あと 5 分」「今日は解除」など）：日が変わると使いません</li>
                </ul>
                <p className="mt-2">これらは iPhone・iPad のバックアップ（iCloud またはコンピュータ）に含まれます。iPhone 版を削除すると、これらも削除されます。</p>
                <p className="mt-2">Mac のデスクトップ版とつなぐための鍵は、iPhone・iPad のキーチェーンに「この端末だけ」の設定で置きます。バックアップから別の端末へは移りません。iOS の仕組みにより、iPhone 版を削除しても、鍵が端末のキーチェーンに残ることがあります（同じ端末に入れ直すと使われます）。</p>
              </li>
              <li><strong>アプリの名前：</strong> 使用の制限で選んだアプリやウェブサイトは、iOS（スクリーンタイムの仕組み）が、中身の分からない符号として iPhone 版に渡します。iPhone 版は、選んだアプリの名前を知ることができません。iPhone 版の画面には iOS が本物のアプリの名前とアイコンを表示しますが、iPhone 版はそれを読み取れません。記録や知らせに出る名前は、ユーザーが対象（アプリの上限）やブロックに付けた名前です。</li>
              <li><strong>使用時間：</strong> iPhone 全体のスクリーンタイムの使用時間（アプリごとの数字）は、iOS が表示するもので、iPhone 版はその数字を読み取ることができず、端末の外に送りません。iPhone 版が分かるのは、ユーザーが上限を決めた対象について、5 分刻みのおおよその使った時間だけです（この時間は、つないだ Mac に送ります。「1-8」）。</li>
              <li><strong>スクリーンタイムの仕組みで得た情報：</strong> iPhone 版がスクリーンタイムの仕組み（Family Controls など）を通して得た情報（制限したアプリを開こうとしたこと・一時的な許可とその長さ・ユーザーが入力した理由 など）は、広告に使わず、第三者に提供しません。この情報は、お使いの iPhone・iPad と、ユーザーがつないだ Mac の中で扱い、当社が読める形では当社のサーバーに置きません。Mac との中継では、当社が読めない形に暗号化します（「1-8」）。Mac のデスクトップ版で作業ログの保存先を「サーバーに保存」にしている場合、この情報から作った作業ログの行は、ユーザーの端末だけが持つ鍵で暗号化してから当社のサーバーに置きます。当社は内容を読めません（当社に見えるのは、持ち主・時刻・大きさだけです）。同じアカウントでつないだほかの Mac でも表示できますが、Web 版には表示されず、作業ログの自動のまとめにも入れません。iPhone・iPad とすべての Mac で鍵をなくすと、この行は当社を含めてだれも読めなくなり、当社も元に戻せません。置いておく期間は62 日です。</li>
              <li><strong>iPhone 版から当社に送るもの：</strong> ログインのための情報（「1-1」「1-1-2」）、iPhone 版から依頼したアカウントの削除の依頼（「6」）、Mac との中継の暗号化した内容と、その種類・時刻・大きさ（「1-8」）です。通信には、アプリの名前・ビルドの番号・iOS の版（User-Agent）と、端末の言語の設定（Accept-Language）が付きます。iPhone 版には、クラッシュの報告・利用の解析・広告のための外部のプログラムは入っていません（ユーザーが iOS の設定で同意した場合に、Apple が集めるクラッシュの報告が当社に届くことがあります）。</li>
            </ul>
          </section>

          {/* 2. 収集しない情報 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">2. 収集しない情報</h2>
            <p>本サービスは以下のデータを収集・保存しません。</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>Web 版における、Google カレンダーの過去・未来のイベント（Web 版が取得するのは当日分のみ。デスクトップ版が取得する範囲は「1-2」のとおり）</li>
              <li>Google の連絡先・メール・ドライブ等の他サービスデータ</li>
              <li>Toggl Track の詳細な作業履歴（表示のみで保存しない）</li>
              <li>スクリーンショット画像そのもの（端末内で解析した後に破棄され、当社のサーバーにも外部の AI サービスにも送信されません）</li>
              <li>画面に表示されていた文章・データの生データ（端末の外へ出ません。保存されるのは解析結果の短いテキストのみ）</li>
              <li>クレジットカード情報・銀行口座情報等の決済情報</li>
              <li>デスクトップ版で取得した画面の画像、画面に表示されていた文字、ウィンドウタイトル、URL 全体（端末内で処理し、端末の外へ送信しません。URL から取り出したサイトの名前・ホスト名は、1-6 のとおり作業ログに入ることがあります）</li>
              <li>キーボードの入力内容（デスクトップ版が取得するのは、最後に操作してからの経過時間だけです）</li>
              <li>デスクトップ版のクラッシュレポート（デスクトップ版は送信しません。利用状況の集計値は、別の節のとおり送信します。初期設定でオン・設定で止められます）</li>
            </ul>
          </section>

          {/* 3. 情報の利用目的 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">3. 情報の利用目的</h2>
            <p>収集した情報は以下の目的にのみ使用します。</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>本サービスのログイン・認証機能の提供</li>
              <li>Google カレンダー連携による当日予定の表示</li>
              <li>Toggl Track 連携による作業タイマー表示</li>
              <li>作業脱線の検知・通知機能の提供</li>
              <li>作業ログの記録・管理・集計レポートの生成</li>
              <li>サービスの障害対応・品質向上</li>
              <li>デスクトップ版における、アプリ・サイトごとの作業時間の集計とタイムラインの表示（端末内で行います）</li>
              <li>サービスの改善と継続率の把握のための、利用状況の集計（「1-7」）</li>
              <li>アプリ内アンケートの集計（「1-7」）</li>
              <li>ユーザーが設定でオンにした場合の、Google カレンダーへの予定の書き込み（「1-2」）</li>
              <li>不具合の調査（ユーザーが送った診断ログを使います）</li>
            </ul>
            <p className="mt-3 font-medium text-gray-900">
              Google API から取得したデータを、広告配信や第三者への提供に使用することは一切ありません。取得したデータは本サービスの機能提供・改善のみに使用します。
            </p>
          </section>

          {/* 4. 第三者への情報提供 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">4. 第三者への情報提供</h2>
            <p>
              当社は、ユーザーの個人情報および Google ユーザーデータを第三者に販売・賃貸・共有しません。
              ただし、以下の場合を除きます。
            </p>
            <ul className="mt-3 list-disc list-inside space-y-2">
              <li>
                <strong>法令に基づく場合：</strong>裁判所・行政機関等から法令に基づく開示命令を受けた場合
              </li>
              <li>
                <strong>サービス提供に必要な委託先：</strong>本サービスの提供のため、以下の外国にある事業者に、個人データの取り扱いを委託しています。
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-sm border-collapse border border-gray-200">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">委託先</th>
                        <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">所在する国</th>
                        <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">委託する内容</th>
                        <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">データを置く地域</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-gray-200 px-4 py-2">Supabase, Inc.</td>
                        <td className="border border-gray-200 px-4 py-2">アメリカ合衆国</td>
                        <td className="border border-gray-200 px-4 py-2">認証とデータベース（アカウント・作業ログ・ユーザー設定〈暗号化した Toggl Track の API トークンを含む〉・利用状況の集計・アンケートの回答）、iPhone・iPad 用アプリとの中継（暗号化した内容）</td>
                        <td className="border border-gray-200 px-4 py-2">日本（東京）</td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="border border-gray-200 px-4 py-2">Vercel Inc.</td>
                        <td className="border border-gray-200 px-4 py-2">アメリカ合衆国</td>
                        <td className="border border-gray-200 px-4 py-2">Web 版のホスティング、Toggl Track の API トークンの暗号化と復号、週次レポートの作成、アクセス解析（Vercel Web Analytics）</td>
                        <td className="border border-gray-200 px-4 py-2">アメリカ合衆国（ワシントン D.C.）</td>
                      </tr>
                      <tr>
                        <td className="border border-gray-200 px-4 py-2">Resend, Inc.</td>
                        <td className="border border-gray-200 px-4 py-2">アメリカ合衆国</td>
                        <td className="border border-gray-200 px-4 py-2">週次レポートのメール配信（配信を有効にした場合のみ。宛先のメールアドレスと週次レポートの本文を渡します）</td>
                        <td className="border border-gray-200 px-4 py-2">【要確認: 確かめて入れる】</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="mt-3">アメリカ合衆国の個人情報の保護に関する制度の概要は、【要確認: 専門家と確かめて書く。個人情報保護委員会が公表している外国の制度の資料を参照】のとおりです。当社は、これらの事業者と【要確認: データの取り扱いに関する取り決め（DPA）を結んでいるか確かめて書く】、事業者が講じている安全管理の措置を確かめたうえで利用しています。</p>
                <p className="mt-3"><strong>ユーザーが自分で連携する外部サービス：</strong> 次のサービスは、当社の委託先ではなく、ユーザーが自分で設定して連携するサービスです。連携した場合、各サービスに必要な情報が、そのサービスの提供元に届き、提供元のポリシーに従って取り扱われます。</p>
                <ul className="mt-1 ml-5 list-disc space-y-1">
                  <li>Google（Google LLC。アメリカ合衆国）：ログイン、Google カレンダーの読み取りと、ユーザーがオンにした場合の書き込み（「1-2」）</li>
                  <li>Toggl Track（Toggl OÜ。エストニア）：作業記録の読み書き（「1-3」）</li>
                  <li>Anthropic（Anthropic, PBC。アメリカ合衆国）：デスクトップ版の「計画で Claude とチャットする」をオンにした場合だけ、ユーザー自身の Claude Code とユーザー自身の契約を通じて（「1-11」）</li>
                  <li>ユーザーが登録した AI のアプリの提供元：デスクトップ版の「AI のアプリから計画を操作する」をオンにした場合だけ（「1-11」）</li>
                  <li>Hugging Face（Hugging Face, Inc.）：デスクトップ版の AI モデルの取得のときだけ。画面の情報は送りません（「1-10」）</li>
                  <li>GitHub（GitHub, Inc.。アメリカ合衆国）：デスクトップ版の新しい版の確認のときだけ。版の番号を読むだけで、記録・設定・アカウントの情報は送りません（「1-10」）</li>
                  <li>Slack：週次レポートの Slack 配信を有効にした場合だけ（ユーザーが登録した Incoming Webhook へ）</li>
                  <li>Apple（Apple Inc.。アメリカ合衆国）：「Apple でサインイン」でログインした場合（「1-1-2」）</li>
                </ul>
                週次レポートの Slack 配信を有効にした場合は、ユーザー自身が登録した Slack ワークスペースの Incoming Webhook へ本文を送信します。
                画面の画像や画面解析に使うデータ（スクリーンショット・画面に表示されていた内容）は、いずれの事業者にも送信しません（週次レポートの本文に載る集計値と主な脱線先の活動名は、1-4 に記載のとおりです）。
              </li>
            </ul>
            <p className="mt-3">デスクトップ版は、画面の画像・ウィンドウタイトル・URL・タイムラインを、上記を含むいずれの事業者にも送信しません。デスクトップ版の AI 実行環境（デスクトップ版に内蔵の AI 実行環境〈llama.cpp〉、またはユーザーが導入した Ollama）はユーザーの Mac 上で動作し、当社の委託先ではありません（AI モデルを初めて取得するときは、内蔵の AI 実行環境の場合は Hugging Face から、Ollama の場合は Ollama の配布元から、モデルのファイルをダウンロードします。このとき画面の情報は送信しません）。</p>
            <p className="mt-3">デスクトップ版の設定で「AI のアプリから計画を操作する」をオンにし、ユーザーが自分で AI のアプリ（Claude、ChatGPT など MCP に対応したもの）に登録した場合、そのアプリは「計画」の作業（作業名・プロジェクト名・見積もり・予定の日時・期日・優先度・完了の状態）を読み書きします。作業の内容はそのアプリの提供元に送られ、その提供元のプライバシーポリシーに従って取り扱われます。当社のサーバーは経由しません。画面の画像・ウィンドウタイトル・URL・作業ログ・タイムラインは渡しません。この機能は既定でオフで、いつでも設定から止められます。</p>
            <p className="mt-3">デスクトップ版の設定で「計画で Claude とチャットする」をオンにした場合（既定ではオフ）、チャット欄に入力した文章と、Claude が作業の整理のために読み取った「計画」の作業（作業名・プロジェクト名・見積もり・予定の日時・期日・優先度・状態）および Google カレンダーの予定（予定名・開始・終了時刻）が、<strong>ユーザー自身の Mac にインストールされた Claude Code と、ユーザー自身の Anthropic のアカウントを通じて</strong> Anthropic, PBC に送信され、Anthropic のプライバシーポリシーと利用規約に従って取り扱われます。当社はこの通信の当事者ではなく、当社のサーバーを経由せず、当社は Anthropic の API キーを保有しません。画面の画像・画面に表示されていた文字・ウィンドウタイトル・URL・作業ログ・日報は、この機能でも送信しません。Claude ができるのは「計画」の作業の閲覧・追加・変更・完了と、カレンダーの予定の閲覧だけで、削除やほかの操作はできないようにしています。ただし「計画の枠を Google カレンダーにも入れる」をオンにしている場合は、Claude が追加・変更した作業の枠も、その機能により Google カレンダーの予定として作成・更新・削除されます（時間軸から外した作業の予定は削除されます）。</p>
          </section>

          {/* 5. データの保持と削除 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">5. データの保持と削除</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">データの種類</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">保持期間</th>
                    <th className="border border-gray-200 px-4 py-2 text-left font-medium text-gray-700">削除タイミング</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Google アカウント情報</td>
                    <td className="border border-gray-200 px-4 py-2">アカウント存続中</td>
                    <td className="border border-gray-200 px-4 py-2">アカウント削除時・連携解除時</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">Google カレンダーデータ</td>
                    <td className="border border-gray-200 px-4 py-2">保存しない（表示のみ）</td>
                    <td className="border border-gray-200 px-4 py-2">—</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">Toggl API トークン（当社のサーバーで暗号化して保存。デスクトップ版はお使いの Mac のキーチェーンにも保存）</td>
                    <td className="border border-gray-200 px-4 py-2">ユーザーが削除するまで</td>
                    <td className="border border-gray-200 px-4 py-2">設定画面でのクリア時・アカウント削除時。キーチェーンの分はデスクトップ版のログアウト時</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">作業ログ</td>
                    <td className="border border-gray-200 px-4 py-2">アカウント存続中</td>
                    <td className="border border-gray-200 px-4 py-2">ユーザーによる個別削除・全件削除時、アカウント削除時</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">画面の画像・解析用データ</td>
                    <td className="border border-gray-200 px-4 py-2">保存しない（端末内で処理し、外部へ送信しない）</td>
                    <td className="border border-gray-200 px-4 py-2">—</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">デスクトップ版の画面の画像</td>
                    <td className="border border-gray-200 px-4 py-2">ディスクには保存しない（キャッシュは判定後に削除。表示用にアプリのメモリに直近の画面と作業ログ 30 件ぶんを保持）</td>
                    <td className="border border-gray-200 px-4 py-2">キャッシュは判定のたび。メモリはアプリの終了・ログアウト・表示の無効化時</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">デスクトップ版のタイムライン（端末内）</td>
                    <td className="border border-gray-200 px-4 py-2">既定 90 日（設定で変更可）</td>
                    <td className="border border-gray-200 px-4 py-2">期間経過時に自動削除。アプリを削除しても残るので、すべて消すときは <code className="bg-gray-100 px-1 rounded text-sm">~/Library/Application Support/com.flownudge.desktop</code> フォルダを削除</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">デスクトップ版のログイン情報・連携用トークン（端末内のキーチェーン）</td>
                    <td className="border border-gray-200 px-4 py-2">ログアウトまたは連携解除まで</td>
                    <td className="border border-gray-200 px-4 py-2">ログアウト時、連携解除時</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">デスクトップ版のタイマーの作業記録・プロジェクト（端末内）</td>
                    <td className="border border-gray-200 px-4 py-2">保持期間なし（削除するまで端末内に残る）</td>
                    <td className="border border-gray-200 px-4 py-2">記録はユーザーが 1 件ずつ削除したとき。フォルダの削除時</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">デスクトップ版の日報（端末内）</td>
                    <td className="border border-gray-200 px-4 py-2">保持期間なし（削除するまで端末内に残る）</td>
                    <td className="border border-gray-200 px-4 py-2">設定の「この Mac の記録を消す」の実行時、フォルダの削除時</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">作業ログ（デスクトップ版で「この Mac に保存」を選んだ場合。端末内）</td>
                    <td className="border border-gray-200 px-4 py-2">既定 90 日（設定で変更可）</td>
                    <td className="border border-gray-200 px-4 py-2">期間経過時に自動削除。フォルダの削除時</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">利用状況の集計（デスクトップ版）</td>
                    <td className="border border-gray-200 px-4 py-2">アカウントの削除まで</td>
                    <td className="border border-gray-200 px-4 py-2">アカウント削除時</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">アンケートの回答（デスクトップ版）</td>
                    <td className="border border-gray-200 px-4 py-2">アカウントの削除まで</td>
                    <td className="border border-gray-200 px-4 py-2">アカウント削除時</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">週次レポートの設定（配信先のメール・Slack の Webhook URL など）</td>
                    <td className="border border-gray-200 px-4 py-2">ユーザーが変更・削除するまで</td>
                    <td className="border border-gray-200 px-4 py-2">設定画面での変更時・アカウント削除時</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">診断ログ（デスクトップ版。端末内）</td>
                    <td className="border border-gray-200 px-4 py-2">直近 300 件・14 日まで</td>
                    <td className="border border-gray-200 px-4 py-2">古いものから自動で削除。設定画面の「消す」、フォルダの削除時</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">ユーザーから送っていただいた診断ログ・お問い合わせの内容</td>
                    <td className="border border-gray-200 px-4 py-2">【要確認: 対応が終わってから〇年（竹内さんが決める）】</td>
                    <td className="border border-gray-200 px-4 py-2">期間経過時</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">スマホの見守りの記録（デスクトップ版。端末内。オンにした場合）</td>
                    <td className="border border-gray-200 px-4 py-2">14 日</td>
                    <td className="border border-gray-200 px-4 py-2">期間経過時に自動削除。フォルダの削除時</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">デスクトップ版の使用の制限の記録（端末内。ログインしているユーザーごと。機能をオンにした場合）</td>
                    <td className="border border-gray-200 px-4 py-2">使用時間はその日のぶん。対象のアプリ・サイトは削除するまで</td>
                    <td className="border border-gray-200 px-4 py-2">使用時間は、日付が変わったあと、アプリの次の起動時または次に数えたとき。対象は設定画面で削除したとき。どちらもフォルダの削除時</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">計画のチャット欄の会話（機能をオンにした場合）</td>
                    <td className="border border-gray-200 px-4 py-2">アプリには保存しない（画面を閉じると消える）</td>
                    <td className="border border-gray-200 px-4 py-2">Claude Code・Anthropic 側の保存は、ユーザーの Claude Code の設定と Anthropic のポリシーに従う</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">iPhone・iPad との中継に置いた内容（暗号化）</td>
                    <td className="border border-gray-200 px-4 py-2">相手の端末が受け取るか、新しい内容に書き直すまで。最長 7 日</td>
                    <td className="border border-gray-200 px-4 py-2">受け取り時・書き直し時・期間経過時に自動削除。つなぎを外したとき・アカウント削除時</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">つないだ端末の記録（端末ごとの番号）</td>
                    <td className="border border-gray-200 px-4 py-2">つなぎを外すまで</td>
                    <td className="border border-gray-200 px-4 py-2">つなぎを外したとき・アカウント削除時</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">中継の鍵（デスクトップ版はお使いの Mac のキーチェーン、iPhone・iPad 用アプリは端末の中）</td>
                    <td className="border border-gray-200 px-4 py-2">つなぎを外すまで</td>
                    <td className="border border-gray-200 px-4 py-2">つなぎを外したとき。デスクトップ版で「この Mac の記録を消す」を行ったとき（ほかのユーザーの分）</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-200 px-4 py-2">削除の依頼の記録（依頼した日時・依頼したアプリ・「Apple でサインイン」の連携を取り消した日時）</td>
                    <td className="border border-gray-200 px-4 py-2">削除が済むまで</td>
                    <td className="border border-gray-200 px-4 py-2">アカウント削除時</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3">当社のサーバーのデータは、障害に備えたバックアップにも含まれます。削除したデータも、バックアップには【要確認: バックアップの保存期間。Supabase のプランで確かめて入れる】の間残り、その後に自動で消えます。バックアップのデータを、サービスの提供に使うことはありません。</p>
          </section>

          {/* 6. ユーザーの権利 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">6. ユーザーの権利</h2>
            <p>ユーザーはいつでも以下の操作を行うことができます。</p>
            <ul className="mt-3 list-disc list-inside space-y-2">
              <li>
                <strong>Google 連携の解除：</strong>
                <a
                  href="https://myaccount.google.com/permissions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Google アカウントのアクセス許可管理ページ
                </a>
                から本サービスの連携を解除できます。解除後は Google カレンダーの予定を取得しなくなります。当社に保存済みのアカウント情報（氏名・メールアドレス等）の削除は、下記のアカウント削除の手続きで行います。
              </li>
              <li>
                <strong>作業ログの削除：</strong>本サービスの画面上から、個別のログの削除、または「全てクリア」による全件削除ができます。
              </li>
              <li><strong>デスクトップ版の端末内データの削除：</strong> タイムラインは、期間を過ぎると自動で削除されます。タイマーの作業記録は、アプリから 1 件ずつ削除できます。端末内の記録（タイムライン・この Mac に保存した作業ログ・日報・計画の作業・タイマーの記録など）は、設定の「この Mac の記録を消す」でまとめて削除できます。端末内のすべてのデータ（タイムライン・タイマーの記録・日報）は、Finder で <code className="bg-gray-100 px-1 rounded text-sm">~/Library/Application Support/com.flownudge.desktop</code> フォルダを削除すると消えます。ログアウトすると、キーチェーンに保存したログイン情報とトークンを削除します。アカウントに保存された作業ログ（クラウド側）の削除は、Web 版の画面から行えます（個別削除・全件削除）。</li>
              <li><strong>デスクトップ版の権限の取り消し：</strong> macOS の「システム設定」＞「プライバシーとセキュリティ」から、画面収録・アクセシビリティ・オートメーションの許可をいつでも取り消せます。取り消した場合、該当する機能は動作しません。</li>
              <li>
                <strong>アカウントとデータの削除：</strong> iPhone・iPad 用アプリをお使いの場合は、アプリの設定の「アカウントを削除する」から削除を依頼できます。ログインしたご本人からの依頼のため、確認のメールはお送りしません。依頼を受けてから 30 日以内に下記のデータを削除し、完了をログインに使っているメールアドレスにお知らせします。依頼のあと、iPhone・iPad 用アプリは自動でログアウトします。デスクトップ版と Web 版では、ご自身でログアウトしてください。依頼を取り下げたい場合は、下記のお問い合わせ先へご連絡ください。
                <p className="mt-2">デスクトップ版・Web 版から削除を希望する場合は、ログインに使っているメールアドレスから、下記のお問い合わせ先へ「アカウントの削除を希望」とご連絡ください。ご本人の確認のため、ログインに使っているメールアドレスに確認のメールをお送りしますので、ご返信ください。確認ができてから30 日以内に、次のデータを削除し、完了をメールでお知らせします。手数料はかかりません。</p>
                <ul className="mt-1 ml-5 list-disc space-y-1">
                  <li>アカウント（ログインの情報）</li>
                  <li>当社のサーバーに保存した作業ログ・まとめレポート</li>
                  <li>ユーザー設定（判定のルール・作業の種類・暗号化した Toggl Track の API トークン・週次レポートの設定を含みます）</li>
                  <li>利用状況の集計とアンケートの回答</li>
                  <li>iPhone・iPad との中継に置いた内容と、つないだ端末の記録</li>
                  <li>削除の依頼の記録</li>
                  <li>「Apple でサインイン」の連携（Apple でサインインしていた場合、iPhone・iPad 用アプリから依頼したときは、依頼のときに、Apple に本サービスとの連携の取り消しを求めます。取り消せなかった場合と、デスクトップ版・Web 版から依頼した場合は、完了のお知らせで、ご自身で解除する方法をご案内します）</li>
                </ul>
                <p className="mt-2">「Apple でサインイン」の連携は、ユーザーご自身でも、iPhone の「設定」の Apple アカウントの「Apple でサインイン」から解除できます。</p>
                <p className="mt-2">お使いの Mac の中のデータは、当社では削除できません。「1-12」の手順で削除してください。削除の前に、デスクトップ版と Web 版でログアウトしてください。Google アカウントの連携は、Google アカウントのアクセス許可管理ページから解除できます。</p>
              </li>
              <li>
                <strong>開示・訂正・利用停止などのご請求：</strong> 当社が保有するご自身の個人データについて、利用目的の通知、開示（第三者に提供した記録の開示を含みます）、内容の訂正・追加・削除、利用の停止・消去、第三者への提供の停止をご希望の場合は、ログインに使っているメールアドレスから、下記のお問い合わせ先へご連絡ください。上と同じ方法でご本人を確認したうえで、30 日以内にお答えします。手数料はかかりません。開示は、原則として電子データ（メールでの送付）で行います。
              </li>
            </ul>
          </section>

          {/* 7. Cookie とローカルストレージ */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Cookie およびローカルストレージ</h2>
            <p>本サービスは以下の目的で Cookie およびローカルストレージを使用します。</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>
                <strong>セッション Cookie：</strong>ログイン状態の維持（最大30日間）
              </li>
              <li>
                <strong>ローカルストレージ：</strong>表示言語・作業種類カテゴリや休憩／無操作リマインドの退避コピー等のユーザー設定、および手動タイマーで記録した作業名の履歴の保存（Toggl の資格情報は、データベースへ保存できない場合に限り一時的に退避します）
              </li>
              <li>
                <strong>アクセス解析：</strong>サービス改善のため Vercel Web Analytics を利用し、ページの閲覧状況を集計しています。
                Cookie は使用せず、個人を特定する情報は収集しません。
              </li>
            </ul>
            <p className="mt-3">
              ブラウザの設定から Cookie を無効にすることができますが、ログイン機能が正常に動作しなくなる場合があります。
            </p>
          </section>

          {/* 8. セキュリティ */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">8. 安全管理のために講じた措置</h2>
            <p>当社は、個人データの漏えい・滅失・毀損を防ぐため、次の措置を講じています。</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li><strong>基本方針の策定：</strong> 本ポリシーを定め、個人データを適正に取り扱います。</li>
              <li><strong>組織的な措置：</strong> 個人データの取り扱いの責任者を置き【要確認: 責任者の役職を入れる】、データベースの管理画面を使える者を限っています。漏えいなどの事態が起きた場合の連絡と対応の手順を定めています【要確認: 手順を作ってから書く】。</li>
              <li><strong>人的な措置：</strong> 個人データを取り扱う者に、取り扱いの決まりを周知しています。</li>
              <li><strong>物理的な措置：</strong> 管理画面を使う端末を限り、のぞき見や持ち出しを防ぐ措置を講じています【要確認: 実態に合わせて書く】。</li>
              <li><strong>技術的な措置：</strong> 通信の HTTPS による暗号化、データベースの行レベルセキュリティ（ユーザー本人の行だけを読み書きできる設定）、Toggl Track の API トークンの暗号化（鍵はデータベースと別の場所に置きます）、管理画面のアカウントの二段階認証【要確認: 有効にしているか確かめる】、セッション Cookie の HttpOnly・SameSite 属性、画面の画像・解析用データを端末の外へ送信しない設計。</li>
              <li>デスクトップ版のログイン情報と Google カレンダー・Toggl Track の連携用トークンを、macOS のキーチェーンに保存（キーチェーンに保存できないときは、ファイルに書かず、アプリを終了するまでメモリにだけ置きます）。Toggl Track の API トークンは、当社のサーバーで暗号化してアカウントに保存</li>
              <li>デスクトップ版の AI 実行環境の接続先を、お使いの Mac 自身（localhost）に限定</li>
              <li>デスクトップ版は自動更新・クラッシュレポートの送信を行わない（更新は、ユーザーが新しい版をダウンロードして行います）。利用状況の集計値の送信は、設定で止められます</li>
              <li><strong>外的環境の把握：</strong> 個人データを、アメリカ合衆国の事業者に委託して取り扱っています（「4.」）。同国の個人情報の保護に関する制度を把握したうえで、措置を講じています。</li>
            </ul>
          </section>

          {/* 9. 子どものプライバシー */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">9. 子どものプライバシー</h2>
            <p>
              本サービスは13歳未満の子どもを対象としておらず、意図的に13歳未満の子どものデータを収集することはありません。
              13歳未満の子どものデータが誤って収集されていることが判明した場合は、速やかに削除します。
            </p>
          </section>

          {/* 10. 外部サービス */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">10. 外部サービスのプライバシーポリシー</h2>
            <p>本サービスが連携する外部サービスのプライバシーポリシーは以下をご確認ください。</p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Google プライバシーポリシー
                </a>
              </li>
              <li>
                <a
                  href="https://toggl.com/track/privacy-policy/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Toggl Track プライバシーポリシー
                </a>
              </li>
              <li>
                <a
                  href="https://supabase.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Supabase プライバシーポリシー
                </a>
              </li>
              <li>
                <a
                  href="https://huggingface.co/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Hugging Face プライバシーポリシー
                </a>
              </li>
              <li>
                <a
                  href="https://www.anthropic.com/legal/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Anthropic プライバシーポリシー
                </a>
              </li>
              <li>
                <a
                  href="https://vercel.com/legal/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Vercel プライバシーポリシー
                </a>
              </li>
              <li>
                <a
                  href="https://resend.com/legal/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Resend プライバシーポリシー
                </a>
              </li>
              <li>
                <a
                  href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  GitHub プライバシーステートメント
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

          {/* 11. ポリシーの変更 */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">11. プライバシーポリシーの変更</h2>
            <p>
              当社は必要に応じて本ポリシーを変更することがあります。重要な変更がある場合は、サービス内またはメールにてお知らせします。
              変更後のポリシーは本ページに掲載した時点で効力を生じます。
            </p>
            <p className="mt-3">デスクトップ版のご利用者には、アプリの画面または登録のメールアドレスへのメールでもお知らせします。</p>
          </section>

          {/* 12. お問い合わせ */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">12. 事業者の情報・お問い合わせ</h2>
            <p>本ポリシーに関するご質問、個人データの開示・訂正・削除などのご請求、苦情のお申し出は、以下までご連絡ください。</p>
            <div className="mt-3 p-4 bg-gray-50 rounded-lg text-sm">
              <ul className="list-disc list-inside space-y-1">
                <li>事業者の名称：株式会社Actra</li>
                <li>住所：【要確認: 登記どおりの住所】</li>
                <li>代表者：【要確認: 代表取締役の氏名】</li>
                <li>個人データの取り扱いの責任者：【要確認: 役職（任意）】</li>
                <li>お問い合わせ・苦情の窓口：<a href="mailto:claude-admin@actra.co.jp" className="text-blue-600 hover:underline">claude-admin@actra.co.jp</a></li>
              </ul>
            </div>
            <p className="mt-3">ご請求の方法は「6. ユーザーの権利」のとおりです。</p>
          </section>

          {/* フッターリンク */}
          <div className="pt-6 border-t border-gray-200 flex gap-6 text-sm">
            <Link href="/terms" className="text-blue-600 hover:underline">
              利用規約
            </Link>
            <Link href="/privacy/en" className="text-blue-600 hover:underline">
              English
            </Link>
            <Link href="/" className="text-blue-600 hover:underline">
              トップページ
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
