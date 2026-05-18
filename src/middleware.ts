import { NextRequest, NextResponse } from "next/server"

// IP ごとのリクエスト履歴 { timestamp[] }
const rateMap = new Map<string, number[]>()
const WINDOW_MS = 60_000  // 1分
const MAX_REQUESTS = 20   // 1分あたりの上限

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  )
}

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const timestamps = (rateMap.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  if (timestamps.length >= MAX_REQUESTS) return true
  rateMap.set(ip, [...timestamps, now])
  return false
}

export function middleware(req: NextRequest) {
  // /api/availability のみ対象
  if (!req.nextUrl.pathname.startsWith("/api/availability")) {
    return NextResponse.next()
  }

  // レート制限
  const ip = getIp(req)
  if (isRateLimited(ip)) {
    return new NextResponse(JSON.stringify({ error: "Too Many Requests" }), {
      status: 429,
      headers: { "Content-Type": "application/json", "Retry-After": "60" },
    })
  }

  // Origin / Referer チェック（同一オリジンまたは未設定のブラウザリクエストのみ許可）
  const origin = req.headers.get("origin")
  const referer = req.headers.get("referer")
  const host = req.headers.get("host") ?? ""

  // origin が存在する場合は同一ホストか確認
  if (origin) {
    try {
      const originHost = new URL(origin).host
      if (originHost !== host) {
        return new NextResponse(JSON.stringify({ error: "Forbidden" }), {
          status: 403,
          headers: { "Content-Type": "application/json" },
        })
      }
    } catch {
      return new NextResponse(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      })
    }
  }

  // referer が存在する場合は同一ホストか確認
  if (!origin && referer) {
    try {
      const refererHost = new URL(referer).host
      if (refererHost !== host) {
        return new NextResponse(JSON.stringify({ error: "Forbidden" }), {
          status: 403,
          headers: { "Content-Type": "application/json" },
        })
      }
    } catch {
      return new NextResponse(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      })
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: "/api/:path*",
}
