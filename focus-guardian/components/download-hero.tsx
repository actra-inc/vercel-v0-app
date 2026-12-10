"use client"

import { useEffect, useState } from "react"
import { IOS_APP_STORE_URL, MAC_DOWNLOAD_URL, MAC_NOTARIZED, MAC_VERSION, detectPlatform, type Platform } from "@/lib/download-info"

type Lang = "ja" | "en"

const TEXT = {
  ja: {
    mac: "Mac 版をダウンロード",
    ios: "App Store で入手",
    iosSoon: "iPhone・iPad 版は準備中です",
    macNote: (v: string) => `${v}${MAC_NOTARIZED ? "" : "（試し配布の版）"}・Apple シリコン（M1 以降）・macOS 15 以降`,
    other: "FlowNudge は Mac と iPhone・iPad で使えます。",
    macOnPhone: "Mac 版は、Mac のブラウザでこのページを開いてダウンロードしてください。",
  },
  en: {
    mac: "Download for Mac",
    ios: "Get it on the App Store",
    iosSoon: "The iPhone and iPad version is coming soon",
    macNote: (v: string) => `${v}${MAC_NOTARIZED ? "" : " (trial build)"} · Apple silicon (M1 or later) · macOS 15 or later`,
    other: "FlowNudge is available for Mac and for iPhone and iPad.",
    macOnPhone: "To get the Mac version, open this page in a browser on your Mac.",
  },
} as const

const primary = "inline-flex items-center justify-center rounded-lg bg-[#ffd700] px-6 py-3 text-base font-semibold text-[#1c1c1c] hover:bg-[#f5cc00]"
const secondary = "inline-flex items-center justify-center rounded-lg border border-[#dcdcdc] px-6 py-3 text-base font-semibold text-[#1c1c1c] hover:bg-[#f6f6f6]"

/** 開いた端末に合わせた大きなボタン。最初の描画（サーバー）では Mac 版を出し、読み込んだあとに端末で切り替える */
export function DownloadHero({ lang }: { lang: Lang }) {
  const t = TEXT[lang]
  const [platform, setPlatform] = useState<Platform>("mac")

  useEffect(() => {
    setPlatform(detectPlatform(navigator.userAgent, navigator.maxTouchPoints ?? 0))
  }, [])

  const macButton = (cls: string) => (
    <a href={MAC_DOWNLOAD_URL} className={cls}>
      {t.mac}
    </a>
  )
  const iosButton = (cls: string) =>
    IOS_APP_STORE_URL ? (
      <a href={IOS_APP_STORE_URL} className={cls} target="_blank" rel="noopener noreferrer">
        {t.ios}
      </a>
    ) : (
      <span className="text-base text-[#686868]">{t.iosSoon}</span>
    )

  if (platform === "ios") {
    return (
      <div className="space-y-3">
        {iosButton(primary)}
        <p className="text-sm text-[#686868]">{t.macOnPhone}</p>
      </div>
    )
  }
  if (platform === "other") {
    return (
      <div className="space-y-3">
        <p className="text-[#484848]">{t.other}</p>
        <div className="flex flex-wrap items-center gap-3">
          {macButton(secondary)}
          {iosButton(secondary)}
        </div>
        <p className="text-sm text-[#686868]">{t.macNote(MAC_VERSION)}</p>
      </div>
    )
  }
  return (
    <div className="space-y-3">
      {macButton(primary)}
      <p className="text-sm text-[#686868]">{t.macNote(MAC_VERSION)}</p>
    </div>
  )
}
