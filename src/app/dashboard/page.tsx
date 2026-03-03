import { auth } from "@auth"
import { listDomains } from "@/lib/vercel-api"
import { DomainList } from "@/components/domain-list"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, AlertCircle } from "lucide-react"
import Link from "next/link"

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.accessToken) return null

  let domains: Awaited<ReturnType<typeof listDomains>>["domains"] = []
  let fetchError: string | null = null

  try {
    const data = await listDomains(session.accessToken)
    domains = data.domains
  } catch (err) {
    fetchError = err instanceof Error ? err.message : "Failed to load domains"
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Domains</h1>
          <p className="text-muted-foreground">
            Manage domains registered to your Vercel account
          </p>
        </div>
        <Button asChild className="gap-2">
          <Link href="/">
            <Plus className="h-4 w-4" />
            Add Domain
          </Link>
        </Button>
      </div>

      {fetchError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{fetchError}</AlertDescription>
        </Alert>
      )}

      <DomainList domains={domains} />
    </div>
  )
}
