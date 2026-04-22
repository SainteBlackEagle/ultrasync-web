import { useEffect, useState } from "react";
import { FolderKanban, TrendingUp, FileEdit, ClipboardList } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/lib/supabase";

const stats = [
  {
    title: "Active Projects",
    value: "8",
    icon: FolderKanban,
    accent: true,
  },
  {
    title: "Budget Used",
    value: "73%",
    icon: TrendingUp,
    hasProgress: true,
    progressValue: 73,
  },
  {
    title: "Open Change Orders",
    value: "3",
    icon: FileEdit,
    accent: true,
  },
  {
    title: "Daily Logs Today",
    value: "12",
    subValue: "of 15 submitted",
    icon: ClipboardList,
  },
];

export function StatCards() {
  const [activeProjects, setActiveProjects] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchActiveProjects() {
      setIsLoading(true);
      setError(null);

      const { count, error: countError } = await supabase
        .from("projects")
        .select("*", { count: "exact", head: true });

      if (countError) {
        setError("Unable to load active projects right now.");
      } else {
        setActiveProjects(count ?? 0);
      }

      setIsLoading(false);
    }

    void fetchActiveProjects();
  }, []);

  const displayStats = stats.map((stat) =>
    stat.title === "Active Projects"
      ? { ...stat, value: activeProjects?.toString() ?? "0" }
      : stat,
  );

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="border-border/50 bg-white shadow-sm">
            <CardContent className="p-6">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-3 h-10 w-16" />
              <Skeleton className="mt-4 h-2 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-border/50 bg-white shadow-sm">
        <CardContent className="p-6 text-sm text-red-600">{error}</CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {displayStats.map((stat) => (
        <Card
          key={stat.title}
          className="border-border/50 bg-white shadow-sm"
        >
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </p>
                <div className="flex items-baseline gap-2">
                  <p className="text-3xl font-bold tracking-tight text-foreground">
                    {stat.value}
                  </p>
                  {stat.subValue && (
                    <span className="text-sm text-muted-foreground">
                      {stat.subValue}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E87722]/10">
                <stat.icon className="h-5 w-5 text-[#E87722]" />
              </div>
            </div>
            {stat.hasProgress && (
              <div className="mt-4">
                <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-[#E87722] transition-all"
                    style={{ width: `${stat.progressValue}%` }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  $2.19M of $3M total budget
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
