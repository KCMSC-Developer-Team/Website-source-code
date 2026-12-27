"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Alert, Badge, EmptyState, PageHeader } from "@/components/admin/ui";
import {
  CATEGORY_LABELS,
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/lib/complaint-config";

type ComplaintRow = {
  id: string;
  referenceId: string;
  subject: string;
  category: keyof typeof CATEGORY_LABELS;
  locationDepartment: string | null;
  incidentAt: string | null;
  status: keyof typeof STATUS_LABELS;
  priority: keyof typeof PRIORITY_LABELS;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  _count: { attachments: number };
};

type Props = {
  complaints: ComplaintRow[];
  summary: {
    total: number;
    new: number;
    underReview: number;
    investigating: number;
    resolved: number;
    dismissed: number;
    urgentHigh: number;
  };
  pagination: { page: number; pageSize: number; total: number; totalPages: number };
  filters: Record<string, string>;
  baseQuery: string;
};

const formatDate = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(new Date(value))
    : "Not provided";

export function ComplaintsDashboard({
  complaints,
  summary,
  pagination,
  filters,
  baseQuery,
}: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkAction, setBulkAction] = useState("status");
  const [bulkValue, setBulkValue] = useState("UNDER_REVIEW");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const allSelected = complaints.length > 0 && complaints.every((complaint) => selected.has(complaint.id));
  const selectedIds = useMemo(() => Array.from(selected), [selected]);
  const activeFilters = Object.entries(filters).filter(
    ([key, value]) =>
      value &&
      key !== "page" &&
      !(key === "sort" && value === "newest"),
  );

  function toggleAll() {
    setSelected((current) => {
      const next = new Set(current);
      if (allSelected) complaints.forEach((complaint) => next.delete(complaint.id));
      else complaints.forEach((complaint) => next.add(complaint.id));
      return next;
    });
  }

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function runBulkAction() {
    if (!selectedIds.length) {
      setMessage("Select at least one complaint.");
      return;
    }
    const label =
      bulkAction === "archive"
        ? bulkValue === "true"
          ? "archive"
          : "restore"
        : `change ${bulkAction} to ${bulkValue.replaceAll("_", " ").toLowerCase()}`;
    if (!window.confirm(`Are you sure you want to ${label} ${selectedIds.length} complaint(s)?`)) return;

    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/complaints/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: bulkAction,
          ids: selectedIds,
          value: bulkAction === "archive" ? bulkValue === "true" : bulkValue,
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Bulk action failed.");
      setSelected(new Set());
      setMessage("The selected complaints were updated.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Bulk action failed.");
    } finally {
      setBusy(false);
    }
  }

  function openReport(mode: "selected" | "filtered") {
    const params = new URLSearchParams(baseQuery);
    params.delete("page");
    if (mode === "selected") {
      if (!selectedIds.length) {
        setMessage("Select at least one complaint.");
        return;
      }
      params.set("ids", selectedIds.join(","));
    }
    window.open(`/admin/complaints/print?${params.toString()}`, "_blank", "noopener,noreferrer");
  }

  function exportCsv() {
    const params = new URLSearchParams(baseQuery);
    params.delete("page");
    if (selectedIds.length) params.set("ids", selectedIds.join(","));
    window.location.href = `/api/admin/complaints/export?${params.toString()}`;
  }

  const pageParams = new URLSearchParams(baseQuery);
  const pageHref = (page: number) => {
    pageParams.set("page", String(page));
    return `/admin/complaints?${pageParams.toString()}`;
  };

  const tabs = [
    ["", "All", summary.total],
    ["NEW", "New", summary.new],
    ["UNDER_REVIEW", "Under review", summary.underReview],
    ["INVESTIGATING", "Investigating", summary.investigating],
    ["RESOLVED", "Resolved", summary.resolved],
    ["DISMISSED", "Dismissed", summary.dismissed],
  ] as const;

  const advancedKeys = ["department", "submittedFrom", "submittedTo", "incidentFrom", "incidentTo", "attachments", "sort", "includeArchived"];
  const advancedOpen = activeFilters.some(([key]) => advancedKeys.includes(key));
  const priorityTone = { LOW: undefined, NORMAL: "blue", HIGH: "amber", URGENT: "red" } as const;
  const statusTone = { NEW: "red", UNDER_REVIEW: "amber", INVESTIGATING: "blue", RESOLVED: "green", DISMISSED: undefined } as const;

  return (
    <div className="ad-page">
      <PageHeader
        title="Complaints & Reports"
        description={`Confidential anonymous submissions. ${summary.urgentHigh.toLocaleString()} marked high or urgent priority.`}
        actions={
          <>
            <button type="button" className="ad-btn" onClick={exportCsv}>{selectedIds.length ? "Export selected (CSV)" : "Export CSV"}</button>
            <button type="button" className="ad-btn" onClick={() => openReport("filtered")}>Print all matching</button>
          </>
        }
      />

      {/* Plain links: a full page load keeps the filters and selection in step with the tab. */}
      <nav className="ad-tabs" aria-label="Complaints by status">
        {tabs.map(([value, label, count]) => (
          <a
            key={label}
            href={value ? `/admin/complaints?status=${value}` : "/admin/complaints"}
            aria-current={(filters.status || "") === value ? "page" : undefined}
          >
            {label} <Badge tone={value === "NEW" && count > 0 ? "red" : undefined}>{count.toLocaleString()}</Badge>
          </a>
        ))}
      </nav>

      <form key={baseQuery} method="get" className="ad-card ad-filter">
        {filters.status ? <input type="hidden" name="status" value={filters.status} /> : null}
        <div className="ad-toolbar">
          <label className="ad-field is-grow">
            Search
            <input name="q" defaultValue={filters.q || ""} placeholder="Reference, subject, description, department or people" />
          </label>
          <label className="ad-field">
            Category
            <select name="category" defaultValue={filters.category || ""}>
              <option value="">All categories</option>
              {COMPLAINT_CATEGORIES.map((category) => (
                <option key={category} value={category}>{CATEGORY_LABELS[category]}</option>
              ))}
            </select>
          </label>
          <label className="ad-field">
            Priority
            <select name="priority" defaultValue={filters.priority || ""}>
              <option value="">All priorities</option>
              {COMPLAINT_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>{PRIORITY_LABELS[priority]}</option>
              ))}
            </select>
          </label>
          <button type="submit">Search</button>
          {activeFilters.length ? <Link href="/admin/complaints" className="ad-btn">Clear</Link> : null}
        </div>
        <details className="ad-more" open={advancedOpen}>
          <summary>More filters and sorting</summary>
          <div className="ad-fields is-three">
            <label className="ad-field">Department / Location<input name="department" defaultValue={filters.department || ""} /></label>
            <label className="ad-field">Submitted from<input name="submittedFrom" type="date" defaultValue={filters.submittedFrom || ""} /></label>
            <label className="ad-field">Submitted to<input name="submittedTo" type="date" defaultValue={filters.submittedTo || ""} /></label>
            <label className="ad-field">Incident from<input name="incidentFrom" type="date" defaultValue={filters.incidentFrom || ""} /></label>
            <label className="ad-field">Incident to<input name="incidentTo" type="date" defaultValue={filters.incidentTo || ""} /></label>
            <label className="ad-field">
              Attachments
              <select name="attachments" defaultValue={filters.attachments || ""}>
                <option value="">Any attachment status</option>
                <option value="with">With attachments</option>
                <option value="without">Without attachments</option>
              </select>
            </label>
            <label className="ad-field">
              Sort
              <select name="sort" defaultValue={filters.sort || "newest"}>
                <option value="newest">Newest submissions</option>
                <option value="oldest">Oldest submissions</option>
                <option value="incidentNewest">Newest incident dates</option>
                <option value="incidentOldest">Oldest incident dates</option>
                <option value="updated">Recently updated</option>
                <option value="categoryAsc">Category A–Z</option>
                <option value="categoryDesc">Category Z–A</option>
                <option value="status">Status</option>
                <option value="priority">Priority: Urgent first</option>
              </select>
            </label>
            <label className="ad-check">
              <input name="includeArchived" type="checkbox" value="true" defaultChecked={filters.includeArchived === "true"} />
              Include archived
            </label>
          </div>
        </details>
      </form>

      {message ? <Alert>{message}</Alert> : null}

      <section className="ad-card">
        {selectedIds.length ? (
          <div className="ad-bulk">
            <strong>{selectedIds.length} selected</strong>
            <div className="ad-actions">
            <select value={bulkAction} onChange={(event) => {
              const action = event.target.value;
              setBulkAction(action);
              setBulkValue(action === "status" ? "UNDER_REVIEW" : action === "priority" ? "HIGH" : "true");
            }}>
              <option value="status">Change status</option>
              <option value="priority">Change priority</option>
              <option value="archive">Archive / restore</option>
            </select>
            {bulkAction === "status" ? (
              <select value={bulkValue} onChange={(event) => setBulkValue(event.target.value)}>
                {COMPLAINT_STATUSES.map((status) => (
                  <option key={status} value={status}>{STATUS_LABELS[status]}</option>
                ))}
              </select>
            ) : bulkAction === "priority" ? (
              <select value={bulkValue} onChange={(event) => setBulkValue(event.target.value)}>
                {COMPLAINT_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>{PRIORITY_LABELS[priority]}</option>
                ))}
              </select>
            ) : (
              <select value={bulkValue} onChange={(event) => setBulkValue(event.target.value)}>
                <option value="true">Archive</option>
                <option value="false">Restore</option>
              </select>
            )}
            <button type="button" className="ad-btn is-primary" disabled={busy} onClick={runBulkAction}>Apply</button>
              <button type="button" className="ad-btn" onClick={() => openReport("selected")}>Print selected</button>
              <button type="button" className="ad-btn" onClick={() => setSelected(new Set())}>Deselect</button>
            </div>
          </div>
        ) : null}

        {complaints.length ? (
          <div className="ad-table-wrap ad-stack">
            <table>
              <thead>
                <tr>
                  <th>
                    <input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Select all visible complaints" />
                  </th>
                  <th>Complaint</th>
                  <th>Category / Location</th>
                  <th>Submitted</th>
                  <th>Priority</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((complaint) => (
                  <tr key={complaint.id}>
                    <td>
                      <input type="checkbox" checked={selected.has(complaint.id)} onChange={() => toggle(complaint.id)} aria-label={`Select ${complaint.referenceId}`} />
                    </td>
                    <td>
                      <Link href={`/admin/complaints/${complaint.id}`} className="ad-table-link">{complaint.subject}</Link>
                      <span className="ad-sub">
                        {complaint.referenceId}
                        {complaint._count.attachments ? ` · ${complaint._count.attachments} attachment(s)` : ""}
                        {complaint.isArchived ? " · Archived" : ""}
                      </span>
                    </td>
                    <td>
                      {CATEGORY_LABELS[complaint.category]}
                      <span className="ad-sub">{complaint.locationDepartment || "Location not provided"}</span>
                    </td>
                    <td data-label="Submitted">
                      {formatDate(complaint.createdAt)}
                      {complaint.incidentAt ? <span className="ad-sub">Incident: {formatDate(complaint.incidentAt)}</span> : null}
                    </td>
                    <td data-label="Priority"><Badge tone={priorityTone[complaint.priority]}>{PRIORITY_LABELS[complaint.priority]}</Badge></td>
                    <td data-label="Status"><Badge tone={statusTone[complaint.status]}>{STATUS_LABELS[complaint.status]}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState>{activeFilters.length ? "No complaints match these filters." : "No complaints have been submitted yet."}</EmptyState>
        )}

        <div className="ad-pagination">
          <span>
            Showing {pagination.total ? (pagination.page - 1) * pagination.pageSize + 1 : 0}–
            {Math.min(pagination.page * pagination.pageSize, pagination.total)} of {pagination.total}
          </span>
          <div className="ad-actions">
            {pagination.page > 1 ? <Link href={pageHref(pagination.page - 1)} className="ad-btn">Previous</Link> : null}
            <span>Page {pagination.page} of {pagination.totalPages}</span>
            {pagination.page < pagination.totalPages ? <Link href={pageHref(pagination.page + 1)} className="ad-btn">Next</Link> : null}
          </div>
        </div>
      </section>
    </div>
  );
}
