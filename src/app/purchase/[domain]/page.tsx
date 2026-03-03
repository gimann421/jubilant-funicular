"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, ArrowLeft, CheckCircle, AlertCircle, Loader2, Shield, Zap } from "lucide-react"

interface PurchasePageProps {
  params: Promise<{ domain: string }>
}

type PurchaseState = "idle" | "loading" | "success" | "error"

export default function PurchasePage({ params }: PurchasePageProps) {
  const router = useRouter()
  const [state, setState] = useState<PurchaseState>("idle")
  const [errorMessage, setErrorMessage] = useState("")

  // Decode domain from URL params — params is async in Next 14 PPR but we handle it in the component
  const [domain, setDomain] = useState<string | null>(null)

  // Resolve params
  if (!domain) {
    params.then((p) => setDomain(decodeURIComponent(p.domain)))
  }

  async function handlePurchase() {
    if (!domain) return
    setState("loading")
    setErrorMessage("")

    try {
      const res = await fetch("/api/domains/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain }),
      })

      const data = await res.json()

      if (!res.ok) {
        if (res.status === 401) {
          // Not authenticated — redirect to sign in
          window.location.href = `/api/auth/signin?callbackUrl=${encodeURIComponent(window.location.href)}`
          return
        }
        throw new Error(data.error ?? "Purchase failed")
      }

      setState("success")
      setTimeout(() => router.push("/dashboard"), 2500)
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong")
      setState("error")
    }
  }

  if (!domain) {
    return (
      <div className="container max-w-lg mx-auto py-12 px-4">
        <div className="h-64 rounded-lg bg-muted animate-pulse" />
      </div>
    )
  }

  return (
    <div className="container max-w-lg mx-auto py-12 px-4 space-y-6">
      <Link
        href={`/search?q=${encodeURIComponent(domain)}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to search
      </Link>

      {state === "success" ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <CheckCircle className="h-16 w-16 text-green-500" />
            <div>
              <h2 className="text-2xl font-bold">Purchase complete!</h2>
              <p className="text-muted-foreground mt-2">
                <strong>{domain}</strong> has been registered to your Vercel account.
                DNS records are being configured — redirecting to your dashboard…
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Purchase Domain
            </CardTitle>
            <CardDescription>
              Review your order before confirming
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Domain name */}
            <div className="rounded-lg border bg-muted/30 p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-lg">{domain}</p>
                <p className="text-sm text-muted-foreground">Annual registration</p>
              </div>
              <Badge variant="success">Available</Badge>
            </div>

            {/* What happens next */}
            <div className="space-y-3">
              <p className="text-sm font-medium">What happens after purchase:</p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <Shield className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                  Domain is registered to your Vercel account — you&apos;re billed by Vercel directly
                </li>
                <li className="flex items-start gap-2">
                  <Zap className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                  DNS records are automatically configured for your website and email
                </li>
              </ul>
            </div>

            {state === "error" && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Purchase failed</AlertTitle>
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            )}
          </CardContent>

          <CardFooter className="flex gap-3">
            <Button
              className="flex-1 gap-2"
              onClick={handlePurchase}
              disabled={state === "loading"}
            >
              {state === "loading" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing…
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4" />
                  Confirm Purchase
                </>
              )}
            </Button>
            <Button variant="outline" asChild>
              <Link href="/">Cancel</Link>
            </Button>
          </CardFooter>
        </Card>
      )}

      <p className="text-xs text-center text-muted-foreground">
        By purchasing, you agree to Vercel&apos;s domain registration terms.
        Your payment method on file with Vercel will be charged.
      </p>
    </div>
  )
}
