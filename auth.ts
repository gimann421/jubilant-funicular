import NextAuth from "next-auth"
import { authConfig } from "./auth.config"

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    {
      id: "vercel",
      name: "Vercel",
      type: "oauth",
      authorization: {
        url: "https://vercel.com/oauth/authorize",
        params: {
          scope: "user",
        },
      },
      token: "https://api.vercel.com/v2/oauth/access_token",
      userinfo: "https://api.vercel.com/www/user",
      profile(profile: { user: { id: string; name?: string; username: string; email: string; avatar?: string } }) {
        return {
          id: profile.user.id,
          name: profile.user.name ?? profile.user.username,
          email: profile.user.email,
          image: profile.user.avatar ?? null,
        }
      },
      clientId: process.env.VERCEL_CLIENT_ID,
      clientSecret: process.env.VERCEL_CLIENT_SECRET,
    },
  ],
  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        token.accessToken = account.access_token as string
        if (account.team_id) token.teamId = account.team_id as string
      }
      return token
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string
      if (token.teamId) session.teamId = token.teamId as string
      return session
    },
  },
})
