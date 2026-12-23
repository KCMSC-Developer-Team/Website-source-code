import { adminPageMetadata } from "@/lib/seo";
import { GalleryForm } from "../GalleryForm";
import { createGalleryAction } from "../actions";
import { PageHeader } from "@/components/admin/ui";

export const metadata = adminPageMetadata("New Gallery | KCMSC Admin", "Create a gallery.");

export default function NewGalleryPage() {
  return (
    <div className="ad-page is-narrow">
      <PageHeader title="New gallery" back={{ href: "/admin/galleries", label: "All galleries" }} description="Add photos, banners and YouTube videos, then publish." />
      <GalleryForm action={createGalleryAction} />
    </div>
  );
}
