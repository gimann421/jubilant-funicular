import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import type { DnsRecord } from "@/lib/opensrs-client"

interface DnsRecordsTableProps {
  records: DnsRecord[]
}

const TYPE_COLORS: Record<string, "default" | "secondary" | "outline"> = {
  A: "default",
  AAAA: "default",
  CNAME: "secondary",
  MX: "secondary",
  TXT: "outline",
  NS: "outline",
}

export function DnsRecordsTable({ records }: DnsRecordsTableProps) {
  if (records.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-4 text-center">
        No DNS records configured yet.
      </p>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Type</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Value</TableHead>
          <TableHead>TTL</TableHead>
          <TableHead>Priority</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {records.map((record, idx) => (
          <TableRow key={idx}>
            <TableCell>
              <Badge variant={TYPE_COLORS[record.type] ?? "outline"}>
                {record.type}
              </Badge>
            </TableCell>
            <TableCell className="font-mono text-sm">{record.subdomain}</TableCell>
            <TableCell className="font-mono text-sm max-w-xs truncate">{record.address}</TableCell>
            <TableCell className="text-muted-foreground text-sm">{record.ttl ?? 3600}s</TableCell>
            <TableCell className="text-muted-foreground text-sm">
              {record.priority !== undefined ? record.priority : "—"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
