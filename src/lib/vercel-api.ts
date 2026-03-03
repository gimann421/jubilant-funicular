const VERCEL_API_BASE = "https://api.vercel.com"

// ─── Types ───────────────────────────────────────────────────────────────────

export interface DomainPriceResult {
  price: number
  period: number
  available: boolean
}

export interface PurchasedDomain {
  name: string
  boughtAt: string
  expiresAt: string
  ns: string[]
}

export interface VercelDomain {
  name: string
  serviceType: string
  nsVerifiedAt: string | null
  createdAt: number
  expiresAt: number | null
  cdnEnabled: boolean
  ns?: string[]
}

// ─── Internal fetch helper ────────────────────────────────────────────────────

async function vercelFetch<T>(
  path: string,
  accessToken: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${VERCEL_API_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...options?.headers,
    },
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const message = (body as { error?: { message?: string } }).error?.message
    throw new Error(message ?? `Vercel API error: ${res.status}`)
  }

  return res.json() as Promise<T>
}

// ─── Public API functions ─────────────────────────────────────────────────────

/**
 * Check domain price and availability.
 * Can be called with a service token (public domain search).
 */
export async function checkDomainPrice(
  domain: string,
  accessToken: string
): Promise<DomainPriceResult> {
  return vercelFetch<DomainPriceResult>(
    `/v4/domains/price?name=${encodeURIComponent(domain)}`,
    accessToken
  )
}

/**
 * Purchase a domain using the user's own OAuth access token.
 * The purchase is charged to the user's Vercel billing account.
 */
export async function purchaseDomain(
  domain: string,
  accessToken: string
): Promise<{ domain: PurchasedDomain }> {
  return vercelFetch<{ domain: PurchasedDomain }>("/v4/domains/buy", accessToken, {
    method: "POST",
    body: JSON.stringify({ name: domain }),
  })
}

/**
 * List all domains on the user's Vercel account.
 */
export async function listDomains(
  accessToken: string
): Promise<{ domains: VercelDomain[] }> {
  return vercelFetch<{ domains: VercelDomain[] }>("/v5/domains", accessToken)
}

/**
 * Get details for a single domain.
 */
export async function getDomain(
  domain: string,
  accessToken: string
): Promise<{ domain: VercelDomain }> {
  return vercelFetch<{ domain: VercelDomain }>(
    `/v5/domains/${encodeURIComponent(domain)}`,
    accessToken
  )
}
