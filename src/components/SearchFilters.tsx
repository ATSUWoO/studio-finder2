"use client"

import { useState } from "react"
import { Search, Star, ChevronDown, SlidersHorizontal } from "lucide-react"
import { SearchFilters, DurationFilter, SortBy } from "@/lib/types"
import { formatHour, formatPrice } from "@/lib/utils"
import { AREAS } from "@/lib/areas"
import { todayStr, tomorrowStr, nowOpenHour } from "@/lib/dateUtils"

interface Props {
  filters: SearchFilters
  onChange: (filters: SearchFilters) => void
  resultCount: number
}

const PRICE_OPTIONS = [
  { label: `〜${formatPrice(1000)}/時`, value: 1000 },
  { label: `〜${formatPrice(2000)}/時`, value: 2000 },
  { label: `〜${formatPrice(3000)}/時`, value: 3000 },
]

const CAPACITY_OPTIONS = [
  { label: "5人以上", value: 5 },
  { label: "10人以上", value: 10 },
  { label: "20人以上", value: 20 },
]

const HOUR_OPTIONS = Array.from({ length: 17 }, (_, i) => i + 7)

const DEFAULT_DATE = todayStr()

type QuickPreset = {
  id: "now" | "tonight" | "tomorrow-morning"
  label: string
  build: () => { date: string; openHour: number; closeHour: number | null }
}

const QUICK_PRESETS: QuickPreset[] = [
  { id: "now", label: "今すぐ", build: () => ({ date: todayStr(), openHour: nowOpenHour(), closeHour: null }) },
  { id: "tonight", label: "今夜", build: () => ({ date: todayStr(), openHour: 18, closeHour: 23 }) },
  { id: "tomorrow-morning", label: "明日朝", build: () => ({ date: tomorrowStr(), openHour: 7, closeHour: 12 }) },
]

function countAdvancedActive(filters: SearchFilters): number {
  return [
    filters.maxPrice !== null,
    filters.durationFilter !== null,
    filters.areaId !== null,
  ].filter(Boolean).length
}

function GlassSelect({
  value,
  onChange,
  children,
  className = "",
}: {
  value: string
  onChange: (v: string) => void
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="glass-input w-full appearance-none rounded-xl px-3 py-2 pr-8 text-sm cursor-pointer"
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5"
        style={{ color: "var(--sf-label-text)" }}
      />
    </div>
  )
}

export default function SearchFiltersComponent({ filters, onChange, resultCount }: Props) {
  const set = (patch: Partial<SearchFilters>) => onChange({ ...filters, ...patch })

  const advancedActiveCount = countAdvancedActive(filters)
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(() => advancedActiveCount > 0)

  const hasActiveFilters =
    !!filters.query || filters.maxPrice !== null || filters.minCapacity !== null ||
    filters.openHour !== null || filters.closeHour !== null || filters.durationFilter !== null ||
    filters.areaId !== null || filters.sortBy !== "default" || filters.favoritesOnly

  const clearFilters = () => {
    onChange({
      query: "", maxPrice: null, minCapacity: null, openHour: null, closeHour: null,
      date: filters.date, durationFilter: null, areaId: null,
      sortBy: "default", favoritesOnly: false,
    })
    setIsAdvancedOpen(false)
  }

  const activePresetId = ((): QuickPreset["id"] | null => {
    for (const p of QUICK_PRESETS) {
      const v = p.build()
      if (filters.date === v.date && filters.openHour === v.openHour && filters.closeHour === v.closeHour) {
        return p.id
      }
    }
    return null
  })()

  const togglePreset = (preset: QuickPreset) => {
    if (activePresetId === preset.id) {
      set({ date: todayStr(), openHour: null, closeHour: null })
    } else {
      const v = preset.build()
      set({ date: v.date, openHour: v.openHour, closeHour: v.closeHour })
    }
  }

  return (
    <div
      className="px-4 pt-3 pb-3 space-y-2.5"
      style={{ borderBottom: "1px solid var(--sf-filter-border)" }}
    >

      {/* Row 1: 定員チップ */}
      <div className="flex items-center gap-2">
        <span className="text-xs shrink-0" style={{ color: "var(--sf-label-text)" }}>定員</span>
        <div className="flex gap-2 overflow-x-auto pb-0.5 scrollbar-hide">
          {CAPACITY_OPTIONS.map((opt) => {
            const active = filters.minCapacity === opt.value
            return (
              <button
                key={opt.value}
                onClick={() => set({ minCapacity: active ? null : opt.value })}
                className={`shrink-0 text-xs font-semibold rounded-full px-3 py-1.5 transition-all ${
                  active ? "glass-chip-active" : "glass-chip"
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Row 2: 開始〜終了時間 */}
      <div className="flex items-center gap-2">
        <span className="text-xs shrink-0" style={{ color: "var(--sf-label-text)" }}>時間</span>
        <GlassSelect
          value={filters.openHour?.toString() ?? ""}
          onChange={(v) => set({ openHour: v ? Number(v) : null })}
          className="flex-1 min-w-0"
        >
          <option value="">開始</option>
          {HOUR_OPTIONS.map((h) => (
            <option key={h} value={h}>{formatHour(h)}</option>
          ))}
        </GlassSelect>
        <span className="text-sm shrink-0" style={{ color: "var(--sf-clear-text)" }}>〜</span>
        <GlassSelect
          value={filters.closeHour?.toString() ?? ""}
          onChange={(v) => set({ closeHour: v ? Number(v) : null })}
          className="flex-1 min-w-0"
        >
          <option value="">終了</option>
          {HOUR_OPTIONS.map((h) => (
            <option key={h} value={h}>{formatHour(h)}</option>
          ))}
        </GlassSelect>
      </div>

      {/* Row 3: 日付 + テキスト検索 */}
      <div className="flex gap-2">
        <input
          type="date"
          value={filters.date}
          min={DEFAULT_DATE}
          onChange={(e) => set({ date: e.target.value })}
          className="glass-input rounded-xl px-3 py-2 text-sm shrink-0"
        />
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
            style={{ color: "var(--sf-glass-placeholder)" }}
          />
          <input
            type="text"
            placeholder="スタジオ名で検索"
            value={filters.query}
            onChange={(e) => set({ query: e.target.value })}
            className="glass-input w-full rounded-xl pl-9 pr-4 py-2 text-sm"
          />
        </div>
      </div>

      {/* 詳細フィルタパネル */}
      <div
        className={`overflow-hidden transition-all duration-200 ${
          isAdvancedOpen ? "max-h-64 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="pt-1 pb-0.5 space-y-2.5">
          {/* 料金 / コマ */}
          <div className="flex gap-2">
            <GlassSelect
              value={filters.maxPrice?.toString() ?? ""}
              onChange={(v) => set({ maxPrice: v ? Number(v) : null })}
              className="flex-1"
            >
              <option value="">料金(/時)</option>
              {PRICE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </GlassSelect>
            <GlassSelect
              value={filters.durationFilter ?? ""}
              onChange={(v) => set({ durationFilter: (v || null) as DurationFilter })}
              className="flex-1"
            >
              <option value="">コマ</option>
              <option value="2h">2h連続</option>
              <option value="3h">3h連続</option>
              <option value="allnight">オールナイトのみ</option>
            </GlassSelect>
          </div>

          {/* エリアチップ */}
          <div className="flex gap-2 overflow-x-auto -mx-1 px-1 pb-0.5 scrollbar-hide">
            {AREAS.map((a) => {
              const active = filters.areaId === a.id
              return (
                <button
                  key={a.id}
                  onClick={() => set({ areaId: active ? null : a.id })}
                  className={`shrink-0 text-xs font-semibold rounded-full px-3 py-1.5 transition-all ${
                    active ? "glass-chip-active" : "glass-chip"
                  }`}
                >
                  {a.label}
                </button>
              )
            })}
          </div>

          {/* クイックプリセット */}
          <div className="flex gap-2 overflow-x-auto -mx-1 px-1 pb-0.5 scrollbar-hide">
            {QUICK_PRESETS.map((p) => {
              const active = activePresetId === p.id
              return (
                <button
                  key={p.id}
                  onClick={() => togglePreset(p)}
                  className={`shrink-0 text-xs font-semibold rounded-full px-3 py-1.5 transition-all ${
                    active ? "glass-chip-active" : "glass-chip"
                  }`}
                >
                  {p.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Row 4: 件数 + 並び替え + お気に入り + 詳細トグル + クリア */}
      <div className="flex items-center justify-between gap-2">
        <span className="shrink-0 text-sm">
          <span className="font-bold glow-text" style={{ color: "var(--sf-count-text)" }}>{resultCount}</span>
          <span className="ml-1" style={{ color: "var(--sf-count-meta)" }}>件</span>
        </span>
        <div className="flex items-center gap-1.5 min-w-0 flex-wrap justify-end">
          <GlassSelect
            value={filters.sortBy}
            onChange={(v) => set({ sortBy: v as SortBy })}
          >
            <option value="default">並び替え</option>
            <option value="priceAsc">安い順</option>
            <option value="slotsDesc">空きが多い順</option>
            <option value="nameAsc">名前順</option>
          </GlassSelect>

          <button
            onClick={() => set({ favoritesOnly: !filters.favoritesOnly })}
            aria-pressed={filters.favoritesOnly}
            title={filters.favoritesOnly ? "お気に入りのみ表示中" : "お気に入りのみ表示"}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold transition-all ${
              filters.favoritesOnly ? "glass-chip-active" : "glass-chip"
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${filters.favoritesOnly ? "fill-current" : ""}`} />
            <span className="hidden sm:inline">お気に入り</span>
          </button>

          <button
            onClick={() => setIsAdvancedOpen((v) => !v)}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold transition-all ${
              advancedActiveCount > 0 ? "glass-chip-active" : "glass-chip"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>詳細</span>
            {advancedActiveCount > 0 && (
              <span className="bg-indigo-400 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center leading-none">
                {advancedActiveCount}
              </span>
            )}
            <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isAdvancedOpen ? "rotate-180" : ""}`} />
          </button>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="underline text-xs transition-colors"
              style={{ color: "var(--sf-clear-text)" }}
            >
              クリア
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
