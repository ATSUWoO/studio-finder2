export default function Loading() {
  return (
    <div className="flex flex-col h-full bg-[#08071A]">
      {/* ヘッダースケルトン */}
      <div className="bg-[#0D0B22] border-b border-indigo-500/10 px-4 py-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-indigo-900/40 animate-pulse" />
        <div className="h-4 w-36 rounded bg-indigo-900/40 animate-pulse" />
      </div>

      {/* フィルタスケルトン */}
      <div className="bg-[#0D0B22] border-b border-indigo-500/10 px-4 py-3 space-y-2.5">
        <div className="flex gap-2">
          {[80, 72, 80].map((w, i) => (
            <div key={i} className="h-7 rounded-full bg-indigo-900/30 animate-pulse" style={{ width: w }} />
          ))}
        </div>
        <div className="flex gap-2">
          <div className="h-8 w-28 rounded-lg bg-indigo-900/30 animate-pulse" />
          <div className="h-8 flex-1 rounded-lg bg-indigo-900/30 animate-pulse" />
        </div>
      </div>

      {/* カードリストスケルトン */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-[#13112B] rounded-2xl border border-indigo-900/30 p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1.5 flex-1">
                <div className="h-3 w-16 rounded bg-indigo-900/40 animate-pulse" />
                <div className="h-5 w-48 rounded bg-indigo-900/40 animate-pulse" />
                <div className="h-3 w-32 rounded bg-indigo-900/40 animate-pulse" />
              </div>
              <div className="h-7 w-20 rounded bg-indigo-900/40 animate-pulse" />
            </div>
            <div className="flex gap-2">
              {[48, 48, 48, 48].map((w, j) => (
                <div key={j} className="h-6 rounded-md bg-indigo-900/40 animate-pulse" style={{ width: w }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
