import { AvailabilityProvider, ProviderVenue } from "./types"
// import { StudioAxProvider } from "./studioax"   // 許諾取得まで一時停止
// import { AlleyoopProvider } from "./alleyoop"   // 許諾取得まで一時停止
import { Studio1000Provider } from "./studio1000"
// import { BuzzProvider } from "./buzz"           // Cloudflare WAF ブロック中 + バイパス不可 (P0)
// import { SproutProvider } from "./sprout"       // 許諾取得まで一時停止

const PROVIDERS: AvailabilityProvider[] = [
  // new StudioAxProvider(),
  // new AlleyoopProvider(),
  new Studio1000Provider(),
  // new BuzzProvider(),
  // new SproutProvider(),
]

export async function fetchAllAvailability(date: string): Promise<{
  venues: ProviderVenue[]
  errors: { providerId: string; message: string }[]
}> {
  const startTs = Date.now()
  const results = await Promise.allSettled(
    PROVIDERS.map((p) => p.fetchAvailability(date))
  )

  const venues: ProviderVenue[] = []
  const errors: { providerId: string; message: string }[] = []
  for (let i = 0; i < results.length; i++) {
    const result = results[i]
    const providerId = PROVIDERS[i].providerId
    if (result.status === "fulfilled") {
      venues.push(...result.value)
      console.log(`[access] provider=${providerId} date=${date} status=ok venues=${result.value.length} ms=${Date.now() - startTs}`)
    } else {
      const message = String(result.reason)
      console.error(`[access] provider=${providerId} date=${date} status=error ms=${Date.now() - startTs}`, result.reason)
      errors.push({ providerId, message })
    }
  }
  return { venues, errors }
}
