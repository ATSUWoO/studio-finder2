import type { NextConfig } from "next"

const securityHeaders = [
  // クリックジャッキング防止
  { key: "X-Frame-Options", value: "DENY" },
  // MIME スニッフィング防止
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Referrer 情報を最小化
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // XSS フィルタ（レガシーブラウザ向け）
  { key: "X-XSS-Protection", value: "1; mode=block" },
  // Permissions Policy（カメラ・マイク等の機能をすべて無効化）
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  // HSTS（HTTPS 配信が前提のため設定。ローカル開発には影響しない）
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // CSP: 地図タイル・フォント・外部スクリプトを許可しつつ、インライン実行を制限
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // Leaflet の地図タイル（OpenStreetMap・CARTO）
      "img-src 'self' data: https://*.tile.openstreetmap.org https://unpkg.com https://*.basemaps.cartocdn.com",
      // Google Fonts
      "font-src 'self' https://fonts.gstatic.com",
      // Next.js の style-in-js / Leaflet がインライン style を使用するため unsafe-inline が必要
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      // Next.js の hydration スクリプトと Leaflet 初期化に unsafe-inline が必要
      // nonce ベース CSP へは将来移行を検討
      "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
      // API / Leaflet タイル取得先
      "connect-src 'self' https://api.m.studio1000.jp https://*.tile.openstreetmap.org https://*.basemaps.cartocdn.com",
      "frame-ancestors 'none'",
    ].join("; "),
  },
]

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // すべてのルートに適用
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        // API レスポンスには追加でキャッシュ制御ヘッダー
        source: "/api/availability",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=60, stale-while-revalidate=300",
          },
        ],
      },
    ]
  },
}

export default nextConfig
