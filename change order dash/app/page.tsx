"use client"

import { useState } from "react"
import { ChangeOrderForm } from "@/components/change-order-form"
import { ChangeOrderTable } from "@/components/change-order-table"
import { HardHat, Zap } from "lucide-react"

export interface ChangeOrder {
  id: string
  coNumber: string
  project: string
  title: string
  description: string
  costImpact: number
  scheduleImpact: number
  reason: string
  status: "Pending" | "Approved" | "Rejected"
  date: string
}

const initialChangeOrders: ChangeOrder[] = [
  {
    id: "1",
    coNumber: "CO-001",
    project: "Downtown Office Tower",
    title: "Foundation Reinforcement",
    description: "Additional rebar required due to soil conditions",
    costImpact: 45000,
    scheduleImpact: 5,
    reason: "Unforeseen Condition",
    status: "Approved",
    date: "2024-01-15",
  },
  {
    id: "2",
    coNumber: "CO-002",
    project: "Riverside Apartments",
    title: "HVAC System Upgrade",
    description: "Client requested higher efficiency units",
    costImpact: 78500,
    scheduleImpact: 12,
    reason: "Owner Request",
    status: "Pending",
    date: "2024-01-18",
  },
  {
    id: "3",
    coNumber: "CO-003",
    project: "Industrial Warehouse",
    title: "Roof Design Revision",
    description: "Structural calculations required updates",
    costImpact: 32000,
    scheduleImpact: 8,
    reason: "Design Error",
    status: "Approved",
    date: "2024-01-20",
  },
  {
    id: "4",
    coNumber: "CO-004",
    project: "Medical Center Wing B",
    title: "Storm Delay Compensation",
    description: "Three-day work stoppage due to severe weather",
    costImpact: 15000,
    scheduleImpact: 3,
    reason: "Weather",
    status: "Rejected",
    date: "2024-01-22",
  },
  {
    id: "5",
    coNumber: "CO-005",
    project: "Downtown Office Tower",
    title: "Electrical Panel Relocation",
    description: "Move main electrical panel per inspector request",
    costImpact: 12500,
    scheduleImpact: 2,
    reason: "Other",
    status: "Pending",
    date: "2024-01-25",
  },
]

export default function ChangeOrdersPage() {
  const [changeOrders, setChangeOrders] = useState<ChangeOrder[]>(initialChangeOrders)

  const handleSubmit = (newOrder: Omit<ChangeOrder, "id" | "coNumber" | "status" | "date">) => {
    const newCO: ChangeOrder = {
      ...newOrder,
      id: (changeOrders.length + 1).toString(),
      coNumber: `CO-${String(changeOrders.length + 1).padStart(3, "0")}`,
      status: "Pending",
      date: new Date().toISOString().split("T")[0],
    }
    setChangeOrders([newCO, ...changeOrders])
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center rounded-lg bg-primary p-2">
              <Zap className="h-6 w-6 text-primary-foreground" />
            </div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-foreground">UltraSync</h1>
              <span className="text-muted-foreground">|</span>
              <div className="flex items-center gap-2 text-muted-foreground">
                <HardHat className="h-5 w-5" />
                <span className="font-medium">Change Orders</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="space-y-8">
          <ChangeOrderForm onSubmit={handleSubmit} />
          <ChangeOrderTable changeOrders={changeOrders} />
        </div>
      </main>
    </div>
  )
}
