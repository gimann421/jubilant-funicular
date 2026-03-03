import { NextRequest, NextResponse } from "next/server"
import { validateVercelWebhookSignature } from "@/lib/webhook-validation"

interface VercelWebhookPayload {
  type: string
  payload: {
    name?: string
    [key: string]: unknown
  }
}

export async function POST(req: NextRequest) {
  // Read raw body as text BEFORE JSON parsing — signature is over the raw bytes
  const rawBody = await req.text()
  const signature = req.headers.get("x-vercel-signature") ?? ""
  const secret = process.env.VERCEL_WEBHOOK_SECRET ?? ""

  if (!secret) {
    console.error("[Webhook] VERCEL_WEBHOOK_SECRET is not configured")
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 })
  }

  if (!validateVercelWebhookSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
  }

  let payload: VercelWebhookPayload
  try {
    payload = JSON.parse(rawBody) as VercelWebhookPayload
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  // Handle domain.created — this fires when a domain is registered via Vercel
  // (by purchase, transfer, or DNS-only add)
  if (payload.type === "domain.created") {
    const domainName = payload.payload?.name

    if (domainName && typeof domainName === "string") {
      console.log(`[Webhook] domain.created for ${domainName} — triggering DNS config`)

      // Fire-and-forget: return 200 immediately, configure DNS asynchronously
      const internalUrl = new URL("/api/dns/configure", process.env.NEXTAUTH_URL)
      fetch(internalUrl.toString(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-internal-secret": process.env.INTERNAL_API_SECRET ?? "",
        },
        body: JSON.stringify({ domain: domainName }),
      }).catch((err: unknown) => {
        console.error(`[Webhook] DNS configure failed for ${domainName}:`, err)
      })
    }
  }

  // Always return 200 — Vercel retries on non-2xx responses
  return NextResponse.json({ received: true })
}
