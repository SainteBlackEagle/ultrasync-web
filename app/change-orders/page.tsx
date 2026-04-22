"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type ChangeOrderStatus = "Pending" | "Approved" | "Rejected";
type StatusFilter = "All" | ChangeOrderStatus;

type Project = {
  id: string;
  name: string;
};

type ChangeOrderRow = {
  id: string;
  co_number: string;
  project_id: string;
  title: string;
  description: string;
  cost_impact: number;
  schedule_impact: number;
  reason: string;
  status: ChangeOrderStatus;
  created_at: string;
  projects: { name: string } | { name: string }[] | null;
};

type ChangeOrder = {
  id: string;
  coNumber: string;
  projectId: string;
  projectName: string;
  title: string;
  description: string;
  costImpact: number;
  scheduleImpact: number;
  reason: string;
  status: ChangeOrderStatus;
  date: string;
};

const reasons = [
  "Owner Request",
  "Design Error",
  "Unforeseen Condition",
  "Weather",
  "Other",
];

function currency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function toDisplayDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function normalizeProjectsName(projects: ChangeOrderRow["projects"]): string {
  if (!projects) {
    return "Unknown Project";
  }
  if (Array.isArray(projects)) {
    return projects[0]?.name ?? "Unknown Project";
  }
  return projects.name;
}

export default function ChangeOrdersPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [changeOrders, setChangeOrders] = useState<ChangeOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [projectId, setProjectId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [costImpact, setCostImpact] = useState("");
  const [scheduleImpact, setScheduleImpact] = useState("");
  const [reason, setReason] = useState("");

  const loadProjects = useCallback(async () => {
    // Try boolean is_active first, then fallback to text status = active.
    const byIsActive = await supabase
      .from("projects")
      .select("id,name")
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (!byIsActive.error) {
      setProjects((byIsActive.data as Project[]) ?? []);
      return;
    }

    const byStatus = await supabase
      .from("projects")
      .select("id,name")
      .eq("status", "active")
      .order("name", { ascending: true });

    if (byStatus.error) {
      console.error("Unable to load active projects:", byStatus.error.message);
      setProjects([]);
      return;
    }

    setProjects((byStatus.data as Project[]) ?? []);
  }, []);

  const loadChangeOrders = useCallback(async () => {
    const { data, error } = await supabase
      .from("change_orders")
      .select(
        "id,co_number,project_id,title,description,cost_impact,schedule_impact,reason,status,created_at,projects(name)",
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Unable to load change orders:", error.message);
      setChangeOrders([]);
      return;
    }

    const mapped = ((data ?? []) as ChangeOrderRow[]).map((row) => ({
      id: row.id,
      coNumber: row.co_number,
      projectId: row.project_id,
      projectName: normalizeProjectsName(row.projects),
      title: row.title,
      description: row.description,
      costImpact: Number(row.cost_impact ?? 0),
      scheduleImpact: Number(row.schedule_impact ?? 0),
      reason: row.reason,
      status: row.status,
      date: row.created_at,
    }));

    setChangeOrders(mapped);
  }, []);

  const loadPageData = useCallback(async () => {
    setIsLoading(true);
    await Promise.all([loadProjects(), loadChangeOrders()]);
    setIsLoading(false);
  }, [loadProjects, loadChangeOrders]);

  useEffect(() => {
    void (async () => {
      await loadPageData();
    })();
  }, [loadPageData]);

  useEffect(() => {
    if (!toastMessage) {
      return;
    }
    const timeout = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(timeout);
  }, [toastMessage]);

  const filteredChangeOrders = useMemo(() => {
    if (statusFilter === "All") {
      return changeOrders;
    }
    return changeOrders.filter((order) => order.status === statusFilter);
  }, [changeOrders, statusFilter]);

  const resetForm = () => {
    setProjectId("");
    setTitle("");
    setDescription("");
    setCostImpact("");
    setScheduleImpact("");
    setReason("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      !projectId ||
      !title.trim() ||
      !description.trim() ||
      !costImpact ||
      !scheduleImpact ||
      !reason
    ) {
      return;
    }

    setIsSubmitting(true);
    const { error } = await supabase.from("change_orders").insert({
      project_id: projectId,
      title: title.trim(),
      description: description.trim(),
      cost_impact: Number(costImpact),
      schedule_impact: Number(scheduleImpact),
      reason,
      status: "Pending",
    });

    setIsSubmitting(false);

    if (error) {
      console.error("Unable to submit change order:", error.message);
      return;
    }

    setToastMessage("Change order submitted successfully");
    resetForm();
    await loadChangeOrders();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {toastMessage ? (
        <div className="fixed right-4 top-4 z-50 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-lg">
          {toastMessage}
        </div>
      ) : null}

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-5">
          <h1 className="text-2xl font-bold">UltraSync Change Orders</h1>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">New Change Order</h2>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div>
                <label
                  htmlFor="project"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Project
                </label>
                <select
                  id="project"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  required
                >
                  <option value="">Select project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="title"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Change Order Title
                </label>
                <input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  placeholder="Enter a descriptive title"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-24 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                placeholder="Provide detailed description of the change order..."
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label
                  htmlFor="costImpact"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Cost Impact ($)
                </label>
                <input
                  id="costImpact"
                  type="number"
                  min="0"
                  step="0.01"
                  value={costImpact}
                  onChange={(e) => setCostImpact(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  placeholder="0.00"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="scheduleImpact"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Schedule Impact (days)
                </label>
                <input
                  id="scheduleImpact"
                  type="number"
                  min="0"
                  value={scheduleImpact}
                  onChange={(e) => setScheduleImpact(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  placeholder="0"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="reason"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Reason
                </label>
                <select
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  required
                >
                  <option value="">Select reason</option>
                  {reasons.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-md bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Submitting..." : "Submit Change Order"}
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              Existing Change Orders ({filteredChangeOrders.length})
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-600">Status</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="All">All</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[900px] border-collapse text-left text-sm">
              <thead className="bg-slate-100">
                <tr>
                  <th className="px-4 py-3 font-semibold text-slate-700">CO#</th>
                  <th className="px-4 py-3 font-semibold text-slate-700">Project</th>
                  <th className="px-4 py-3 font-semibold text-slate-700">Title</th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700">
                    Cost
                  </th>
                  <th className="px-4 py-3 text-center font-semibold text-slate-700">
                    Status
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-700">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td className="px-4 py-4 text-slate-500" colSpan={6}>
                      Loading change orders...
                    </td>
                  </tr>
                ) : filteredChangeOrders.length === 0 ? (
                  <tr>
                    <td className="px-4 py-4 text-slate-500" colSpan={6}>
                      No change orders found for this status.
                    </td>
                  </tr>
                ) : (
                  filteredChangeOrders.map((order) => (
                    <tr key={order.id} className="border-t border-slate-200">
                      <td className="px-4 py-3 font-mono font-medium text-blue-600">
                        {order.coNumber}
                      </td>
                      <td className="px-4 py-3 text-slate-800">{order.projectName}</td>
                      <td className="px-4 py-3 text-slate-800">{order.title}</td>
                      <td className="px-4 py-3 text-right font-medium text-slate-800">
                        {currency(order.costImpact)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={[
                            "inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold",
                            order.status === "Approved"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : order.status === "Rejected"
                                ? "border-rose-200 bg-rose-50 text-rose-700"
                                : "border-amber-200 bg-amber-50 text-amber-700",
                          ].join(" ")}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-slate-600">
                        {toDisplayDate(order.date)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
