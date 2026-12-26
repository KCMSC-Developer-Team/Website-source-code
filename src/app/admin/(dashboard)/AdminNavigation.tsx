"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FiBell,
  FiBookOpen,
  FiBriefcase,
  FiCalendar,
  FiChevronRight,
  FiEdit3,
  FiUserPlus,
  FiExternalLink,
  FiGrid,
  FiFolder,
  FiDownload,
  FiHelpCircle,
  FiImage,
  FiMaximize2,
  FiMenu,
  FiMessageSquare,
  FiShield,
  FiSettings,
  FiUsers,
  FiUserCheck,
  FiX,
} from "react-icons/fi";
import { SignOutButton } from "./SignOutButton";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: FiGrid },
      { href: "/admin/complaints", label: "Complaints & Reports", icon: FiShield },
    ],
  },
  {
    label: "Website",
    items: [
      { href: "/admin/notices", label: "Notices & news", icon: FiBell },
      { href: "/admin/downloads", label: "Downloads", icon: FiDownload },
      { href: "/admin/events", label: "Events", icon: FiCalendar },
      { href: "/admin/galleries", label: "Galleries", icon: FiImage },
      { href: "/admin/media", label: "Media gallery", icon: FiFolder },
      { href: "/admin/site-popup", label: "Site pop-up", icon: FiMaximize2 },
      { href: "/admin/help", label: "Help center", icon: FiHelpCircle },
      { href: "/admin/alumni", label: "Alumni messages", icon: FiMessageSquare },
    ],
  },
  {
    label: "Blog",
    items: [
      { href: "/admin/blog/articles", label: "Articles", icon: FiBookOpen },
      { href: "/admin/blog/applications", label: "Writer applications", icon: FiUserPlus },
      { href: "/admin/blog/profiles", label: "Writer accounts", icon: FiEdit3 },
    ],
  },
  {
    label: "Staff & hiring",
    items: [
      { href: "/admin/teachers", label: "Teachers & faculty", icon: FiUserCheck },
      { href: "/admin/careers", label: "Careers", icon: FiBriefcase },
      { href: "/admin/administrators", label: "Administrators", icon: FiUsers },
    ],
  },
];

const ACCOUNT_ITEM = { href: "/admin/settings", label: "My account", icon: FiSettings };

function isActive(pathname: string, href: string) {
  return href === "/admin"
    ? pathname === "/admin"
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminNavigation({
  email,
  initialNewComplaintCount,
}: {
  email: string;
  initialNewComplaintCount: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [newComplaintCount, setNewComplaintCount] = useState(initialNewComplaintCount);
  const activeItem =
    [...NAV_GROUPS.flatMap((group) => group.items), ACCOUNT_ITEM].find((item) =>
      isActive(pathname, item.href),
    ) ?? NAV_GROUPS[0]!.items[0]!;

  useEffect(() => {
    let active = true;
    const refreshCount = async () => {
      try {
        const response = await fetch("/api/admin/complaints/count", {
          cache: "no-store",
        });
        if (!response.ok) return;
        const result = (await response.json()) as { count?: number };
        if (active && typeof result.count === "number") setNewComplaintCount(result.count);
      } catch {
        // Keep the last successful count when a polling request fails.
      }
    };
    refreshCount();
    const interval = window.setInterval(refreshCount, 15_000);
    const handleFocus = () => refreshCount();
    window.addEventListener("focus", handleFocus);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  const sidebar = (
    <div className="admin-sidebar-inner">
      <div className="admin-brand">
        <Link
          href="/admin"
          className="admin-brand-link"
          onClick={() => setOpen(false)}
        >
          <span className="admin-brand-mark">
            <img src="/kcmsc/kcmsc-logo.webp" alt="" decoding="async" />
          </span>
          <span className="admin-brand-copy">
            <strong>K C Model School</strong>
            <small>Administration</small>
          </span>
        </Link>
      </div>

      <nav className="admin-nav" aria-label="Administration sections">
        {NAV_GROUPS.map((group) => (
          <section className="admin-nav-group" key={group.label}>
            <h2>{group.label}</h2>
            <div className="admin-nav-items">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`admin-nav-link${active ? " is-active" : ""}`}
                  >
                    <Icon aria-hidden="true" />
                    <span>{item.label}</span>
                    {item.href === "/admin/complaints" && newComplaintCount > 0 ? (
                      <span className="admin-nav-badge" aria-label={`${newComplaintCount} new complaints`}>
                        {newComplaintCount}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </nav>

      <div className="admin-sidebar-footer">
        <strong title={email}>{email}</strong>
        <div className="admin-sidebar-actions">
          <Link
            href={ACCOUNT_ITEM.href}
            onClick={() => setOpen(false)}
            className={isActive(pathname, ACCOUNT_ITEM.href) ? "is-active" : undefined}
          >
            <FiSettings aria-hidden="true" />
            {ACCOUNT_ITEM.label}
          </Link>
          <SignOutButton />
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="admin-sidebar admin-sidebar-desktop">{sidebar}</aside>

      <div className="admin-mobile-bar">
        <Link href="/admin" className="admin-mobile-brand">
          <span className="admin-brand-mark">
            <img src="/kcmsc/kcmsc-logo.webp" alt="" decoding="async" />
          </span>
          <span>KCMSC <small>Admin</small></span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open admin navigation"
          className="admin-menu-button"
        >
          <FiMenu aria-hidden="true" />
        </button>
      </div>

      <header className="admin-topbar">
        <div className="admin-breadcrumb">
          <Link href="/admin">Administration</Link>
          <FiChevronRight aria-hidden="true" />
          <span>{activeItem.label}</span>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="admin-view-site"
        >
          <FiExternalLink aria-hidden="true" />
          View website
        </a>
      </header>

      {open ? (
        <div className="admin-drawer">
          <button
            type="button"
            aria-label="Close admin navigation"
            onClick={() => setOpen(false)}
            className="admin-drawer-backdrop"
          />
          <aside className="admin-sidebar admin-sidebar-mobile">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close admin navigation"
              className="admin-drawer-close"
            >
              <FiX aria-hidden="true" />
            </button>
            {sidebar}
          </aside>
        </div>
      ) : null}
    </>
  );
}
