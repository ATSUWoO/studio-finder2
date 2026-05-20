/**
 * Simple per-domain rate limiter.
 * Enforces a minimum interval between requests to the same host.
 * Runs in the Node.js server process; resets on cold start.
 */

const MIN_INTERVAL_MS = 1000
const lastRequestTime = new Map<string, number>()

function getHost(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

/** Wait if necessary so that at least MIN_INTERVAL_MS has passed since the last request to this host. */
export async function rateLimit(url: string): Promise<void> {
  const host = getHost(url)
  const last = lastRequestTime.get(host) ?? 0
  const now = Date.now()
  const wait = MIN_INTERVAL_MS - (now - last)
  if (wait > 0) {
    await new Promise<void>((resolve) => setTimeout(resolve, wait))
  }
  lastRequestTime.set(host, Date.now())
}
