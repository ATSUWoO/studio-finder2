"use client"

import { useEffect } from "react"

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex flex-col h-full items-center justify-center p-8 text-center bg-[#08071A]">
      <div className="w-14 h-14 rounded-2xl bg-red-900/20 border border-red-500/20 flex items-center justify-center mb-4">
        <svg className="w-7 h-7 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
      </div>
      <h2 className="text-lg font-bold text-slate-100 mb-1">読み込みに失敗しました</h2>
      <p className="text-sm text-slate-500 mb-6 max-w-xs">
        スタジオ情報の取得中にエラーが発生しました。しばらく待ってから再試行してください。
      </p>
      <button
        onClick={reset}
        className="px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-500 active:scale-95 transition-all"
      >
        再試行する
      </button>
    </div>
  )
}
