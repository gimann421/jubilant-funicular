import { SiteHeader } from "@/components/site-header"
import { DomainSearchBar } from "@/components/domain-search-bar"
import { Globe, ShieldCheck, Zap } from "lucide-react"

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex min-h-[calc(100vh-4rem)] flex-col">
        {/* Hero section */}
        <section className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-20 text-center">
          <div className="space-y-4 max-w-2xl">
            <h1 className="text-5xl font-bold tracking-tight">
              Find your perfect domain
            </h1>
            <p className="text-xl text-muted-foreground">
              Search, purchase, and configure domains — powered by Vercel.
              Your billing, your account, fully under your control.
            </p>
          </div>
          <DomainSearchBar />
          <p className="text-sm text-muted-foreground">
            Connect your Vercel account to purchase. We&apos;ll handle DNS setup automatically.
          </p>
        </section>

        {/* Features section */}
        <section className="border-t bg-muted/30 px-4 py-16">
          <div className="container max-w-4xl mx-auto grid gap-8 sm:grid-cols-3">
            <div className="flex flex-col items-center gap-3 text-center">
              <Globe className="h-10 w-10 text-primary" />
              <h3 className="font-semibold">Instant Search</h3>
              <p className="text-sm text-muted-foreground">
                Check domain availability and pricing in real time.
              </p>
            </div>
            <div className="flex flex-col items-center gap-3 text-center">
              <ShieldCheck className="h-10 w-10 text-primary" />
              <h3 className="font-semibold">Your Vercel Billing</h3>
              <p className="text-sm text-muted-foreground">
                Domains are registered to your Vercel account. You pay Vercel directly.
              </p>
            </div>
            <div className="flex flex-col items-center gap-3 text-center">
              <Zap className="h-10 w-10 text-primary" />
              <h3 className="font-semibold">Auto DNS Setup</h3>
              <p className="text-sm text-muted-foreground">
                We configure your DNS records automatically after purchase.
              </p>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
