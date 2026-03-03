import { NextRequest, NextResponse } from "next/server"
import { auth } from "@auth"
import { purchaseDomain } from "@/lib/vercel-api"
import { z } from "zod"

const purchaseSchema = z.object({
  domain: z.string().min(1).max(253),
})

export async function POST(req: NextRequest) {
  const session = await auth()

  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const parsed = purchaseSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "domain is required" }, { status: 400 })
  }

  const { domain } = parsed.data

  try {
    const result = await purchaseDomain(domain, session.accessToken)
    return NextResponse.json({ success: true, domain: result.domain })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Purchase failed"
    // Map known Vercel error messages to appropriate HTTP status codes
    if (message.includes("already exists") || message.includes("already registered")) {
      return NextResponse.json({ error: "Domain is already registered" }, { status: 409 })
    }
    if (message.includes("payment") || message.includes("billing")) {
      return NextResponse.json(
        { error: "Payment issue — please check your Vercel billing settings" },
        { status: 402 }
      )
    }
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
