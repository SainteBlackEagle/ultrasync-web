"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ClipboardList } from "lucide-react"
import type { ChangeOrder } from "@/app/page"

interface ChangeOrderTableProps {
  changeOrders: ChangeOrder[]
}

function StatusBadge({ status }: { status: ChangeOrder["status"] }) {
  const variants: Record<ChangeOrder["status"], string> = {
    Pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    Approved: "bg-green-500/20 text-green-400 border-green-500/30",
    Rejected: "bg-red-500/20 text-red-400 border-red-500/30",
  }

  return (
    <Badge variant="outline" className={`font-medium ${variants[status]}`}>
      {status}
    </Badge>
  )
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function ChangeOrderTable({ changeOrders }: ChangeOrderTableProps) {
  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-xl text-foreground">
          <ClipboardList className="h-5 w-5 text-primary" />
          Existing Change Orders
          <span className="ml-2 rounded-full bg-muted px-2.5 py-0.5 text-sm font-normal text-muted-foreground">
            {changeOrders.length}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border bg-muted/50 hover:bg-muted/50">
                <TableHead className="text-muted-foreground font-semibold">CO#</TableHead>
                <TableHead className="text-muted-foreground font-semibold">Project</TableHead>
                <TableHead className="text-muted-foreground font-semibold">Title</TableHead>
                <TableHead className="text-muted-foreground font-semibold text-right">Cost</TableHead>
                <TableHead className="text-muted-foreground font-semibold text-center">Status</TableHead>
                <TableHead className="text-muted-foreground font-semibold text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {changeOrders.map((co) => (
                <TableRow key={co.id} className="border-border hover:bg-muted/30">
                  <TableCell className="font-mono font-medium text-primary">
                    {co.coNumber}
                  </TableCell>
                  <TableCell className="text-foreground">{co.project}</TableCell>
                  <TableCell className="text-foreground max-w-xs truncate">
                    {co.title}
                  </TableCell>
                  <TableCell className="text-right font-medium text-foreground">
                    {formatCurrency(co.costImpact)}
                  </TableCell>
                  <TableCell className="text-center">
                    <StatusBadge status={co.status} />
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {formatDate(co.date)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
