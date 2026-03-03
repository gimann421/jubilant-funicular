import { NextResponse } from "next/server"
import { auth } from "@auth"
import { listDomains } from "@/lib/vercel-api"

export async function GET() {
  const session = await auth()

  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const data = await listDomains(session.accessToken)
    return NextResponse.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to list domains"
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
