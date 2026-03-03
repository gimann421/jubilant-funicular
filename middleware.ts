import NextAuth from "next-auth"
import { authConfig } from "@auth-config"

export const { auth: middleware } = NextAuth(authConfig)

export const config = {
  matcher: [
    // Match all paths except Next.js internals, static files, and the webhook endpoint
    "/((?!api/webhooks|_next/static|_next/image|favicon.ico|.*\\.png$).*)",
  ],
}
