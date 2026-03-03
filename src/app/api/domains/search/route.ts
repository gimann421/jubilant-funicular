import { NextRequest, NextResponse } from "next/server"

const DOMAIN_REGEX = /^[a-z0-9][a-z0-9-]*\.[a-z]{2,}$/

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get("q")?.trim().toLowerCase()

  if (!query) {
    return NextResponse.json({ error: "Missing domain query" }, { status: 400 })
  }

  if (!DOMAIN_REGEX.test(query)) {
    return NextResponse.json({ error: "Invalid domain format" }, { status: 400 })
  }

  const serviceToken = process.env.VERCEL_SERVICE_TOKEN
  if (!serviceToken) {
    return NextResponse.json({ error: "Service not configured" }, { status: 503 })
  }

  try {
    const res = await fetch(
      `https://api.vercel.com/v4/domains/price?name=${encodeURIComponent(query)}`,
      {
        headers: { Authorization: `Bearer ${serviceToken}` },
        next: { revalidate: 60 }, // Cache availability for 60 seconds
      }
    )

    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      const message = (body as { error?: { message?: string } }).error?.message
      throw new Error(message ?? `Vercel API error: ${res.status}`)
    }

    const data = await res.json()
    return NextResponse.json({ domain: query, ...data })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to check domain"
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
