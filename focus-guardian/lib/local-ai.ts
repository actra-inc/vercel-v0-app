// 端末内 AI（Chrome 組み込み Prompt API / Gemini Nano）の薄いラッパー。
//
// このアプリの「ローカル動作版」では、画面解析・レポート生成の推論をすべて
// ブラウザ内のモデルで行う。画像もプロンプトも端末の外には出ない
// （Chrome の仕様: "No data is sent to Google or any third party when using the model"）。
//
// 責務:
//  - 利用可否（非対応ブラウザ / 要ダウンロード / ダウンロード中 / 利用可）の判定と購読
//  - モデルのダウンロード起動と進捗通知
//  - プロンプト実行の直列化（同時に複数の推論を投げない）
//  - JSON 応答の取り出し
//
// ここはクライアント専用。サーバー側からは import しないこと。

export type LocalAiAvailability = LanguageModelAvailability | "unsupported" | "unknown"

export interface LocalAiState {
  availability: LocalAiAvailability
  /** ダウンロード進捗 0〜1（ダウンロード中のみ） */
  downloadProgress: number | null
  /** 直近のエラー文（ユーザー向け文言は呼び出し側で i18n する） */
  lastError: string | null
}

// 画像入力＋日英テキスト入力、出力は UI 言語。availability() と create() に同じ条件を渡す
// （条件が違うと「availableと言われたのに create で失敗する」が起きる）
const coreOptions = (lang: "ja" | "en"): LanguageModelCreateCoreOptions => ({
  expectedInputs: [
    { type: "image" },
    { type: "text", languages: ["ja", "en"] },
  ],
  expectedOutputs: [{ type: "text", languages: [lang] }],
})

let state: LocalAiState = { availability: "unknown", downloadProgress: null, lastError: null }
const listeners = new Set<(s: LocalAiState) => void>()

function setState(patch: Partial<LocalAiState>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l(state))
}

export function getLocalAiState(): LocalAiState {
  return state
}

export function subscribeLocalAi(listener: (s: LocalAiState) => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function api(): LanguageModelStatic | null {
  if (typeof window === "undefined") return null
  if (typeof LanguageModel === "undefined" || !LanguageModel) return null
  return LanguageModel
}

/** 利用可否を問い合わせて状態に反映する */
export async function refreshLocalAiAvailability(lang: "ja" | "en"): Promise<LocalAiAvailability> {
  const lm = api()
  if (!lm) {
    setState({ availability: "unsupported" })
    return "unsupported"
  }
  try {
    const a = await lm.availability(coreOptions(lang))
    // 直前の失敗理由は「使える」と確認できたときだけ消す
    // （create 失敗の直後に再確認すると、理由が表示される前に上書きされていた）
    setState(a === "available" ? { availability: a, lastError: null } : { availability: a })
    return a
  } catch (e) {
    setState({ availability: "unavailable", lastError: e instanceof Error ? e.message : String(e) })
    return "unavailable"
  }
}

// 言語ごとにベースセッションを1つ保持し、推論ごとに clone して使い捨てる
// （同じセッションに prompt を積むと文脈が溜まり、入力枠を食いつぶす）
const baseSessions = new Map<string, LanguageModelSession>()
// 作成中のセッションも言語ごとに持つ（共有だと、ja の作成中に en の推論が ja のセッションに相乗りしていた）
const creating = new Map<string, Promise<LanguageModelSession>>()
// 言語ごとの世代番号。disposeLocalAi で進め、進んだ後に完了した作成は使わずに捨てる
// （解放したはずの言語のセッションが、作成中だったものの完了で復活しないようにする）
const generations = new Map<string, number>()

/** 相乗りした側にも自分の signal（タイムアウト・中断）を効かせる。元の Promise 自体は止めない */
function raceAbort<T>(p: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return p
  if (signal.aborted) return Promise.reject(signal.reason ?? new DOMException("Aborted", "AbortError"))
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(signal.reason ?? new DOMException("Aborted", "AbortError"))
    signal.addEventListener("abort", onAbort, { once: true })
    p.then(
      (v) => { signal.removeEventListener("abort", onAbort); resolve(v) },
      (e) => { signal.removeEventListener("abort", onAbort); reject(e) },
    )
  })
}

async function getBaseSession(lang: "ja" | "en", signal?: AbortSignal): Promise<LanguageModelSession> {
  const existing = baseSessions.get(lang)
  if (existing) return existing
  // 既に同じ言語で作成中なら相乗りする。作成中の lm.create() には先行呼び出しの signal しか
  // 伝わらないため、相乗りする側は raceAbort で自分のタイムアウトを効かせる
  // （事前作成 prewarm は signal 無しで作るので、create が固まると最初の推論が無期限に待ち、
  //   解析ループの再入ガードが外れずキャプチャが全部捨てられる恐れがあった）
  const pending = creating.get(lang)
  if (pending) {
    return raceAbort(pending, signal).catch((e) => {
      // 相乗り先が固まったままタイムアウトした場合は、それを捨てて次の呼び出しで作り直せるようにする
      if (signal?.aborted && creating.get(lang) === pending) creating.delete(lang)
      throw e
    })
  }
  const lm = api()
  if (!lm) throw new Error("Prompt API is not available in this browser")

  const generation = generations.get(lang) ?? 0
  const p = (async () => {
    let session: LanguageModelSession
    try {
      session = await lm.create({
        ...coreOptions(lang),
        // タイムアウト・呼び出し元のAbortをダウンロード待ちにも効かせる
        // （H-2: これが無いとtimeoutMsは「create完了後」からしか数えられず、
        //   モデル未ダウンロード環境でレポート生成が無期限に止まる）
        signal,
        monitor(m) {
          m.addEventListener("downloadprogress", (e) => {
            // e.loaded は 0〜1 の割合（total は 1）。ダウンロード不要な環境では即 1 が来る
            const ratio = e.total ? e.loaded / e.total : e.loaded
            setState({ availability: ratio >= 1 ? "available" : "downloading", downloadProgress: Math.min(1, ratio) })
          })
        },
      })
    } catch (e) {
      if (isAbort(e)) {
        // 呼び出し側のタイムアウト・中断。モデルの不具合ではないので失敗理由には載せない（進捗だけ消す）
        setState({ downloadProgress: null })
      } else {
        // 進捗は消す（残すと「ダウンロード中 0%」が固まって見える）
        setState({ lastError: e instanceof Error ? e.message : String(e), downloadProgress: null })
        // 失敗理由を可否に反映し直す（容量不足などで unavailable に落ちていることがある）
        void refreshLocalAiAvailability(lang)
      }
      throw e
    }
    if ((generations.get(lang) ?? 0) !== generation) {
      // 作成中に disposeLocalAi された（言語の切り替えなど）。このセッションは使わない
      try {
        session.destroy()
      } catch {
        /* 既に破棄済み */
      }
      throw new DOMException("On-device AI session was disposed while being created", "AbortError")
    }
    const existing = baseSessions.get(lang)
    if (existing && existing !== session) {
      // 相乗りがタイムアウトで作成中の記録を捨てた後、別の作成が先に完了していた。
      // 2 本持たず、後から出来た方を捨てる（捨てないとセッションが漏れる）
      try {
        session.destroy()
      } catch {
        /* 既に破棄済み */
      }
      return existing
    }
    baseSessions.set(lang, session)
    setState({ availability: "available", downloadProgress: null, lastError: null })
    return session
  })()
  creating.set(lang, p)
  // 後片付けは登録の後に付ける（async 関数内の finally だと、create が同期的に失敗したときに
  // 登録より先に走り、失敗済みの Promise が残り続けて以後の呼び出しが全部失敗する）。
  // 固まって捨てられた後に遅れて終わった場合は、新しい作成中の記録を消さない
  p.finally(() => {
    if (creating.get(lang) === p) creating.delete(lang)
  }).catch(() => undefined)
  return p
}

/** モデルのダウンロードを開始する（ユーザー操作から呼ぶ）。完了で resolve */
export async function ensureLocalAiReady(lang: "ja" | "en"): Promise<void> {
  setState({ downloadProgress: state.availability === "available" ? null : 0 })
  await getBaseSession(lang)
}

/**
 * ベースセッションを先に作っておく（最初の推論だけ 40 秒以上かかる問題への対策。2026-10-05 実測）。
 * モデルが「利用できる」と確認できたときだけ動き、ダウンロードが必要な端末では何もしない
 * （数 GB のダウンロードを始めてよいのは設定画面の明示ボタンだけ）。
 * 失敗しても例外は外に出さない。戻り値は準備できたかどうか
 */
export async function prewarmLocalAi(lang: "ja" | "en"): Promise<boolean> {
  try {
    if (baseSessions.has(lang)) return true
    const lm = api()
    if (!lm) return false
    // モジュールの状態ではなく、その場で問い合わせる（古い状態で誤ってダウンロードを始めない）
    const availability = await lm.availability(coreOptions(lang))
    if (availability !== "available") return false
    await getBaseSession(lang)
    return true
  } catch (e) {
    console.warn("On-device AI prewarm failed (will create the session on first use):", e instanceof Error ? e.message : e)
    return false
  }
}

// 推論は一度に1つだけ。画面解析と自動レポート生成が同時に走っても衝突しないよう直列化する
let queue: Promise<unknown> = Promise.resolve()

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task)
  queue = run.catch(() => undefined)
  return run
}

export interface LocalPromptInput {
  lang: "ja" | "en"
  text: string
  /** 画像を添えるとき（Blob / canvas / ImageBitmap など） */
  image?: LanguageModelImageValue
  /** 出力を拘束する JSON Schema */
  schema?: Record<string, unknown>
  /**
   * タイムアウト（ミリ秒）。順番待ちの時間は含めず、この推論の実行が始まった時点から数える
   * （先行する推論が長引いても、待っているだけの推論が実行前に打ち切られないようにする）
   */
  timeoutMs?: number
  /** 呼び出し側から中断したいとき（任意） */
  signal?: AbortSignal
}

const isAbort = (e: unknown) =>
  e instanceof DOMException && (e.name === "AbortError" || e.name === "TimeoutError")

async function promptOnce(input: LocalPromptInput, useSchema: boolean, signal?: AbortSignal): Promise<string> {
  const base = await getBaseSession(input.lang, signal)
  // clone / prompt にも signal を渡しているが、エンジン側が中断で決着しない場合に備えて自前でも打ち切る
  // （決着しないとキューが詰まり、解析ループの再入ガードが外れず以後のキャプチャが全部捨てられる）
  const session = await raceAbort(base.clone({ signal }), signal)
  try {
    const content: LanguageModelMessageContent[] = []
    if (input.image) content.push({ type: "image", value: input.image })
    content.push({ type: "text", value: input.text })
    const options: LanguageModelPromptOptions = { signal }
    if (useSchema && input.schema) options.responseConstraint = input.schema
    return await raceAbort(session.prompt([{ role: "user", content }], options), signal)
  } finally {
    session.destroy()
  }
}

/**
 * プロンプトを実行して生テキストを返す。
 * Gemini Nano は「The request is invalid」「kErrorUnknown」でまれに失敗する
 * （2026-10-01 の実測。特に複雑な JSON Schema を responseConstraint に付けたとき）。
 * 失敗したら、ベースセッションを作り直し・スキーマ無しで1回だけ再試行する。
 * 中断（タイムアウト・Abort）は再試行しない
 */
export async function runLocalPrompt(input: LocalPromptInput): Promise<string> {
  return enqueue(async () => {
    // タイムアウトは実行開始時点から数える（順番待ちの時間を含めない）
    const signals = [input.signal, input.timeoutMs ? AbortSignal.timeout(input.timeoutMs) : undefined].filter(
      (s): s is AbortSignal => !!s,
    )
    const signal = signals.length > 1 ? AbortSignal.any(signals) : signals[0]
    try {
      return await promptOnce(input, true, signal)
    } catch (e) {
      if (isAbort(e) || signal?.aborted) throw e
      console.warn("On-device prompt failed; retrying once with a fresh session and no schema:", e)
      const stale = baseSessions.get(input.lang)
      baseSessions.delete(input.lang)
      try {
        stale?.destroy()
      } catch {
        /* 既に破棄済み */
      }
      return await promptOnce(input, false, signal)
    }
  })
}

/**
 * 途中で切れた JSON を補って読む。
 * Gemini Nano は出力がまれに末尾で途切れる（2026-10-05 の実測で 33 回中 1 回。閉じ括弧の手前で終わる）。
 * 判定に必要な項目は揃っていることが多いので、その回を丸ごと捨てずに救う。
 * 文字列の途中で切れていれば閉じ、開いたままの {} [] を閉じる。それでも読めなければ、
 * 最後の項目を区切りのカンマまで削って閉じ直す（後ろから順に試す）。
 */
export function repairTruncatedJson(text: string): any | null {
  const start = text.indexOf("{")
  if (start < 0) return null
  const body = text.slice(start)
  const stack: string[] = []
  // 文字列の外にあるカンマの位置と、その時点で開いている括弧
  const cuts: Array<{ pos: number; stack: string[] }> = []
  let inString = false
  let escaped = false
  for (let i = 0; i < body.length; i++) {
    const ch = body[i]
    if (inString) {
      if (escaped) escaped = false
      else if (ch === "\\") escaped = true
      else if (ch === '"') inString = false
      continue
    }
    if (ch === '"') inString = true
    else if (ch === "{") stack.push("}")
    else if (ch === "[") stack.push("]")
    else if (ch === "}" || ch === "]") stack.pop()
    else if (ch === ",") cuts.push({ pos: i, stack: [...stack] })
  }
  const close = (s: string[]) => s.slice().reverse().join("")
  const candidates = [
    // 末尾の空白・カンマ・コロンだけの残骸を落としてから閉じる
    body.replace(/[\s,:]+$/, "") + (inString && !escaped ? '"' : "") + close(stack),
    ...cuts.slice().reverse().map((c) => body.slice(0, c.pos) + close(c.stack)),
  ]
  for (const c of candidates) {
    try {
      const v = JSON.parse(c)
      if (v && typeof v === "object" && !Array.isArray(v)) return v
    } catch {
      /* 次の候補へ */
    }
  }
  return null
}

/** 文字列リテラルを考慮して、最初の { から対応する } までを切り出す（閉じていなければ null） */
function firstBalancedObject(text: string): string | null {
  const start = text.indexOf("{")
  if (start < 0) return null
  let depth = 0
  let inString = false
  let escaped = false
  for (let i = start; i < text.length; i++) {
    const ch = text[i]
    if (inString) {
      if (escaped) escaped = false
      else if (ch === "\\") escaped = true
      else if (ch === '"') inString = false
      continue
    }
    if (ch === '"') inString = true
    else if (ch === "{" || ch === "[") depth++
    else if (ch === "}" || ch === "]") {
      depth--
      if (depth === 0) return text.slice(start, i + 1)
    }
  }
  return null
}

/** モデル出力から JSON オブジェクトを取り出す（コードフェンス・前置き文・末尾の途切れ・余分な閉じ括弧に耐える） */
export function extractJsonObject(text: string): any | null {
  if (!text) return null
  let s = text.trim()
  if (s.startsWith("```")) {
    s = s.replace(/```(?:json)?\n?/g, "").replace(/```\n?/g, "")
  }
  // まず最初の { から対応する } までを読む。後ろに余分な } や補足文が付いた回を、
  // 末尾まで貪欲に取って失敗 → 途切れ扱いで最後の項目（details 等）を削る、としないため
  const balanced = firstBalancedObject(s)
  if (balanced) {
    try {
      const v = JSON.parse(balanced)
      if (v && typeof v === "object" && !Array.isArray(v)) return v
    } catch {
      /* 途切れている等。以下で補って読む */
    }
  }
  const match = s.match(/\{[\s\S]*\}/)
  if (match) {
    try {
      return JSON.parse(match[0])
    } catch {
      /* 途切れや余分な閉じ括弧の可能性があるので、補って読む */
    }
  }
  return repairTruncatedJson(s)
}

/**
 * ベースセッションを解放する。keepLang を渡すとその言語だけ残す（言語切替で前の言語を解放するとき）。
 * 作成中のものは世代を進めて、完了しても使われないようにする
 */
export function disposeLocalAi(options: { keepLang?: "ja" | "en" } = {}) {
  const langs = new Set([...baseSessions.keys(), ...creating.keys()])
  for (const lang of langs) {
    if (lang === options.keepLang) continue
    const session = baseSessions.get(lang)
    try {
      session?.destroy()
    } catch {
      /* 既に破棄済み */
    }
    baseSessions.delete(lang)
    creating.delete(lang)
    generations.set(lang, (generations.get(lang) ?? 0) + 1)
  }
}
