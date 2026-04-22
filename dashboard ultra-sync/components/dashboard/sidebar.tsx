"use client";

import {
  LayoutDashboard,
  FolderKanban,
  ClipboardList,
  Clock,
  DollarSign,
  FileEdit,
  BarChart3,
  Settings,
  HardHat,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: FolderKanban, label: "Projects", active: false },
  { icon: ClipboardList, label: "Daily Logs", active: false },
  { icon: Clock, label: "Timecards", active: false },
  { icon: DollarSign, label: "Cost Codes", active: false },
  { icon: FileEdit, label: "Change Orders", active: false },
  { icon: BarChart3, label: "Reports", active: false },
  { icon: Settings, label: "Settings", active: false },
];

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-[#1C2526]">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E87722]">
          <HardHat className="h-5 w-5 text-white" />
        </div>
        <span className="text-xl font-bold tracking-tight text-white">
          UltraSync
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => (
          <button
            key={item.label}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              item.active
                ? "bg-[#E87722] text-white"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </button>
        ))}
      </nav>

      {/* User Profile */}
      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E87722]/20 text-sm font-semibold text-[#E87722]">
            JM
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-medium text-white">
              John Mitchell
            </p>
            <p className="truncate text-xs text-gray-400">Project Manager</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
