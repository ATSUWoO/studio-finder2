import type { Metadata } from "next"
import { Noto_Sans_JP } from "next/font/google"
import "./globals.css"

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "Studio Finder | 大阪のスタジオを一括検索",
  description: "大阪市内のダンス・レンタルスタジオを料金・定員・時間帯で横断検索",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ja" className="h-full">
      <body className={`${notoSansJP.className} h-full antialiased bg-[#08071A] text-slate-100`}>
        {children}
      </body>
    </html>
  )
}
