import type React from "react"
import type { Metadata } from "next"
import { GeistMono } from "geist/font/mono"
import "./globals.css"

const geistMono = GeistMono.variable

export const metadata: Metadata = {
  title: "Agencia Whatsapp — Dashboard",
  description: "Acompanhe automação dos leads",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" className={`${geistMono}`}>
      <body>{children}</body>
    </html>
  )
}
