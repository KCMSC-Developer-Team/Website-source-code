import Link from "next/link";
import type { ReactNode } from "react";
import "./auth.css";

/**
 * One sign-in layout for every portal (administrator, faculty, writer),
 * styled to match the admin dashboard. Purely presentational: the form passed
 * in as children keeps its own fields, handlers and destinations.
 */

type Portal = "admin" | "teacher" | "blogger";

const PORTALS: { id: Portal; label: string; href: string }[] = [
  { id: "admin", label: "Administrator", href: "/admin/login" },
  { id: "teacher", label: "Faculty", href: "/teacher/login" },
  { id: "blogger", label: "Writer", href: "/blogger/login" },
];

export function AuthShell({
  portal,
  title,
  subtitle,
  children,
  footer,
}: {
  portal?: Portal;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="kc-auth">
      <div className="kc-auth-box">
        <div className="kc-auth-card">
          <header className="kc-auth-head">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/kcmsc/kcmsc-logo.webp" alt="" decoding="async" />
            <span>
              <strong>K C Model School</strong>
              <small>&amp; College</small>
            </span>
          </header>

          {portal ? (
            <nav className="kc-auth-tabs" aria-label="Choose portal">
              {PORTALS.map((item) => (
                <Link key={item.id} href={item.href} aria-current={item.id === portal ? "page" : undefined}>
                  {item.label}
                </Link>
              ))}
            </nav>
          ) : null}

          <div className="kc-auth-body">
            <h1>{title}</h1>
            {subtitle ? <p className="kc-auth-subtitle">{subtitle}</p> : null}
            {children}
          </div>
        </div>

        <div className="kc-auth-foot">
          {footer}
          <Link href="/">← Back to website</Link>
        </div>
      </div>
    </main>
  );
}

export default AuthShell;
