import type React from "react"
import type { Metadata } from "next"
import "@/app/globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import { Analytics } from "@vercel/analytics/react"

export const metadata: Metadata = {
  title: "Advanced Password Generator",
  description: "Generate secure and memorable passwords based on input text",
  metadataBase: new URL("https://password-generator.vercel.app"),
  openGraph: {
    title: "Advanced Password Generator",
    description: "Generate secure and memorable passwords based on input text",
    url: "https://password-generator.vercel.app",
    siteName: "Advanced Password Generator",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Advanced Password Generator",
    description: "Generate secure and memorable passwords based on input text",
  },
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
          <Toaster />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}


import './globals.css'