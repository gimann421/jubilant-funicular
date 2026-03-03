import crypto from "node:crypto"
import https from "node:https"

// ─── Configuration ────────────────────────────────────────────────────────────

const OPENSRS_HOSTS = {
  test: "horizon.opensrs.net",
  production: "rr-n1-tor.opensrs.net",
} as const

const PORT = 55443

export type OpenSRSEnv = "test" | "production"

export interface DnsRecord {
  type: "A" | "AAAA" | "CNAME" | "MX" | "TXT" | "NS"
  subdomain: string // "@" for root, "www", "mail", etc.
  address: string
  ttl?: number
  priority?: number // For MX records only
}

// ─── Authentication ───────────────────────────────────────────────────────────

/**
 * Compute OpenSRS double-MD5 signature.
 * sig = MD5( MD5(xml + key) + key )
 * Node.js crypto returns lowercase hex by default — OpenSRS requires lowercase.
 */
function computeSignature(xml: string, apiKey: string): string {
  const inner = crypto.createHash("md5").update(xml + apiKey).digest("hex")
  return crypto.createHash("md5").update(inner + apiKey).digest("hex")
}

// ─── XML Builder ─────────────────────────────────────────────────────────────

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

function buildDtAssoc(obj: Record<string, unknown>): string {
  return Object.entries(obj)
    .map(([key, value]) => {
      if (Array.isArray(value)) {
        const items = value
          .map((v, i) => {
            if (typeof v === "object" && v !== null) {
              return `<item key="${i}"><dt_assoc>${buildDtAssoc(v as Record<string, unknown>)}</dt_assoc></item>`
            }
            return `<item key="${i}">${escapeXml(String(v))}</item>`
          })
          .join("\n")
        return `<item key="${escapeXml(key)}"><dt_array>${items}</dt_array></item>`
      }
      if (typeof value === "object" && value !== null) {
        return `<item key="${escapeXml(key)}"><dt_assoc>${buildDtAssoc(value as Record<string, unknown>)}</dt_assoc></item>`
      }
      return `<item key="${escapeXml(key)}">${escapeXml(String(value))}</item>`
    })
    .join("\n")
}

function buildXmlEnvelope(
  action: string,
  object: string,
  attributes: Record<string, unknown>
): string {
  return `<?xml version='1.0' encoding='UTF-8' standalone='no' ?>
<!DOCTYPE OPS_envelope SYSTEM 'ops.dtd'>
<OPS_envelope>
  <header>
    <version>0.9</version>
  </header>
  <body>
    <data_block>
      <dt_assoc>
        <item key="protocol">XCP</item>
        <item key="action">${escapeXml(action)}</item>
        <item key="object">${escapeXml(object)}</item>
        <item key="attributes">
          <dt_assoc>
            ${buildDtAssoc(attributes)}
          </dt_assoc>
        </item>
      </dt_assoc>
    </data_block>
  </body>
</OPS_envelope>`
}

// ─── HTTP Transport ───────────────────────────────────────────────────────────

function sendRequest(
  xml: string,
  username: string,
  apiKey: string,
  env: OpenSRSEnv
): Promise<string> {
  const signature = computeSignature(xml, apiKey)
  const host = OPENSRS_HOSTS[env]
  const bodyBuffer = Buffer.from(xml, "utf8")

  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: host,
        port: PORT,
        path: "/",
        method: "POST",
        headers: {
          "Content-Type": "text/xml",
          "X-Username": username,
          "X-Signature": signature,
          "Content-Length": bodyBuffer.byteLength,
        },
        // Allow self-signed certs on the test environment
        rejectUnauthorized: env === "production",
      },
      (res) => {
        const chunks: Buffer[] = []
        res.on("data", (chunk: Buffer) => chunks.push(chunk))
        res.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")))
      }
    )
    req.on("error", reject)
    req.write(bodyBuffer)
    req.end()
  })
}

// ─── OpenSRS Operations ───────────────────────────────────────────────────────

/**
 * Create the DNS zone for a domain in OpenSRS.
 * Must be called before setting any DNS records.
 * Idempotent: if the zone already exists, OpenSRS returns an error
 * which the caller should catch and ignore.
 */
export async function createDnsZone(
  domain: string,
  username: string,
  apiKey: string,
  env: OpenSRSEnv
): Promise<string> {
  const xml = buildXmlEnvelope("create_dns_zone", "domain", { domain })
  return sendRequest(xml, username, apiKey, env)
}

/**
 * Set (replace) all DNS records for a domain zone in OpenSRS.
 * Groups records by type as required by the OpenSRS API.
 */
export async function setDnsZone(
  domain: string,
  records: DnsRecord[],
  username: string,
  apiKey: string,
  env: OpenSRSEnv
): Promise<string> {
  // Group records by type
  const recordsByType: Record<string, Array<Record<string, string | number>>> = {}

  for (const record of records) {
    if (!recordsByType[record.type]) {
      recordsByType[record.type] = []
    }
    const entry: Record<string, string | number> = {
      subdomain: record.subdomain,
      address: record.address,
      ttl: record.ttl ?? 3600,
    }
    if (record.priority !== undefined) {
      entry.priority = record.priority
    }
    recordsByType[record.type].push(entry)
  }

  const xml = buildXmlEnvelope("set_dns_zone", "domain", {
    domain,
    records: recordsByType,
  })

  return sendRequest(xml, username, apiKey, env)
}

/**
 * Build the default DNS records that point a customer domain
 * at your company's infrastructure (web server + email provider).
 */
export function buildDefaultDnsRecords(): DnsRecord[] {
  const serverIp = process.env.COMPANY_SERVER_IP ?? ""
  const mxHost = process.env.COMPANY_MX_HOST ?? ""
  const spfDomain = process.env.COMPANY_SPF_DOMAIN ?? ""
  const dmarcEmail = process.env.COMPANY_DMARC_EMAIL ?? ""

  const records: DnsRecord[] = []

  if (serverIp) {
    records.push({ type: "A", subdomain: "@", address: serverIp, ttl: 3600 })
    records.push({ type: "A", subdomain: "www", address: serverIp, ttl: 3600 })
  }

  if (mxHost) {
    records.push({ type: "MX", subdomain: "@", address: mxHost, ttl: 3600, priority: 10 })
  }

  if (spfDomain) {
    records.push({
      type: "TXT",
      subdomain: "@",
      address: `v=spf1 include:${spfDomain} ~all`,
      ttl: 3600,
    })
  }

  if (dmarcEmail) {
    records.push({
      type: "TXT",
      subdomain: "_dmarc",
      address: `v=DMARC1; p=none; rua=mailto:${dmarcEmail}`,
      ttl: 3600,
    })
  }

  return records
}
