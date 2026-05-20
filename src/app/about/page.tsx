"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"

const PROVIDERS = [
  { id: "studio1000", label: "Studio1000", count: "複数エリア" },
  // 以下は許諾取得後に追加予定
  // { id: "studioax", label: "Studio AX", count: "梅田・難波ほか" },
  // { id: "alleyoop", label: "Alleyoop", count: "大阪市内" },
  // { id: "buzz", label: "BUZZ大阪", count: "梅田" },
  // { id: "sprout", label: "スプラウト", count: "大阪市内" },
]

const FEATURES = [
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    title: "リアルタイム空き確認",
    desc: "複数サイトの空き状況を同時取得。その場で空いている枠だけを表示します。",
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
      </svg>
    ),
    title: "横断フィルタ",
    desc: "料金・定員・時間帯・エリア・連続コマ数で全プロバイダを一括絞り込み。",
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    title: "地図で位置確認",
    desc: "スタジオの場所を地図でビジュアル確認。エリア絞り込みも1タップ。",
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
      </svg>
    ),
    title: "お気に入り管理",
    desc: "よく使うスタジオを★登録。次回訪問時もワンタップで再確認できます。",
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: "クイックプリセット",
    desc: "「今すぐ」「今夜」「明日朝」のワンタップで日時を瞬時にセット。",
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    title: "登録不要・完全無料",
    desc: "アカウント作成は一切不要。予約は各スタジオの公式サイトで行います。",
  },
]

const STEPS = [
  { num: "01", title: "日付・時間を選ぶ", desc: "プリセットか日付入力で検索日時をセット" },
  { num: "02", title: "条件で絞り込む", desc: "料金・定員・エリア・連続コマ数を指定" },
  { num: "03", title: "予約サイトへ", desc: "気に入った枠のリンクから直接予約" },
]

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect() } },
      { threshold }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])
  return { ref, visible }
}

function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const { ref, visible } = useInView()
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      <style>{`
        @keyframes torus-spin {
          from { transform: rotateY(0deg); }
          to   { transform: rotateY(360deg); }
        }
        @keyframes glow-pulse {
          0%, 100% { filter: drop-shadow(0 0 24px rgba(99,102,241,0.5)); }
          50%       { filter: drop-shadow(0 0 48px rgba(139,92,246,0.8)); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50%       { transform: translateY(-10px); }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes scan {
          0%   { transform: translateY(-100%); }
          100% { transform: translateY(100vh); }
        }
        @keyframes border-flow {
          0%   { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        .torus-anim {
          animation: float 4s ease-in-out infinite, glow-pulse 3s ease-in-out infinite;
        }
        .btn-shimmer {
          background: linear-gradient(90deg, #6366f1 0%, #8b5cf6 40%, #a78bfa 50%, #8b5cf6 60%, #6366f1 100%);
          background-size: 200% auto;
          animation: shimmer 2.5s linear infinite;
        }
        .grid-bg {
          background-image:
            linear-gradient(rgba(99,102,241,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99,102,241,0.06) 1px, transparent 1px);
          background-size: 40px 40px;
        }
        .scanline {
          position: absolute;
          width: 100%;
          height: 2px;
          background: linear-gradient(90deg, transparent, rgba(99,102,241,0.3), transparent);
          animation: scan 6s linear infinite;
          pointer-events: none;
        }
        .card-glow:hover {
          border-color: rgba(99,102,241,0.4);
          box-shadow: 0 0 24px rgba(99,102,241,0.12), inset 0 0 24px rgba(99,102,241,0.04);
        }
        .provider-chip:hover {
          border-color: rgba(139,92,246,0.5);
          background: rgba(139,92,246,0.1);
        }
      `}</style>

      {/* ナビ */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/icon.svg" alt="Studio Finder" className="w-7 h-7" />
            <span className="font-bold text-sm tracking-tight">Studio Finder</span>
          </div>
          <Link
            href="/"
            className="text-xs text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 hover:border-indigo-400/60 rounded-full px-3 py-1.5 transition-all"
          >
            検索を開く →
          </Link>
        </div>
      </nav>

      {/* ヒーロー */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 pt-14 grid-bg overflow-hidden">
        <div className="scanline" />
        {/* 背景グロー */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[600px] h-[600px] rounded-full bg-indigo-600/5 blur-3xl" />
        </div>

        <div className="relative z-10 text-center max-w-2xl mx-auto">
          <div className="torus-anim inline-block mb-8">
            <img src="/icon.svg" alt="" className="w-24 h-24 mx-auto" />
          </div>

          <div
            className="text-xs font-mono text-indigo-400 tracking-[0.2em] mb-4 uppercase"
            style={{ animation: "fadeIn 0.8s ease 0.2s both" }}
          >
            Osaka Studio Search
          </div>

          <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6 leading-none">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-200 to-violet-300">
              スタジオ探しを、
            </span>
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-violet-400">
              もっとスマートに。
            </span>
          </h1>

          <p className="text-slate-400 text-base md:text-lg leading-relaxed mb-10 max-w-lg mx-auto">
            大阪市内のダンス・レンタルスタジオを横断検索。
            複数サイトの空き枠をリアルタイムで一覧表示します。
          </p>

          <Link
            href="/"
            className="btn-shimmer inline-flex items-center gap-2 text-white font-bold px-8 py-4 rounded-full text-sm shadow-lg shadow-indigo-900/40"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            いま空いているスタジオを探す
          </Link>
        </div>

        {/* スクロールヒント */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-slate-600">
          <span className="text-[10px] tracking-widest font-mono">SCROLL</span>
          <div className="w-px h-8 bg-gradient-to-b from-slate-600 to-transparent animate-pulse" />
        </div>
      </section>

      {/* 特徴グリッド */}
      <section className="py-24 px-4 relative">
        <div className="max-w-4xl mx-auto">
          <FadeIn className="text-center mb-16">
            <p className="text-xs font-mono text-indigo-400 tracking-[0.2em] uppercase mb-3">Features</p>
            <h2 className="text-3xl md:text-4xl font-black text-white">6つの機能</h2>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => (
              <FadeIn key={i} delay={i * 60}>
                <div className="card-glow h-full bg-white/[0.03] border border-white/8 rounded-2xl p-5 transition-all duration-300">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
                    {f.icon}
                  </div>
                  <h3 className="font-bold text-white text-sm mb-2">{f.title}</h3>
                  <p className="text-slate-400 text-xs leading-relaxed">{f.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* 使い方 */}
      <section className="py-24 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-950/20 to-transparent pointer-events-none" />
        <div className="max-w-3xl mx-auto relative">
          <FadeIn className="text-center mb-16">
            <p className="text-xs font-mono text-indigo-400 tracking-[0.2em] uppercase mb-3">How it works</p>
            <h2 className="text-3xl md:text-4xl font-black text-white">3ステップで予約へ</h2>
          </FadeIn>

          <div className="relative">
            {/* 縦ライン */}
            <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-indigo-500/50 via-violet-500/30 to-transparent hidden sm:block" />

            <div className="space-y-8">
              {STEPS.map((s, i) => (
                <FadeIn key={i} delay={i * 120}>
                  <div className={`relative flex gap-6 items-start ${i % 2 === 1 ? "md:flex-row-reverse" : ""}`}>
                    <div className="relative z-10 shrink-0">
                      <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-indigo-500/30 flex flex-col items-center justify-center shadow-lg shadow-indigo-900/20">
                        <span className="text-[10px] font-mono text-indigo-400">{s.num}</span>
                      </div>
                    </div>
                    <div className={`flex-1 pb-2 ${i % 2 === 1 ? "md:text-right" : ""}`}>
                      <h3 className="font-black text-white text-lg mb-1">{s.title}</h3>
                      <p className="text-slate-400 text-sm">{s.desc}</p>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 対応プロバイダ */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <FadeIn className="text-center mb-12">
            <p className="text-xs font-mono text-indigo-400 tracking-[0.2em] uppercase mb-3">Providers</p>
            <h2 className="text-3xl md:text-4xl font-black text-white mb-4">対応スタジオ</h2>
            <p className="text-slate-400 text-sm">現在 {PROVIDERS.length} サービスに対応。順次拡大中。</p>
          </FadeIn>

          <div className="flex flex-wrap justify-center gap-3">
            {PROVIDERS.map((p, i) => (
              <FadeIn key={p.id} delay={i * 80}>
                <div className="provider-chip flex items-center gap-2.5 bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 transition-all duration-300 cursor-default">
                  <div className="w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_6px_rgba(99,102,241,0.8)]" />
                  <div>
                    <div className="text-white font-semibold text-sm">{p.label}</div>
                    <div className="text-slate-500 text-xs">{p.count}</div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* データ利用について / オプトアウト */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <FadeIn>
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-8">
              <h2 className="text-lg font-bold text-white mb-4">データの取得について</h2>
              <div className="space-y-3 text-sm text-slate-400 leading-relaxed">
                <p>
                  Studio Finder は各スタジオの公開予約ページから空き状況・料金を自動取得し、
                  一括検索できるようにしています。取得データは一時的にキャッシュしますが、
                  個人情報は一切収集・保存していません。
                </p>
                <p>
                  予約はこのアプリ内では完結せず、すべて各スタジオの公式サイトへ誘導します。
                  当サービスは非商用個人プロジェクトであり、広告・課金はありません。
                </p>
                <p>
                  スタジオ運営者の方でデータ取得の停止をご希望の場合や、API連携・掲載に関するお問い合わせは
                  下記までご連絡ください。速やかに対応いたします。
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-white/10">
                <p className="text-xs text-slate-500 mb-2 font-semibold uppercase tracking-wider">お問い合わせ</p>
                <a
                  href="mailto:contact@studio-finder.example.com"
                  className="text-indigo-400 hover:text-indigo-300 text-sm font-medium transition-colors"
                >
                  contact@studio-finder.example.com
                </a>
                <p className="text-xs text-slate-600 mt-2">
                  ※ 掲載停止・オプトアウトのご依頼は翌営業日以内に対応いたします
                </p>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-50 pointer-events-none" />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[400px] h-[400px] rounded-full bg-violet-600/8 blur-3xl" />
        </div>
        <FadeIn className="relative max-w-2xl mx-auto text-center">
          <div className="torus-anim inline-block mb-6">
            <img src="/icon.svg" alt="" className="w-16 h-16 mx-auto opacity-80" />
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
            今日の練習場所、<br className="sm:hidden" />見つかりますか？
          </h2>
          <p className="text-slate-400 text-sm mb-8">登録不要。すぐに空きを確認できます。</p>
          <Link
            href="/"
            className="btn-shimmer inline-flex items-center gap-2 text-white font-bold px-10 py-4 rounded-full text-sm shadow-xl shadow-indigo-900/50"
          >
            スタジオを検索する →
          </Link>
        </FadeIn>
      </section>

      {/* フッター */}
      <footer className="border-t border-white/5 py-8 px-4">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <img src="/icon.svg" alt="" className="w-5 h-5 opacity-40" />
            <span>Studio Finder — 大阪スタジオ横断検索</span>
          </div>
          <p>各スタジオの空き情報は各公式サイトから取得しています。</p>
        </div>
      </footer>
    </div>
  )
}
