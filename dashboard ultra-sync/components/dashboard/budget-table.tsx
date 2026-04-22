import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { Skeleton } from "@/components/ui/skeleton";

type CostCode = {
  budgeted_cost: number | null;
  actual_cost: number | null;
};

type ProjectBudgetRow = {
  id: string | number;
  name: string;
  cost_codes: CostCode[] | null;
};

type BudgetRow = {
  project: string;
  budget: number;
  actual: number;
  status: "On Track" | "At Risk" | "Over Budget";
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function getStatusVariant(status: string): "default" | "destructive" | "secondary" {
  switch (status) {
    case "On Track":
      return "default";
    case "At Risk":
      return "secondary";
    case "Over Budget":
      return "destructive";
    default:
      return "default";
  }
}

export function BudgetTable() {
  const [budgetData, setBudgetData] = useState<BudgetRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBudgetData() {
      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from("projects")
        .select("id,name,cost_codes(budgeted_cost,actual_cost)");

      if (fetchError) {
        setError("Unable to load budget data right now.");
        setIsLoading(false);
        return;
      }

      const normalizedRows: BudgetRow[] = ((data ?? []) as ProjectBudgetRow[]).map(
        (project) => {
          const totals = (project.cost_codes ?? []).reduce(
            (acc, code) => {
              acc.budget += code.budgeted_cost ?? 0;
              acc.actual += code.actual_cost ?? 0;
              return acc;
            },
            { budget: 0, actual: 0 },
          );

          const variance = totals.budget - totals.actual;
          let status: BudgetRow["status"] = "On Track";
          if (variance < 0) status = "Over Budget";
          else if (variance <= totals.budget * 0.1) status = "At Risk";

          return {
            project: project.name,
            budget: totals.budget,
            actual: totals.actual,
            status,
          };
        },
      );

      setBudgetData(normalizedRows);
      setIsLoading(false);
    }

    void fetchBudgetData();
  }, []);

  if (isLoading) {
    return (
      <Card className="border-border/50 bg-white shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-foreground">
            Budget vs Actual
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-full" />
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
            Budget vs Actual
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
          Budget vs Actual
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-semibold text-foreground">
                Project Name
              </TableHead>
              <TableHead className="text-right font-semibold text-foreground">
                Budget
              </TableHead>
              <TableHead className="text-right font-semibold text-foreground">
                Actual Cost
              </TableHead>
              <TableHead className="text-right font-semibold text-foreground">
                Variance
              </TableHead>
              <TableHead className="text-right font-semibold text-foreground">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {budgetData.map((row) => {
              const variance = row.budget - row.actual;
              const isUnderBudget = variance >= 0;
              return (
                <TableRow key={row.project}>
                  <TableCell className="font-medium text-foreground">
                    {row.project}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {formatCurrency(row.budget)}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {formatCurrency(row.actual)}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "text-right font-semibold",
                      isUnderBudget ? "text-emerald-600" : "text-red-600"
                    )}
                  >
                    {isUnderBudget ? "+" : ""}
                    {formatCurrency(variance)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge
                      variant={getStatusVariant(row.status)}
                      className={cn(
                        "font-medium",
                        row.status === "On Track" &&
                          "bg-emerald-100 text-emerald-700 hover:bg-emerald-100",
                        row.status === "At Risk" &&
                          "bg-amber-100 text-amber-700 hover:bg-amber-100",
                        row.status === "Over Budget" &&
                          "bg-red-100 text-red-700 hover:bg-red-100"
                      )}
                    >
                      {row.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
