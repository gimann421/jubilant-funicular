import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle, XCircle, ShoppingCart } from "lucide-react"

interface DomainResultCardProps {
  domain: string
  data: {
    available?: boolean
    price?: number
    period?: number
    error?: string
  }
}

export function DomainResultCard({ domain, data }: DomainResultCardProps) {
  if (data.error) {
    return (
      <Card>
        <CardContent className="flex items-center gap-4 p-6">
          <XCircle className="h-8 w-8 text-destructive flex-shrink-0" />
          <div>
            <p className="font-medium text-destructive">Could not check {domain}</p>
            <p className="text-sm text-muted-foreground">{data.error}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const { available, price, period = 1 } = data

  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-4 p-6">
        <div className="flex items-center gap-3">
          {available ? (
            <CheckCircle className="h-8 w-8 text-green-500 flex-shrink-0" />
          ) : (
            <XCircle className="h-8 w-8 text-destructive flex-shrink-0" />
          )}
          <div>
            <p className="text-xl font-semibold">{domain}</p>
            {available ? (
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="success">Available</Badge>
                {price !== undefined && (
                  <span className="text-sm text-muted-foreground">
                    ${price}/yr{period > 1 ? ` (${period}-year registration)` : ""}
                  </span>
                )}
              </div>
            ) : (
              <Badge variant="destructive" className="mt-1">
                Unavailable
              </Badge>
            )}
          </div>
        </div>

        {available && (
          <Button asChild className="gap-2 flex-shrink-0">
            <Link href={`/purchase/${encodeURIComponent(domain)}`}>
              <ShoppingCart className="h-4 w-4" />
              Buy Now
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
