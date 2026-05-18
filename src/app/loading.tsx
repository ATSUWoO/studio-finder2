export default function Loading() {
  return (
    <div className="flex flex-col h-full">
      {/* ヘッダースケルトン */}
      <div className="px-4 py-3 flex items-center gap-3" style={{ background: "radial-gradient(ellipse at 44% 38%, #1E1B4B 0%, #06050F 100%)" }}>
        <div className="w-8 h-8 rounded-lg bg-white/10 animate-pulse" />
        <div className="h-4 w-40 rounded bg-white/10 animate-pulse" />
      </div>

      {/* フィルタスケルトン */}
      <div className="bg-white border-b border-gray-100 px-3 py-3 space-y-2.5">
        <div className="flex gap-2">
          {[80, 64, 80].map((w, i) => (
            <div key={i} className="h-7 rounded-full bg-gray-100 animate-pulse" style={{ width: w }} />
          ))}
        </div>
        <div className="flex gap-2 overflow-hidden">
          {[56, 52, 60, 56, 48].map((w, i) => (
            <div key={i} className="h-7 rounded-full bg-gray-100 animate-pulse shrink-0" style={{ width: w }} />
          ))}
        </div>
        <div className="flex gap-2">
          <div className="h-9 flex-1 rounded-lg bg-gray-100 animate-pulse" />
          <div className="h-9 w-32 rounded-lg bg-gray-100 animate-pulse" />
        </div>
      </div>

      {/* カードリストスケルトン */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gray-50">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1.5 flex-1">
                <div className="h-3 w-16 rounded bg-gray-100 animate-pulse" />
                <div className="h-5 w-48 rounded bg-gray-100 animate-pulse" />
                <div className="h-3 w-32 rounded bg-gray-100 animate-pulse" />
              </div>
              <div className="h-7 w-20 rounded bg-gray-100 animate-pulse" />
            </div>
            <div className="flex gap-2">
              {[48, 48, 48, 48].map((w, j) => (
                <div key={j} className="h-6 rounded-md bg-gray-100 animate-pulse" style={{ width: w }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
