import { auth } from "@auth"
import { getDomain } from "@/lib/vercel-api"
import { buildDefaultDnsRecords } from "@/lib/opensrs-client"
import { DnsRecordsTable } from "@/components/dns-records-table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Globe, Server, AlertCircle } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"

interface DomainDetailPageProps {
  params: Promise<{ domain: string }>
}

export default async function DomainDetailPage({ params }: DomainDetailPageProps) {
  const { domain: encodedDomain } = await params
  const domainName = decodeURIComponent(encodedDomain)

  const session = await auth()
  if (!session?.accessToken) return null

  let domainData: Awaited<ReturnType<typeof getDomain>>["domain"] | null = null
  let fetchError: string | null = null

  try {
    const result = await getDomain(domainName, session.accessToken)
    domainData = result.domain
  } catch (err) {
    const message = err instanceof Error ? err.message : ""
    if (message.includes("not found") || message.includes("404")) notFound()
    fetchError = message || "Failed to load domain details"
  }

  // Show the default DNS records that were configured via OpenSRS
  const defaultRecords = buildDefaultDnsRecords()

  return (
    <div className="space-y-6 max-w-3xl">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to domains
      </Link>

      {/* Domain overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Globe className="h-6 w-6 text-muted-foreground" />
              <CardTitle className="text-2xl">{domainName}</CardTitle>
            </div>
            {domainData && (
              domainData.nsVerifiedAt ? (
                <Badge variant="success">Active</Badge>
              ) : (
                <Badge variant="warning">DNS Propagating</Badge>
              )
            )}
          </div>
          {domainData && (
            <CardDescription>
              {domainData.expiresAt
                ? `Expires ${new Date(domainData.expiresAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`
                : "No expiry date"}
            </CardDescription>
          )}
        </CardHeader>
      </Card>

      {fetchError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{fetchError}</AlertDescription>
        </Alert>
      )}

      {/* DNS Records */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            <CardTitle>DNS Records</CardTitle>
          </div>
          <CardDescription>
            These records were automatically configured to point your domain to our infrastructure.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {defaultRecords.length > 0 ? (
            <DnsRecordsTable records={defaultRecords} />
          ) : (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                DNS records could not be displayed. Please check your server configuration
                (COMPANY_* environment variables).
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Nameserver info */}
      {domainData?.ns && domainData.ns.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Nameservers</CardTitle>
            <CardDescription>
              Your domain is using these nameservers set by Vercel.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1">
              {domainData.ns.map((ns) => (
                <li key={ns} className="font-mono text-sm">{ns}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end">
        <Button variant="outline" asChild>
          <a
            href={`https://vercel.com/domains/${domainName}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Manage in Vercel Dashboard ↗
          </a>
        </Button>
      </div>
    </div>
  )
}
