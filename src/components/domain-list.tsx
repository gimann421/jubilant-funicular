import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Globe, ChevronRight } from "lucide-react"
import type { VercelDomain } from "@/lib/vercel-api"

interface DomainListProps {
  domains: VercelDomain[]
}

function formatDate(timestamp: number | null): string {
  if (!timestamp) return "—"
  return new Date(timestamp).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function DomainList({ domains }: DomainListProps) {
  if (domains.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <Globe className="h-12 w-12 text-muted-foreground" />
          <div>
            <p className="font-semibold">No domains yet</p>
            <p className="text-sm text-muted-foreground">
              Purchase your first domain to get started.
            </p>
          </div>
          <Button asChild>
            <Link href="/">Search for a domain</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-3">
      {domains.map((domain) => (
        <Card key={domain.name} className="hover:bg-muted/30 transition-colors">
          <CardContent className="flex items-center justify-between p-5">
            <div className="flex items-center gap-3">
              <Globe className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="font-medium">{domain.name}</p>
                <p className="text-xs text-muted-foreground">
                  Expires: {formatDate(domain.expiresAt)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {domain.nsVerifiedAt ? (
                <Badge variant="success">Active</Badge>
              ) : (
                <Badge variant="warning">DNS Pending</Badge>
              )}
              <Button variant="ghost" size="icon" asChild>
                <Link href={`/dashboard/${encodeURIComponent(domain.name)}`}>
                  <ChevronRight className="h-4 w-4" />
                  <span className="sr-only">Manage {domain.name}</span>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
