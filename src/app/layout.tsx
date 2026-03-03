import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Domain Manager",
  description: "Search, purchase, and manage your domains",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
