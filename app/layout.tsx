import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Pre-Flight AI Briefer",
  description:
    "AI-powered aviation weather briefing tool. Get a plain-English pre-flight briefing using live METAR, TAF, SIGMET, and AIRMET data.",
  openGraph: {
    title: "Pre-Flight AI Briefer",
    description: "AI-powered aviation weather briefings powered by live FAA data and Claude AI.",
    type: "website",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  )
}
