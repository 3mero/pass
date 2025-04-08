import type React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Password Generator",
  description: "Generate secure passwords based on input text",
}

// Modificar para que solo soporte inglés
export function generateStaticParams() {
  return [{ lang: "en" }]
}

export default function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: { lang: string }
}) {
  // Siempre usar inglés, ignorar el parámetro de idioma
  return (
    <div lang="en" dir="ltr">
      {children}
    </div>
  )
}
