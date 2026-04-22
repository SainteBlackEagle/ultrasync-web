"use client";

import { Sidebar } from "@/components/dashboard/sidebar";
import { StatCards } from "@/components/dashboard/stat-cards";
import { BudgetTable } from "@/components/dashboard/budget-table";
import { RecentLogs } from "@/components/dashboard/recent-logs";
import { Bell, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen bg-muted/40">
      <Sidebar />

      {/* Main Content */}
      <main className="ml-64 flex-1">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/50 bg-white px-8">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Dashboard</h1>
            <p className="text-sm text-muted-foreground">
              Welcome back, John. Here&apos;s your project overview.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search projects..."
                className="w-64 pl-9"
              />
            </div>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#E87722] text-[10px] font-medium text-white">
                3
              </span>
            </Button>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="space-y-6 p-8">
          <StatCards />
          <BudgetTable />
          <RecentLogs />
        </div>
      </main>
    </div>
  );
}
