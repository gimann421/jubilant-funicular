import crypto from "node:crypto"

/**
 * Validate a Vercel webhook signature.
 * Vercel uses HMAC-SHA1 and puts the hex digest in the x-vercel-signature header.
 *
 * Uses timingSafeEqual to prevent timing-based attacks.
 */
export function validateVercelWebhookSignature(
  rawBody: string,
  signature: string,
  secret: string
): boolean {
  const expected = crypto
    .createHmac("sha1", secret)
    .update(rawBody)
    .digest("hex")

  const expectedBuf = Buffer.from(expected, "utf8")
  const signatureBuf = Buffer.from(signature, "utf8")

  if (expectedBuf.length !== signatureBuf.length) return false
  return crypto.timingSafeEqual(expectedBuf, signatureBuf)
}
