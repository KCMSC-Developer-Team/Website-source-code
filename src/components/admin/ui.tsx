import Link from "next/link";
import type { ReactNode } from "react";

/** Shared building blocks so every admin page is laid out the same way. */
export function PageHeader({
  title,
  description,
  back,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  back?: { href: string; label: string };
  actions?: ReactNode;
}) {
  return (
    <header className="ad-header">
      <div>
        {back ? <Link href={back.href} className="ad-back">← {back.label}</Link> : null}
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div className="ad-actions">{actions}</div> : null}
    </header>
  );
}

export function Card({
  title,
  description,
  actions,
  flush = false,
  children,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** Drop the inner padding, for lists and tables that run edge to edge. */
  flush?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="ad-card">
      {title || actions ? (
        <div className="ad-card-head">
          <div>
            {title ? <h2>{title}</h2> : null}
            {description ? <p>{description}</p> : null}
          </div>
          {actions}
        </div>
      ) : null}
      {flush ? children : <div className="ad-card-body">{children}</div>}
    </section>
  );
}

export function Badge({ tone, children }: { tone?: "green" | "amber" | "red" | "blue"; children: ReactNode }) {
  return <span className={tone ? `ad-badge is-${tone}` : "ad-badge"}>{children}</span>;
}

export function PublishBadge({ published }: { published: boolean }) {
  return <Badge tone={published ? "green" : undefined}>{published ? "Published" : "Draft"}</Badge>;
}

export function Alert({ error = false, children }: { error?: boolean; children: ReactNode }) {
  return (
    <p role={error ? "alert" : "status"} className={error ? "ad-alert is-error" : "ad-alert"}>
      {children}
    </p>
  );
}

export function EmptyState({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="ad-empty">
      <span>{children}</span>
      {action}
    </div>
  );
}
