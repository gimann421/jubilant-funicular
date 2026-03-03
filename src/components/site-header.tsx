import Link from "next/link"
import { auth } from "@auth"
import { signIn, signOut } from "@auth"
import { Button } from "@/components/ui/button"
import { Globe } from "lucide-react"

export async function SiteHeader() {
  const session = await auth()

  return (
    <header className="border-b">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
          <Globe className="h-5 w-5" />
          <span>DomainHub</span>
        </Link>

        <nav className="flex items-center gap-4">
          {session ? (
            <>
              <Link
                href="/dashboard"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                My Domains
              </Link>
              <span className="text-sm text-muted-foreground">
                {session.user?.name ?? session.user?.email}
              </span>
              <form
                action={async () => {
                  "use server"
                  await signOut({ redirectTo: "/" })
                }}
              >
                <Button variant="outline" size="sm" type="submit">
                  Sign out
                </Button>
              </form>
            </>
          ) : (
            <form
              action={async () => {
                "use server"
                await signIn("vercel")
              }}
            >
              <Button size="sm" type="submit">
                Connect Vercel
              </Button>
            </form>
          )}
        </nav>
      </div>
    </header>
  )
}
