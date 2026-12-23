import { adminPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { Card, PageHeader } from "@/components/admin/ui";
import { FiBell, FiBriefcase, FiCalendar, FiImage } from "react-icons/fi";

export const metadata = adminPageMetadata("Admin Dashboard | KCMSC Admin", "Overview of KCMSC website administration.");

export default async function DashboardOverviewPage() {
  const user = await requireAdmin();
  const [
    teachers, notices, alumni, careers, careerApplications, helpArticles,
    pendingBlogApplications, administrators,
    bloggerProfiles, blogArticles, events, galleries, newComplaints, downloads,
  ] = await Promise.all([
    prisma.teacherProfile.count(),
    prisma.notice.count(),
    prisma.alumniMessage.count(),
    prisma.career.count(),
    prisma.careerApplication.count(),
    prisma.helpArticle.count(),
    prisma.blogApplication.count({ where: { status: "PENDING" } }),
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.bloggerProfile.count(),
    prisma.blogArticle.count(),
    prisma.event.count(),
    prisma.gallery.count(),
    prisma.complaint.count({ where: { status: "NEW", isArchived: false } }),
    prisma.download.count(),
  ]);

  const name = user.name?.trim() || user.email?.split("@")[0] || "Administrator";

  const attention = [
    { label: "New complaints", hint: "Anonymous reports awaiting review", value: newComplaints, href: "/admin/complaints?status=NEW" },
    { label: "Writer applications", hint: "Blog writer requests to approve or reject", value: pendingBlogApplications, href: "/admin/blog/applications" },
    { label: "Career applications", hint: "No review screen in this panel yet", value: careerApplications },
  ];

  const shortcuts = [
    { label: "New notice", href: "/admin/notices/new", icon: FiBell },
    { label: "New event", href: "/admin/events/new", icon: FiCalendar },
    { label: "New gallery", href: "/admin/galleries/new", icon: FiImage },
    { label: "New vacancy", href: "/admin/careers/new", icon: FiBriefcase },
  ];

  const content: { label: string; value: number; href?: string }[] = [
    { label: "Notices & news", value: notices, href: "/admin/notices" },
    { label: "Downloads", value: downloads, href: "/admin/downloads" },
    { label: "Events", value: events, href: "/admin/events" },
    { label: "Galleries", value: galleries, href: "/admin/galleries" },
    { label: "Help articles", value: helpArticles, href: "/admin/help" },
    { label: "Alumni messages", value: alumni, href: "/admin/alumni" },
    { label: "Blog articles", value: blogArticles, href: "/admin/blog/articles" },
    { label: "Writer accounts", value: bloggerProfiles, href: "/admin/blog/profiles" },
    { label: "Teachers & faculty", value: teachers, href: "/admin/teachers" },
    { label: "Vacancies", value: careers, href: "/admin/careers" },
    { label: "Administrators", value: administrators, href: "/admin/administrators" },
  ];

  return (
    <div className="ad-page">
      <PageHeader title="Dashboard" description={`Welcome back, ${name}.`} />

      <section className="ad-tiles" aria-label="Needs your attention">
        {attention.map((item) => {
          const body = (
            <>
              <strong>{item.value.toLocaleString()}</strong>
              <span>{item.label}</span>
              <small>{item.hint}</small>
            </>
          );
          return item.href ? (
            <Link key={item.label} href={item.href} className={`ad-tile${item.value > 0 ? " is-alert" : ""}`}>{body}</Link>
          ) : (
            <div key={item.label} className="ad-tile">{body}</div>
          );
        })}
      </section>

      <Card title="Create">
        <div className="ad-links">
          {shortcuts.map(({ label, href, icon: Icon }) => (
            <Link href={href} key={href}>
              <span><Icon aria-hidden="true" />{label}</span>
            </Link>
          ))}
        </div>
      </Card>

      <Card title="Everything on the website">
        <div className="ad-links">
          {content.map((item) =>
            item.href ? (
              <Link href={item.href} key={item.label}>
                {item.label}
                <span>{item.value.toLocaleString()}</span>
              </Link>
            ) : (
              <div key={item.label}>
                {item.label}
                <span>{item.value.toLocaleString()}</span>
              </div>
            ),
          )}
        </div>
      </Card>
    </div>
  );
}
