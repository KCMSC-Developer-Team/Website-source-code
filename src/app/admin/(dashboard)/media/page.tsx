import Link from "next/link";
import { FiFile } from "react-icons/fi";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";
import { Badge, Card, EmptyState, PageHeader } from "@/components/admin/ui";
import { listMedia, MEDIA_FOLDERS, mediaPreviewUrl, type MediaItem } from "@/lib/media";
import { adminPageMetadata } from "@/lib/seo";
import { deleteMediaAction } from "./actions";

export const metadata = adminPageMetadata("Media gallery | KCMSC Admin", "See and remove uploaded media.");
export const dynamic = "force-dynamic";

const PAGE_SIZE = 48;

function formatSize(bytes: number) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const formatDate = (date: Date) =>
  date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });

function confirmMessage(item: MediaItem) {
  if (!item.uses.length) return `Delete "${item.name}" permanently?`;
  const note = item.folder === "downloads" ? "The download entry will be deleted too." : "It will be removed from these places.";
  const emails = item.folder === "notifications" ? " Emails already sent with it will show a missing image." : "";
  return `This file is in use:\n\n${item.uses.map((use) => `• ${use.label}`).join("\n")}\n\n${note}${emails} Delete permanently?`;
}

export default async function MediaPage({ searchParams }: { searchParams: { show?: string; page?: string } }) {
  const all = await listMedia();
  const show = searchParams.show ?? "all";
  const unused = all.filter((item) => !item.uses.length);
  const folders = [...new Set(all.map((item) => item.folder))].sort();
  const filtered = show === "all" ? all : show === "unused" ? unused : all.filter((item) => item.folder === show);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(searchParams.page)) || 1));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const href = (value: string, number = 1) => `/admin/media?show=${value}${number > 1 ? `&page=${number}` : ""}`;

  const tabs = [
    { value: "all", label: "All", count: all.length },
    { value: "unused", label: "Not used", count: unused.length },
    ...folders.map((folder) => ({ value: folder, label: MEDIA_FOLDERS[folder] ?? folder, count: all.filter((item) => item.folder === folder).length })),
  ];

  return (
    <div className="ad-page">
      <PageHeader
        title="Media gallery"
        description={`Everything uploaded to the website: ${all.length} files, ${formatSize(all.reduce((sum, item) => sum + item.sizeBytes, 0)) || "0 KB"}. Deleting is permanent.`}
      />

      <nav className="ad-tabs" aria-label="Filter media">
        {tabs.map((tab) => (
          <Link key={tab.value} href={href(tab.value)} aria-current={show === tab.value ? "page" : undefined}>
            {tab.label} <Badge>{tab.count}</Badge>
          </Link>
        ))}
      </nav>

      <Card flush>
        {visible.length === 0 ? (
          <EmptyState>{show === "unused" ? "Nothing unused. Every file is in use." : "No uploaded files yet."}</EmptyState>
        ) : (
          <ul className="ad-media">
            {visible.map((item) => {
              const open = item.key.startsWith("blob:") ? item.key.slice(5) : mediaPreviewUrl(item.key);
              const thumb = item.key.startsWith("blob:") ? open : mediaPreviewUrl(item.key, 384);
              return (
                <li key={item.key}>
                  <a href={open} target="_blank" rel="noreferrer" className="ad-media-thumb" aria-label={`Open ${item.name}`}>
                    {item.isImage ? <img src={thumb} alt="" loading="lazy" decoding="async" /> : <FiFile aria-hidden="true" />}
                  </a>
                  <div className="ad-media-body">
                    <p className="ad-media-name" title={item.name}>{item.name}</p>
                    <p className="ad-row-meta">{[formatSize(item.sizeBytes), formatDate(item.addedAt)].filter(Boolean).join(" · ")}</p>
                    <div className="ad-media-uses">
                      {item.uses.length === 0 ? (
                        <Badge tone="amber">Not used</Badge>
                      ) : (
                        <>
                          {item.uses.slice(0, 2).map((use) =>
                            use.href ? <Link key={use.label} href={use.href} title={use.label}>{use.label}</Link> : <span key={use.label} title={use.label}>{use.label}</span>,
                          )}
                          {item.uses.length > 2 ? <span>+{item.uses.length - 2} more</span> : null}
                        </>
                      )}
                    </div>
                    <ConfirmDeleteForm action={deleteMediaAction} id={item.key} fieldName="key" message={confirmMessage(item)} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {pages > 1 ? (
          <div className="ad-pagination">
            <span>Page {page} of {pages}</span>
            <div className="ad-actions">
              {page > 1 ? <Link href={href(show, page - 1)} className="ad-btn">Previous</Link> : null}
              {page < pages ? <Link href={href(show, page + 1)} className="ad-btn">Next</Link> : null}
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
