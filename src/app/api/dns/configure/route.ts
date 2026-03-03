import { NextRequest, NextResponse } from "next/server"
import {
  createDnsZone,
  setDnsZone,
  buildDefaultDnsRecords,
  type OpenSRSEnv,
} from "@/lib/opensrs-client"
import { z } from "zod"

const bodySchema = z.object({
  domain: z.string().min(1),
})

export async function POST(req: NextRequest) {
  // Protect this internal route — only the webhook handler calls it
  const secret = req.headers.get("x-internal-secret")
  if (secret !== process.env.INTERNAL_API_SECRET) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "domain is required" }, { status: 400 })
  }

  const { domain } = parsed.data
  const username = process.env.OPENSRS_USERNAME ?? ""
  const apiKey = process.env.OPENSRS_API_KEY ?? ""
  const env = (process.env.OPENSRS_ENV ?? "test") as OpenSRSEnv

  if (!username || !apiKey) {
    console.error("[DNS configure] OpenSRS credentials not configured")
    return NextResponse.json({ error: "DNS service not configured" }, { status: 503 })
  }

  try {
    // Step 1: Create the DNS zone (idempotent — ignore "already exists" errors)
    try {
      await createDnsZone(domain, username, apiKey, env)
      console.log(`[DNS configure] Created DNS zone for ${domain}`)
    } catch (zoneErr) {
      const msg = zoneErr instanceof Error ? zoneErr.message : String(zoneErr)
      // If the zone already exists, continue to set records
      if (!msg.toLowerCase().includes("already") && !msg.toLowerCase().includes("exists")) {
        throw zoneErr
      }
      console.log(`[DNS configure] Zone for ${domain} already exists — skipping create`)
    }

    // Step 2: Set default DNS records pointing to company infrastructure
    const records = buildDefaultDnsRecords()

    if (records.length === 0) {
      console.warn("[DNS configure] No DNS records to set — check COMPANY_* env vars")
    } else {
      await setDnsZone(domain, records, username, apiKey, env)
      console.log(`[DNS configure] Set ${records.length} DNS records for ${domain}`)
    }

    return NextResponse.json({ success: true, domain, recordsSet: records.length })
  } catch (err) {
    const message = err instanceof Error ? err.message : "OpenSRS error"
    console.error(`[DNS configure] Failed for ${domain}:`, message)
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
