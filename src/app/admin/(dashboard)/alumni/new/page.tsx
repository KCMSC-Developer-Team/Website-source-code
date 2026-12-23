import { adminPageMetadata } from "@/lib/seo";
import { AlumniForm } from "../AlumniForm";
import { createAlumniAction } from "../actions";
import { PageHeader } from "@/components/admin/ui";

export const metadata = adminPageMetadata("New Alumni Message | KCMSC Admin", "Create an alumni message.");

export default function NewAlumniPage() {
  return (
    <div className="ad-page is-narrow">
      <PageHeader title="New alumni message" back={{ href: "/admin/alumni", label: "All alumni messages" }} />
      <AlumniForm action={createAlumniAction} />
    </div>
  );
}
