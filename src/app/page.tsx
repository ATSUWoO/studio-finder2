"use client"

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useSearchParams, useRouter, usePathname } from "next/navigation"
import { SearchFilters } from "@/lib/types"
import { ProviderVenue } from "@/lib/providers/types"
import { MapVenuePin } from "@/components/StudioMap"
import SearchFiltersComponent from "@/components/SearchFilters"
import AvailabilityCard from "@/components/AvailabilityCard"
import { formatPrice } from "@/lib/utils"
import { useFavorites } from "@/hooks/useFavorites"
import { useTheme } from "@/hooks/useTheme"
import { filtersFromParams, filtersToParams } from "@/lib/filterUrl"
import { PROVIDER_LABELS } from "@/lib/providers/registry"
import { Moon, Sun } from "lucide-react"

const StudioMap = dynamic(() => import("@/components/StudioMap"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 animate-pulse" style={{ background: "var(--sf-list-bg)" }} />,
})

interface RoomCard {
  venue: ProviderVenue
  roomIndex: number
}

function venuePriceRange(v: ProviderVenue): { min: number | null; max: number | null } {
  const prices = v.rooms.flatMap((r) => r.slots.map((s) => s.price).filter((p): p is number => p !== null))
  if (prices.length === 0) return { min: null, max: null }
  return { min: Math.min(...prices), max: Math.max(...prices) }
}

function minVenuePrice(v: ProviderVenue): number | null {
  return venuePriceRange(v).min
}
function totalSlots(v: ProviderVenue): number {
  return v.rooms.reduce((sum, r) => sum + r.slots.length, 0)
}

function ThemeToggleButton() {
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="テーマ設定"
        className="w-7 h-7 flex items-center justify-center rounded-full transition-colors"
        style={{ background: "var(--sf-ctrl-bg)", color: "var(--sf-ctrl-text)" }}
      >
        {theme === "light" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
      </button>
      {open && (
        <div
          className="absolute right-0 top-9 rounded-xl shadow-xl p-1.5 flex gap-1 z-50 min-w-max"
          style={{
            background: "var(--sf-card-bg)",
            border: "1px solid var(--sf-card-border)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
          }}
        >
          <button
            onClick={() => { setTheme("dark"); setOpen(false) }}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors"
            style={theme === "dark"
              ? { background: "var(--sf-chip-bg)", color: "var(--sf-text-accent)" }
              : { color: "var(--sf-text-muted)" }
            }
          >
            <Moon className="w-3.5 h-3.5" /> ダーク
          </button>
          <button
            onClick={() => { setTheme("light"); setOpen(false) }}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors"
            style={theme === "light"
              ? { background: "var(--sf-chip-bg)", color: "var(--sf-text-accent)" }
              : { color: "var(--sf-text-muted)" }
            }
          >
            <Sun className="w-3.5 h-3.5" /> ライト
          </button>
        </div>
      )}
    </div>
  )
}

function MapBottomSheet({ venue, onClose, onViewInList }: { venue: ProviderVenue; onClose: () => void; onViewInList: () => void }) {
  const { min: minPrice, max: maxPrice } = venuePriceRange(venue)

  return (
    <div
      className="absolute bottom-0 left-0 right-0 z-[1000] rounded-t-3xl shadow-2xl pt-3 px-4 pb-6 backdrop-blur-xl"
      style={{ background: "var(--sf-sheet-bg)", borderTop: "1px solid var(--sf-sheet-border)" }}
    >
      <div className="w-10 h-1 rounded-full mx-auto mb-3" style={{ background: "var(--sf-ctrl-bg)" }} />

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="inline-block text-[11px] bg-gradient-to-r from-indigo-500 to-violet-600 text-white rounded-md px-1.5 py-0.5 font-semibold tracking-wide mb-1">
            {PROVIDER_LABELS[venue.providerId] ?? venue.providerId}
          </span>
          <h3 className="font-bold text-base leading-snug truncate" style={{ color: "var(--sf-text-primary)" }}>{venue.venueName}</h3>
          {venue.address && (
            <p className="text-xs mt-0.5 line-clamp-1" style={{ color: "var(--sf-text-muted)" }}>{venue.address}</p>
          )}
        </div>
        <button
          onClick={onClose}
          className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full transition-colors"
          style={{ background: "var(--sf-ctrl-bg)", color: "var(--sf-ctrl-text)" }}
          aria-label="閉じる"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex items-center justify-between mt-4">
        <div>
          {minPrice !== null ? (
            <div className="flex items-baseline gap-0.5">
              <span className="text-2xl font-bold leading-none" style={{ color: "var(--sf-text-accent)" }}>{formatPrice(minPrice)}</span>
              {maxPrice !== null && maxPrice !== minPrice && (
                <span className="text-sm" style={{ color: "var(--sf-count-meta)" }}>〜{formatPrice(maxPrice)}</span>
              )}
              <span className="text-xs ml-0.5" style={{ color: "var(--sf-count-meta)" }}>/時</span>
            </div>
          ) : (
            <span className="text-sm" style={{ color: "var(--sf-count-meta)" }}>料金未定</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onViewInList}
            className="text-sm font-semibold px-3 py-2 rounded-full border transition-colors"
            style={{ color: "var(--sf-text-accent)", borderColor: "var(--sf-card-border-selected)" }}
          >
            一覧で見る
          </button>
          {venue.sourceUrl && (
            <a
              href={venue.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm bg-gradient-to-r from-indigo-500 to-violet-600 text-white font-semibold px-4 py-2 rounded-full hover:from-indigo-400 hover:to-violet-500 transition-all"
            >
              予約サイトへ →
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div
      className="rounded-2xl overflow-hidden animate-pulse"
      style={{ background: "var(--sf-skeleton-bg)", border: "1px solid var(--sf-card-border)" }}
    >
      <div className="p-4 space-y-3">
        <div className="h-4 rounded-md w-1/4" style={{ background: "var(--sf-skeleton-shine)" }} />
        <div className="h-5 rounded-md w-3/4" style={{ background: "var(--sf-skeleton-shine)" }} />
        <div className="h-3 rounded-md w-1/2" style={{ background: "var(--sf-skeleton-bg)" }} />
        <div className="h-8 rounded-md w-1/3" style={{ background: "var(--sf-skeleton-shine)" }} />
        <div className="flex gap-1.5 mt-1">
          <div className="h-5 rounded-md w-20" style={{ background: "var(--sf-skeleton-bg)" }} />
          <div className="h-5 rounded-md w-20" style={{ background: "var(--sf-skeleton-bg)" }} />
          <div className="h-5 rounded-md w-20" style={{ background: "var(--sf-skeleton-bg)" }} />
        </div>
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="h-screen" style={{ background: "var(--sf-list-bg)" }} />}>
      <HomePageInner />
    </Suspense>
  )
}

function HomePageInner() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const { has: isFavorite, toggle: toggleFavorite, loaded: favoritesLoaded } = useFavorites()

  const [filters, setFilters] = useState<SearchFilters>(() => filtersFromParams(searchParams))
  const [venues, setVenues] = useState<ProviderVenue[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<"list" | "map">("list")
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedVenueId(null)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  useEffect(() => {
    const qs = filtersToParams(filters).toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }, [filters, pathname, router])

  const fetchVenues = useCallback(async (f: SearchFilters) => {
    setLoading(true)
    const params = new URLSearchParams({ date: f.date })
    if (f.query) params.set("query", f.query)
    if (f.maxPrice !== null) params.set("maxPrice", String(f.maxPrice))
    if (f.minCapacity !== null) params.set("minCapacity", String(f.minCapacity))
    if (f.openHour !== null) params.set("openHour", String(f.openHour))
    if (f.closeHour !== null) params.set("closeHour", String(f.closeHour))
    if (f.durationFilter) params.set("durationFilter", f.durationFilter)
    if (f.areaId) params.set("areaId", f.areaId)

    try {
      const res = await fetch(`/api/availability?${params}`)
      const data: { venues: ProviderVenue[]; errors: { providerId: string; message: string }[] } = await res.json()
      setVenues(data.venues)
    } catch {
      setVenues([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => fetchVenues(filters), 300)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [filters, fetchVenues])

  const visibleVenues = useMemo(() => {
    const filtered = filters.favoritesOnly ? venues.filter((v) => isFavorite(v.venueId)) : venues
    const sorted = [...filtered]
    if (filters.sortBy === "priceAsc") {
      sorted.sort((a, b) => (minVenuePrice(a) ?? Infinity) - (minVenuePrice(b) ?? Infinity))
    } else if (filters.sortBy === "slotsDesc") {
      sorted.sort((a, b) => totalSlots(b) - totalSlots(a))
    } else if (filters.sortBy === "nameAsc") {
      sorted.sort((a, b) => a.venueName.localeCompare(b.venueName, "ja"))
    }
    return sorted
  }, [venues, filters.favoritesOnly, filters.sortBy, isFavorite])

  const roomCards: RoomCard[] = visibleVenues.flatMap((venue) =>
    venue.rooms.map((_, roomIndex) => ({ venue, roomIndex }))
  )

  const totalRoomCount = roomCards.length

  const handleSelectVenue = useCallback((venueId: string, roomCardId: string) => {
    setSelectedVenueId((prev) => (prev === venueId ? null : venueId))
    setTimeout(() => {
      const el = document.getElementById(roomCardId)
      el?.scrollIntoView({ behavior: "smooth", block: "nearest" })
    }, 50)
  }, [])

  const selectedVenue = useMemo(
    () => visibleVenues.find((v) => v.venueId === selectedVenueId) ?? null,
    [visibleVenues, selectedVenueId]
  )

  const mapVenues: MapVenuePin[] = visibleVenues
    .filter((v) => v.lat !== null && v.lng !== null)
    .map((v) => ({ id: v.venueId, name: v.venueName, lat: v.lat, lng: v.lng }))

  return (
    <div className="flex flex-col h-dvh min-h-0">
      <header className="px-4 py-3 flex items-center gap-3 shrink-0" style={{ background: "var(--sf-header-bg)" }}>
        <div className="flex items-center gap-2.5">
          <img src="/icon.svg" alt="Studio Finder" className="w-8 h-8" />
          <span className="font-bold tracking-tight" style={{ color: "var(--sf-text-primary)" }}>Studio Finder</span>
        </div>
        <span
          className="text-xs rounded-full px-2.5 py-0.5"
          style={{ color: "var(--sf-label-text)", border: "1px solid var(--sf-tab-border)" }}
        >
          大阪市
        </span>
        <Link
          href="/about"
          className="ml-auto text-xs transition-colors"
          style={{ color: "var(--sf-text-muted)" }}
        >
          About
        </Link>
        <ThemeToggleButton />
      </header>

      <div className="shrink-0" style={{ background: "var(--sf-header-bg)" }}>
        <SearchFiltersComponent
          filters={filters}
          onChange={setFilters}
          resultCount={totalRoomCount}
        />
      </div>

      <div className="md:hidden shrink-0 px-4 pb-3" style={{ background: "var(--sf-header-bg)" }}>
        <div
          className="flex rounded-full p-1 backdrop-blur-md"
          style={{ background: "var(--sf-tab-bg)", border: "1px solid var(--sf-tab-border)" }}
        >
          <button
            onClick={() => setActiveTab("list")}
            className="flex-1 py-1.5 text-sm rounded-full transition-all font-medium"
            style={activeTab === "list"
              ? { background: "var(--sf-ctrl-bg)", color: "var(--sf-text-primary)", fontWeight: 700 }
              : { color: "var(--sf-label-text)" }
            }
          >
            一覧
          </button>
          <button
            onClick={() => setActiveTab("map")}
            className="flex-1 py-1.5 text-sm rounded-full transition-all font-medium"
            style={activeTab === "map"
              ? { background: "var(--sf-ctrl-bg)", color: "var(--sf-text-primary)", fontWeight: 700 }
              : { color: "var(--sf-label-text)" }
            }
          >
            地図
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div
          className={`w-full md:w-80 lg:w-96 shrink-0 overflow-y-auto ${activeTab === "map" ? "hidden md:block" : ""}`}
          style={{ background: "var(--sf-list-bg)" }}
        >
          <div className="p-3 space-y-2.5">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)
            ) : roomCards.length === 0 ? (
              <div className="text-center py-16">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{ background: "var(--sf-skeleton-shine)" }}
                >
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: "var(--sf-text-muted)" }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <p className="text-sm font-semibold" style={{ color: "var(--sf-text-secondary)" }}>空き枠が見つかりませんでした</p>
                <p className="text-xs mt-1" style={{ color: "var(--sf-text-muted)" }}>日付やエリアを変えてみてください</p>
              </div>
            ) : (
              roomCards.map(({ venue, roomIndex }) => {
                const room = venue.rooms[roomIndex]
                const cardId = `venue-card-${venue.venueId}-${room.roomId}`
                return (
                  <AvailabilityCard
                    key={`${venue.providerId}-${venue.venueId}-${room.roomId}`}
                    venue={venue}
                    room={room}
                    isSelected={selectedVenueId === venue.venueId}
                    onSelect={() => handleSelectVenue(venue.venueId, cardId)}
                    isFavorite={favoritesLoaded && isFavorite(venue.venueId)}
                    onToggleFavorite={() => toggleFavorite(venue.venueId)}
                  />
                )
              })
            )}
          </div>
        </div>

        <div className={`flex-1 relative ${activeTab === "list" ? "hidden md:block" : ""}`}>
          <StudioMap
            venues={mapVenues}
            selectedId={selectedVenueId}
            onSelectVenue={(v) => {
              const firstCard = roomCards.find((rc) => rc.venue.venueId === v.id)
              if (firstCard) {
                const room = firstCard.venue.rooms[firstCard.roomIndex]
                handleSelectVenue(v.id, `venue-card-${v.id}-${room.roomId}`)
              }
            }}
            onDeselect={() => setSelectedVenueId(null)}
          />
          {selectedVenue && (
            <MapBottomSheet
              venue={selectedVenue}
              onClose={() => setSelectedVenueId(null)}
              onViewInList={() => {
                setActiveTab("list")
                setTimeout(() => {
                  const firstCard = roomCards.find((rc) => rc.venue.venueId === selectedVenue.venueId)
                  if (firstCard) {
                    const room = firstCard.venue.rooms[firstCard.roomIndex]
                    document.getElementById(`venue-card-${firstCard.venue.venueId}-${room.roomId}`)
                      ?.scrollIntoView({ behavior: "smooth", block: "nearest" })
                  }
                }, 50)
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
