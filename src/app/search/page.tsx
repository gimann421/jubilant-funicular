import { Suspense } from "react"
import { SiteHeader } from "@/components/site-header"
import { DomainSearchBar } from "@/components/domain-search-bar"
import { DomainResultCard } from "@/components/domain-result-card"
import { Skeleton } from "@/components/ui/skeleton"

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>
}

async function SearchResult({ query }: { query: string }) {
  const res = await fetch(
    `${process.env.NEXTAUTH_URL}/api/domains/search?q=${encodeURIComponent(query)}`,
    { cache: "no-store" }
  )
  const data = await res.json()
  return <DomainResultCard domain={query} data={data} />
}

function ResultSkeleton() {
  return (
    <div className="flex items-center gap-4 rounded-lg border p-6">
      <Skeleton className="h-8 w-8 rounded-full" />
      <div className="space-y-2 flex-1">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-24" />
      </div>
      <Skeleton className="h-10 w-28" />
    </div>
  )
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams
  const query = params.q?.trim().toLowerCase() ?? ""

  return (
    <>
      <SiteHeader />
      <main className="container mx-auto max-w-2xl py-12 space-y-8 px-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Domain Search</h1>
          <p className="text-muted-foreground">
            {query ? `Results for "${query}"` : "Enter a domain name to search"}
          </p>
        </div>

        <DomainSearchBar defaultValue={query} />

        {query && (
          <Suspense fallback={<ResultSkeleton />}>
            <SearchResult query={query} />
          </Suspense>
        )}
      </main>
    </>
  )
}
