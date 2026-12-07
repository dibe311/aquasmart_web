import type { Metadata } from "next"
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google"
import { Providers } from "@/components/providers"
import "./globals.css"

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "AquaSmart AIoT — Precision Aquaculture Monitoring",
  description:
    "Monitoring kualitas air akuakultur presisi tinggi: pH, suhu, TDS, kekeruhan, dan kendali aktuator cerdas.",
  keywords: ["akuakultur", "IoT", "kualitas air", "pemantauan", "ESP32", "AquaSmart"],
  authors: [{ name: "Alpin Aditya Pratama" }, { name: "Dimas Aryo Sejati" }],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} ${mono.variable}`}>
      <body className="font-body bg-foam text-ink antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
