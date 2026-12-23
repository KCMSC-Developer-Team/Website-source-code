import { adminPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { GalleryForm } from "../../GalleryForm";
import { updateGalleryAction } from "../../actions";
import { PageHeader } from "@/components/admin/ui";

export const metadata = adminPageMetadata("Edit Gallery | KCMSC Admin", "Edit a gallery.");

export default async function EditGalleryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const gallery = await prisma.gallery.findUnique({
    where: { id },
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });
  if (!gallery) notFound();

  const action = updateGalleryAction.bind(null, gallery.id);
  return (
    <div className="ad-page is-narrow">
      <PageHeader title="Edit gallery" back={{ href: "/admin/galleries", label: "All galleries" }} />
      <GalleryForm action={action} defaults={gallery} />
    </div>
  );
}
