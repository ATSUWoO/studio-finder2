import { AvailabilityProvider, ProviderVenue } from "./types"
import { StudioAxProvider } from "./studioax"
import { AlleyoopProvider } from "./alleyoop"
import { Studio1000Provider } from "./studio1000"
// BuzzProvider: Cloudflare WAF でブロック中 (P0 法的対応により Cloudflare バイパスは実装しない)
// import { BuzzProvider } from "./buzz"
import { SproutProvider } from "./sprout"

const PROVIDERS: AvailabilityProvider[] = [
  new StudioAxProvider(),
  new AlleyoopProvider(),
  new Studio1000Provider(),
  // new BuzzProvider(),
  new SproutProvider(),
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
