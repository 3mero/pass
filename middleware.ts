import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// Solo inglés como idioma soportado
const supportedLanguages = ["en"]
const defaultLanguage = "en"

// Get the preferred language from the request
function getPreferredLanguage(request: NextRequest): string {
  // Siempre devolver inglés
  return defaultLanguage
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip middleware for static files, API routes, and Vercel Analytics
  if (
    pathname.startsWith("/_next") ||
    pathname.includes("/api/") ||
    pathname.includes("/_vercel") ||
    pathname.includes(".") // Skip files with extensions
  ) {
    return NextResponse.next()
  }

  // Check if the pathname already has a language
  const pathnameHasLanguage = supportedLanguages.some(
    (lang) => pathname.startsWith(`/${lang}/`) || pathname === `/${lang}`,
  )

  // If the pathname already includes a supported language, no need to redirect
  if (pathnameHasLanguage) {
    return NextResponse.next()
  }

  // For the root path, we'll let the root page component handle the redirect
  if (pathname === "/") {
    return NextResponse.next()
  }

  // For other paths without a language, add English
  request.nextUrl.pathname = `/en${pathname}`
  return NextResponse.redirect(request.nextUrl)
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|_vercel).*)"],
}
