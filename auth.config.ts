import type { NextAuthConfig } from "next-auth"

/**
 * Edge-safe Auth.js config — no Node.js-only imports.
 * Used by middleware (edge runtime) and extended by auth.ts (server runtime).
 */
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/",
    error: "/",
  },
  session: { strategy: "jwt" },
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user
      const { pathname } = request.nextUrl
      const isProtected =
        pathname.startsWith("/dashboard") || pathname.startsWith("/purchase")
      if (isProtected && !isLoggedIn) return false
      return true
    },
  },
  providers: [],
}
