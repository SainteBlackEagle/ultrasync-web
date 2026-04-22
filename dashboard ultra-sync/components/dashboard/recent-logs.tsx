import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { Skeleton } from "@/components/ui/skeleton";

type DailyLogRow = {
  id: string | number;
  foreman_name: string | null;
  project_name: string | null;
  status: string | null;
  submitted_at: string | null;
};

type RecentLogItem = {
  id: string | number;
  foreman: string;
  initials: string;
  jobSite: string;
  date: string;
  status: string;
};

function getInitials(name: string): string {
  const parts = name.trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "NA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function RecentLogs() {
  const [recentLogs, setRecentLogs] = useState<RecentLogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRecentLogs() {
      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from("daily_logs")
        .select("id,foreman_name,project_name,status,submitted_at")
        .order("submitted_at", { ascending: false })
        .limit(5);

      if (fetchError) {
        setError("Unable to load recent daily logs right now.");
        setIsLoading(false);
        return;
      }

      const normalized = ((data ?? []) as DailyLogRow[]).map((log) => {
        const foreman = log.foreman_name ?? "Unknown Foreman";
        return {
          id: log.id,
          foreman,
          initials: getInitials(foreman),
          jobSite: log.project_name ?? "Unknown Project",
          date: log.submitted_at
            ? new Date(log.submitted_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "No date",
          status: log.status ?? "Pending",
        };
      });

      setRecentLogs(normalized);
      setIsLoading(false);
    }

    void fetchRecentLogs();
  }, []);

  if (isLoading) {
    return (
      <Card className="border-border/50 bg-white shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-foreground">
            Recent Daily Logs
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-border/50 bg-white shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-foreground">
            Recent Daily Logs
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-red-600">{error}</CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50 bg-white shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-foreground">
          Recent Daily Logs
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentLogs.map((log) => (
            <div
              key={log.id}
              className="flex items-center justify-between rounded-lg border border-border/50 bg-muted/30 p-4"
            >
              <div className="flex items-center gap-4">
                <Avatar className="h-10 w-10 border-2 border-[#E87722]/20">
                  <AvatarFallback className="bg-[#1C2526] text-sm font-medium text-white">
                    {log.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-foreground">{log.foreman}</p>
                  <p className="text-sm text-muted-foreground">{log.jobSite}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">{log.date}</span>
                <Badge
                  variant={log.status === "Submitted" ? "default" : "secondary"}
                  className={cn(
                    "min-w-[90px] justify-center font-medium",
                    log.status === "Submitted"
                      ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                      : "bg-amber-100 text-amber-700 hover:bg-amber-100"
                  )}
                >
                  {log.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
