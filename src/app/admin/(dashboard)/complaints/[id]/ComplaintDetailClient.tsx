"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, Card, EmptyState, PageHeader } from "@/components/admin/ui";
import {
  CATEGORY_LABELS,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/lib/complaint-config";

type Complaint = {
  id: string;
  referenceId: string;
  category: keyof typeof CATEGORY_LABELS;
  subject: string;
  description: string;
  locationDepartment: string | null;
  incidentAt: string | null;
  involvedPeople: string | null;
  additionalInfo: string | null;
  status: keyof typeof STATUS_LABELS;
  priority: keyof typeof PRIORITY_LABELS;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  attachments: Array<{
    id: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    createdAt: string;
  }>;
  notes: Array<{
    id: string;
    body: string;
    createdAt: string;
    author: { id: string; name: string; email: string };
  }>;
  activities: Array<{
    id: string;
    type: string;
    details: unknown;
    createdAt: string;
    actor: { id: string; name: string; email: string };
  }>;
};

const formatDate = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(value))
    : "Not provided";

function activityDescription(type: string, details: unknown) {
  const value = details as Record<string, string | boolean> | null;
  if (type === "STATUS_CHANGED") return `Status changed from ${value?.from} to ${value?.to}.`;
  if (type === "PRIORITY_CHANGED") return `Priority changed from ${value?.from} to ${value?.to}.`;
  if (type === "NOTE_ADDED") return "An administrative note was added.";
  if (type === "ARCHIVED") return "Complaint archived.";
  if (type === "RESTORED") return "Complaint restored.";
  if (type === "RESOLUTION_UPDATED") return "Resolution information was updated.";
  return "Complaint updated.";
}

export function ComplaintDetailClient({ complaint }: { complaint: Complaint }) {
  const router = useRouter();
  const [status, setStatus] = useState(complaint.status);
  const [priority, setPriority] = useState(complaint.priority);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function saveChanges() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/complaints/${complaint.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          priority,
          isArchived: complaint.isArchived,
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Unable to save changes.");
      setMessage("Changes saved.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save changes.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleArchive() {
    if (!window.confirm(complaint.isArchived ? "Restore this complaint?" : "Archive this complaint?")) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/complaints/${complaint.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isArchived: !complaint.isArchived }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Unable to archive the complaint.");
      setMessage(complaint.isArchived ? "Complaint restored." : "Complaint archived.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to update the complaint.");
    } finally {
      setBusy(false);
    }
  }

  async function addNote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/complaints/${complaint.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: note }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Unable to add the note.");
      setNote("");
      setMessage("Administrative note added.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to add the note.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ad-page">
      <PageHeader
        title={complaint.subject}
        description={`${complaint.referenceId} · Submitted ${formatDate(complaint.createdAt)}`}
        back={{ href: "/admin/complaints", label: "Back to complaints" }}
        actions={
          <a className="ad-btn" href={`/admin/complaints/print?ids=${complaint.id}&includeNotes=true`} target="_blank" rel="noreferrer">
            Print report
          </a>
        }
      />

      {complaint.isArchived ? <Alert>This complaint is archived. It remains available for review and audit.</Alert> : null}

      <div className="ad-detail">
        <div>
          <Card title="Submitted complaint">
            <dl className="ad-dl">
              <div><dt>Category</dt><dd>{CATEGORY_LABELS[complaint.category]}</dd></div>
              <div><dt>Location / Department</dt><dd>{complaint.locationDepartment || "Not provided"}</dd></div>
              <div className="is-wide"><dt>Detailed description</dt><dd>{complaint.description}</dd></div>
              <div><dt>Incident date</dt><dd>{formatDate(complaint.incidentAt)}</dd></div>
              <div><dt>Relevant people / positions</dt><dd>{complaint.involvedPeople || "Not provided"}</dd></div>
              <div className="is-wide"><dt>Additional information</dt><dd>{complaint.additionalInfo || "Not provided"}</dd></div>
            </dl>
          </Card>

          <Card title={`Supporting documents (${complaint.attachments.length})`} description="Private files, available only to administrators." flush>
            {complaint.attachments.length ? (
              <ul className="ad-list">
                {complaint.attachments.map((attachment) => (
                  <li key={attachment.id} className="ad-row">
                    <div className="ad-row-main">
                      <p className="ad-row-title">
                        <a href={`/api/admin/complaints/${complaint.id}/attachments/${attachment.id}`} target="_blank" rel="noreferrer">
                          {attachment.originalName}
                        </a>
                      </p>
                      <p className="ad-row-meta">{attachment.mimeType} · {(attachment.sizeBytes / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState>No supporting documents were submitted.</EmptyState>
            )}
          </Card>

          <Card title={`Internal notes (${complaint.notes.length})`} description="Never visible to the public." flush>
            <div className="ad-card-body">
              <form onSubmit={addNote} className="ad-form">
                <label className="ad-field">
                  Add a note
                  <textarea value={note} onChange={(event) => setNote(event.target.value)} minLength={2} maxLength={5000} rows={3} required />
                </label>
                <div><button type="submit" disabled={busy}>Add note</button></div>
              </form>
            </div>
            {complaint.notes.length ? (
              <ul className="ad-list">
                {complaint.notes.map((item) => (
                  <li key={item.id} className="ad-row">
                    <div className="ad-row-main">
                      <p className="whitespace-pre-wrap">{item.body}</p>
                      <p className="ad-row-meta">{item.author.name} · {formatDate(item.createdAt)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </Card>

          <Card title={`Activity history (${complaint.activities.length})`} flush>
            {complaint.activities.length ? (
              <ol className="ad-list">
                {complaint.activities.map((activity) => (
                  <li key={activity.id} className="ad-row">
                    <div className="ad-row-main">
                      <p>{activityDescription(activity.type, activity.details)}</p>
                      <p className="ad-row-meta">{activity.actor.name} · {formatDate(activity.createdAt)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <EmptyState>No administrative activity has been recorded.</EmptyState>
            )}
          </Card>
        </div>

        <aside>
          <Card title="Case management">
            <div className="ad-form">
              <label className="ad-field">
                Status
                <select value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
                  {COMPLAINT_STATUSES.map((item) => (
                    <option key={item} value={item}>{STATUS_LABELS[item]}</option>
                  ))}
                </select>
              </label>
              <label className="ad-field">
                Priority
                <select value={priority} onChange={(event) => setPriority(event.target.value as typeof priority)}>
                  {COMPLAINT_PRIORITIES.map((item) => (
                    <option key={item} value={item}>{PRIORITY_LABELS[item]}</option>
                  ))}
                </select>
              </label>
              <button type="button" className="ad-btn is-primary" onClick={saveChanges} disabled={busy}>Save changes</button>
              <button type="button" className="ad-btn" onClick={toggleArchive} disabled={busy}>
                {complaint.isArchived ? "Restore complaint" : "Archive complaint"}
              </button>
              {message ? <Alert>{message}</Alert> : null}
              <p className="ad-hint">Last updated {formatDate(complaint.updatedAt)}</p>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
