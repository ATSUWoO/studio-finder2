import { AvailabilityProvider, ProviderVenue, TimeSlot } from "./types"
import { fetchJson as httpGet } from "./_utils"
import { getProviderVenues } from "@/lib/venueMaster"
import { rateLimit } from "@/lib/rateLimiter"

const BASE_URL = "https://yoyaku.rental-ax.com/wp-admin/admin-ajax.php"
const USER_AGENT = "StudioFinder/1.0 (+https://studio-finder.vercel.app/about) contact@studio-finder.example.com"

const VENUE = getProviderVenues("studioax")[0]

async function fetchJson<T>(action: string, roomId: number, date: string): Promise<T> {
  const url = `${BASE_URL}?action=${action}&studio_id=${roomId}&date=${date}`
  await rateLimit(url)
  const json = await httpGet<{ data: T }>(url, { cache: "no-store", headers: { "User-Agent": USER_AGENT } })
  return json.data
}

function isWeekend(dateStr: string): boolean {
  const dow = new Date(dateStr + "T00:00:00Z").getUTCDay()
  return dow === 0 || dow === 6
}

function calcAxPrice(startStr: string, endStr: string, weekend: boolean): number | null {
  const [startH, startM] = startStr.split(":").map(Number)
  const [endHRaw, endM] = endStr.split(":").map(Number)
  const endH = endHRaw === 0 ? 24 : endHRaw
  const durationH = (endH * 60 + endM - (startH * 60 + startM)) / 60
  if (durationH <= 0) return null

  // 土日祝は終日 2,200円/h
  if (weekend) return Math.round(2200 * durationH)

  // 平日: 時間帯別レート
  const rate = startH < 18 ? 1650 : startH < 22 ? 2200 : 1100
  return Math.round(rate * durationH)
}

function parseSlot(timeStr: string, weekend: boolean): TimeSlot | null {
  const match = timeStr.match(/^(\d{2}:\d{2})-(\d{2}:\d{2})$/)
  if (!match) return null
  return { start: match[1], end: match[2], price: calcAxPrice(match[1], match[2], weekend) }
}

async function fetchRoomAvailability(roomId: number, date: string): Promise<TimeSlot[]> {
  const [reserved, available, repeater] = await Promise.all([
    fetchJson<{ booked_times?: string[] }>("get_reserved_times", roomId, date),
    fetchJson<{ available_times?: string[]; unavailable_times?: string[] }>("get_available_times", roomId, date),
    fetchJson<{ times?: string[] }>("get_repeater_unavailable_times_json", roomId, date),
  ])

  const unavailable = new Set([
    ...(reserved.booked_times ?? []),
    ...(available.unavailable_times ?? []),
    ...(repeater.times ?? []),
  ])

  const weekend = isWeekend(date)
  return (available.available_times ?? [])
    .filter((t) => !unavailable.has(t))
    .map((t) => parseSlot(t, weekend))
    .filter((s): s is TimeSlot => s !== null)
}

export class StudioAxProvider implements AvailabilityProvider {
  readonly providerId = "studioax"

  async fetchAvailability(date: string): Promise<ProviderVenue[]> {
    if (!VENUE?.rooms) return []

    const roomResults = await Promise.allSettled(
      VENUE.rooms.map(async (room) => ({
        room,
        slots: await fetchRoomAvailability(room.apiId!, date),
      }))
    )

    const rooms = roomResults
      .filter(
        (r): r is PromiseFulfilledResult<{ room: NonNullable<typeof VENUE.rooms>[0]; slots: TimeSlot[] }> =>
          r.status === "fulfilled"
      )
      .map(({ value }) => ({
        roomId: String(value.room.apiId),
        roomName: value.room.name,
        capacity: value.room.capacity,
        slots: value.slots,
        ...(value.room.roomUrl ? { roomUrl: value.room.roomUrl } : {}),
      }))
      .filter((r) => r.slots.length > 0)

    if (rooms.length === 0) return []

    return [
      {
        venueId: VENUE.venueId,
        venueName: VENUE.venueName,
        providerId: this.providerId,
        address: VENUE.address,
        lat: VENUE.lat,
        lng: VENUE.lng,
        sourceUrl: VENUE.sourceUrl,
        rooms,
      },
    ]
  }
}
