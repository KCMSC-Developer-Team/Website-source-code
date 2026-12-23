import { adminPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { AlumniForm } from "../../AlumniForm";
import { updateAlumniAction } from "../../actions";
import { PageHeader } from "@/components/admin/ui";

export const metadata = adminPageMetadata("Edit Alumni Message | KCMSC Admin", "Edit an alumni message.");

export default async function EditAlumniPage({ params }: { params: Promise<{ id: string }> }) {
  const alumni = await prisma.alumniMessage.findUnique({ where: { id: (await params).id } });
  if (!alumni) notFound();

  const action = updateAlumniAction.bind(null, alumni.id);
  return (
    <div className="ad-page is-narrow">
      <PageHeader title="Edit alumni message" back={{ href: "/admin/alumni", label: "All alumni messages" }} />
      <AlumniForm action={action} defaults={alumni} />
    </div>
  );
}
