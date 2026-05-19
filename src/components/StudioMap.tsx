"use client"

import { useEffect, useRef, useState } from "react"
import "leaflet/dist/leaflet.css"
import "leaflet.markercluster/dist/MarkerCluster.css"
import "leaflet.markercluster/dist/MarkerCluster.Default.css"

export interface MapVenuePin {
  id: string
  name: string
  lat: number | null
  lng: number | null
}

interface Props {
  venues: MapVenuePin[]
  selectedId: string | null
  onSelectVenue: (venue: MapVenuePin) => void
  onDeselect?: () => void
}

const OSAKA_CENTER: [number, number] = [34.6937, 135.5022]
const DEFAULT_ZOOM = 12
const DISABLE_CLUSTERING_AT_ZOOM = 16

type LeafletModule = typeof import("leaflet")
type LMap = ReturnType<LeafletModule["map"]>
type LMarker = ReturnType<LeafletModule["marker"]>
type LMarkerClusterGroup = import("leaflet").MarkerClusterGroup
type LWithCluster = LeafletModule & { markerClusterGroup: (opts?: object) => LMarkerClusterGroup }

let _leafletPromise: Promise<LWithCluster> | null = null

function loadLeaflet(): Promise<LWithCluster> {
  if (_leafletPromise) return _leafletPromise
  return (_leafletPromise = (async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = window as any

    // HMR recovery: window persists across module reloads, so if a previous load succeeded reuse it
    if (win.L?.markerClusterGroup && win.L?.map) return win.L as LWithCluster

    const Lns = await import("leaflet")
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const Lany = Lns as any
    // Spread into mutable plain object so markercluster factory can write to it.
    // If spread is empty (Turbopack non-enumerable namespace), fall back to the namespace itself.
    const spread: any = { ...Lany } // eslint-disable-line @typescript-eslint/no-explicit-any
    win.L = spread.FeatureGroup ? spread : Lany

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mc: any = await import("leaflet.markercluster")

    // If markercluster factory didn't write markerClusterGroup onto window.L,
    // build the factory from the exported class (survives module cache).
    if (typeof win.L.markerClusterGroup !== "function") {
      const MCG = mc?.MarkerClusterGroup ?? mc?.default?.MarkerClusterGroup
      if (!MCG) throw new Error("[StudioMap] MarkerClusterGroup not found in leaflet.markercluster exports")
      win.L.markerClusterGroup = (opts?: object) => new MCG(opts)
    }

    return win.L as LWithCluster
  })().catch(err => { _leafletPromise = null; throw err }))
}

export default function StudioMap({ venues, selectedId, onSelectVenue, onDeselect }: Props) {
  const mapRef = useRef<LMap | null>(null)
  const clusterRef = useRef<LMarkerClusterGroup | null>(null)
  const markersRef = useRef<Map<string, LMarker>>(new Map())
  const containerRef = useRef<HTMLDivElement>(null)
  const [mapReady, setMapReady] = useState(false)
  const onDeselectRef = useRef(onDeselect)
  useEffect(() => { onDeselectRef.current = onDeselect }, [onDeselect])

  useEffect(() => {
    if (typeof window === "undefined") return
    const container = containerRef.current
    if (!container) return

    let destroyed = false
    let initialized = false
    let themeObserver: MutationObserver | null = null

    const doInit = async () => {
      if (initialized || destroyed) return
      // コンテナが display:none 配下にある間はサイズが 0 → 可視になるまで待つ
      if (container.offsetWidth === 0 || container.offsetHeight === 0) return
      initialized = true

      try {
        const L = await loadLeaflet()
        if (destroyed) return                 // Strict Mode cleanup が先に走った場合は中断

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        delete (L.Icon.Default.prototype as any)._getIconUrl
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
          iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
          shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        })

        const map = L.map(container, {
          center: OSAKA_CENTER,
          zoom: DEFAULT_ZOOM,
          zoomControl: true,
        })

        if (destroyed) { map.remove(); return } // map 生成後に cleanup が走った場合

        map.on("click", () => { onDeselectRef.current?.() })

        const tileAttrib = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        const isLight = () => document.documentElement.getAttribute("data-theme") === "light"
        const darkTile = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        const lightTile = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"

        let tileLayer = L.tileLayer(isLight() ? lightTile : darkTile, { attribution: tileAttrib, maxZoom: 19 }).addTo(map)

        // テーマ変更を検知してタイルを切り替える
        themeObserver = new MutationObserver(() => {
          if (destroyed) return
          tileLayer.remove()
          tileLayer = L.tileLayer(isLight() ? lightTile : darkTile, { attribution: tileAttrib, maxZoom: 19 }).addTo(map)
        })
        themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })

        const cluster = L.markerClusterGroup({
          showCoverageOnHover: false,
          spiderfyOnMaxZoom: true,
          zoomToBoundsOnClick: true,
          disableClusteringAtZoom: DISABLE_CLUSTERING_AT_ZOOM,
          maxClusterRadius: 40,
          iconCreateFunction: (c: import("leaflet").MarkerCluster) => {
            const count = c.getChildCount()
            return L.divIcon({
              html: `<div class="map-cluster"><span>${count}</span></div>`,
              className: "map-cluster-wrapper",
              iconSize: [36, 36],
            })
          },
        })
        map.addLayer(cluster)

        mapRef.current = map
        clusterRef.current = cluster
        setMapReady(true)
      } catch (err) {
        console.error("[StudioMap] init failed:", err)
        if (!destroyed) initialized = false
      }
    }

    // 即時試行（デスクトップはここで成功）
    doInit()

    // コンテナが 0→非 0 になった瞬間に再試行（モバイルのタブ切替対応）
    const observer = new ResizeObserver(() => doInit())
    observer.observe(container)

    return () => {
      destroyed = true          // 進行中の async init をキャンセル
      observer.disconnect()
      themeObserver?.disconnect()
      initialized = false
      mapRef.current?.remove()
      mapRef.current = null
      clusterRef.current = null
      markersRef.current.clear()
    }
  }, [])

  useEffect(() => {
    if (!mapRef.current || !clusterRef.current) return
    const cluster = clusterRef.current

    import("leaflet").then((L) => {
      const currentIds = new Set(venues.map((v) => v.id))
      const existingIds = new Set(markersRef.current.keys())

      for (const id of existingIds) {
        if (!currentIds.has(id)) {
          const m = markersRef.current.get(id)
          if (m) cluster.removeLayer(m)
          markersRef.current.delete(id)
        }
      }

      for (const venue of venues) {
        if (!venue.lat || !venue.lng) continue

        if (!markersRef.current.has(venue.id)) {
          const isSelected = venue.id === selectedId

          const icon = L.divIcon({
            className: "map-pin-wrapper",
            html: `<div class="map-pin ${isSelected ? "map-pin--selected" : ""}">
              <span>${venue.name}</span>
            </div>`,
            iconSize: [0, 0],
            iconAnchor: [0, 0],
          })

          const marker = L.marker([venue.lat, venue.lng], { icon })
            .on("click", () => onSelectVenue(venue))

          cluster.addLayer(marker)
          markersRef.current.set(venue.id, marker)
        }
      }
    })
  }, [venues, onSelectVenue, selectedId, mapReady])

  useEffect(() => {
    if (!mapRef.current || !clusterRef.current) return
    const cluster = clusterRef.current

    import("leaflet").then((L) => {
      for (const [id, marker] of markersRef.current) {
        const venue = venues.find((v) => v.id === id)
        if (!venue) continue

        const isSelected = id === selectedId
        const html = `<div class="map-pin ${isSelected ? "map-pin--selected" : ""}">
          <span>${venue.name}</span>
        </div>`

        marker.setIcon(
          L.divIcon({
            className: "map-pin-wrapper",
            html,
            iconSize: [0, 0],
            iconAnchor: [0, 0],
          })
        )
      }

      if (selectedId) {
        const venue = venues.find((v) => v.id === selectedId)
        const marker = markersRef.current.get(selectedId)
        if (venue?.lat && venue?.lng && marker) {
          cluster.zoomToShowLayer(marker, () => {
            const map = mapRef.current
            if (!map) return
            const targetZoom = Math.max(map.getZoom(), 15)
            map.flyTo([venue.lat!, venue.lng!], targetZoom, { animate: true, duration: 0.5 })
          })
        }
      }
    })
  }, [selectedId, venues, mapReady])

  return (
    <div className="absolute inset-0">
      <style>{`
        .map-pin-wrapper {
          overflow: visible !important;
        }
        .map-pin {
          position: absolute;
          bottom: 0;
          left: 0;
          transform: translateX(-50%);
          background: var(--sf-pin-bg);
          border: 1.5px solid var(--sf-pin-border);
          border-radius: 8px;
          padding: 4px 8px;
          font-size: 11px;
          font-weight: 600;
          color: var(--sf-pin-text);
          white-space: nowrap;
          box-shadow: 0 2px 12px rgba(0,0,0,0.3);
          cursor: pointer;
          transition: all 0.2s;
          backdrop-filter: blur(8px);
        }
        .map-pin::after {
          content: '';
          position: absolute;
          bottom: -7px;
          left: 50%;
          transform: translateX(-50%);
          border-left: 6px solid transparent;
          border-right: 6px solid transparent;
          border-top: 6px solid var(--sf-pin-border);
        }
        @keyframes map-pin-pulse {
          0%, 100% { box-shadow: 0 2px 12px rgba(0,0,0,0.5), 0 0 0 0 rgba(99,102,241,0.6); }
          60% { box-shadow: 0 2px 12px rgba(0,0,0,0.5), 0 0 0 10px rgba(99,102,241,0); }
        }
        .map-pin--selected {
          background: #6366f1;
          color: white;
          border-color: #818cf8;
          transform: translateX(-50%) scale(1.1);
          z-index: 1000;
          animation: map-pin-pulse 1.6s ease-out infinite;
        }
        .map-pin--selected::after {
          border-top-color: #818cf8;
        }
        .map-cluster-wrapper {
          background: transparent;
          border: none;
        }
        .map-cluster {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: #6366f1;
          color: white;
          font-weight: 700;
          font-size: 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.25), 0 2px 6px rgba(0,0,0,0.2);
          cursor: pointer;
        }
        .map-cluster:hover {
          background: #4f46e5;
        }
      `}</style>
      <div ref={containerRef} className="absolute inset-0" />
    </div>
  )
}
