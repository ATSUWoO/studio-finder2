import type { Metadata } from "next"
import { Noto_Sans_JP } from "next/font/google"
import "./globals.css"

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
})

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://studio-finder.vercel.app"

export const metadata: Metadata = {
  title: "Studio Finder | 大阪のスタジオを一括検索",
  description: "大阪市内のダンス・レンタルスタジオを料金・定員・時間帯で横断検索。Studio AX・Alleyoop・Studio1000ほか複数サービスを一度に比較。",
  metadataBase: new URL(BASE_URL),
  icons: {
    icon: [
      { url: "/icon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icon-180.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.json",
  openGraph: {
    title: "Studio Finder | 大阪のスタジオを一括検索",
    description: "大阪市内のダンス・レンタルスタジオを料金・定員・時間帯で横断検索",
    url: BASE_URL,
    siteName: "Studio Finder",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Studio Finder — 大阪のスタジオを一括検索" }],
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Studio Finder | 大阪のスタジオを一括検索",
    description: "大阪市内のダンス・レンタルスタジオを料金・定員・時間帯で横断検索",
    images: ["/og-image.png"],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ja" className="h-full" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('studio-finder.theme');if(t==='light')document.documentElement.setAttribute('data-theme','light');}catch(e){}` }} />
      </head>
      <body className={`${notoSansJP.className} h-full antialiased`}>{children}</body>
    </html>
  )
}
