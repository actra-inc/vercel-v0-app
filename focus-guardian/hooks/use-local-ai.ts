"use client"

import { useCallback, useEffect, useState } from "react"
import {
  disposeLocalAi,
  ensureLocalAiReady,
  getLocalAiState,
  refreshLocalAiAvailability,
  subscribeLocalAi,
  type LocalAiState,
} from "@/lib/local-ai"

// 端末内 AI の利用可否・ダウンロード進捗を購読する。
// 状態は lib/local-ai.ts のモジュールスコープに1つだけあり、
// 作業ログパネルと設定画面の両方が同じ値を見る
export function useLocalAi(lang: "ja" | "en") {
  const [state, setState] = useState<LocalAiState>(() => getLocalAiState())

  useEffect(() => {
    const unsubscribe = subscribeLocalAi(setState)
    // 言語を切り替えたら前の言語のベースセッションは解放する（ja と en の 2 本を抱え続けない）。
    // 今の言語のものは残す。複数の画面がこの hook を使っていても同じ言語なので何度呼んでも同じ結果
    disposeLocalAi({ keepLang: lang })
    void refreshLocalAiAvailability(lang)
    return unsubscribe
  }, [lang])

  const refresh = useCallback(() => refreshLocalAiAvailability(lang), [lang])
  const download = useCallback(() => ensureLocalAiReady(lang), [lang])

  return {
    ...state,
    isReady: state.availability === "available",
    refresh,
    download,
  }
}
