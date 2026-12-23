import { adminPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { CareerForm } from "../../CareerForm";
import { updateCareerAction } from "../../actions";
import { PageHeader } from "@/components/admin/ui";

export const metadata = adminPageMetadata("Edit Vacancy | KCMSC Admin", "Edit a career vacancy.");

export default async function EditCareerPage({ params }: { params: Promise<{ id: string }> }) {
  const career = await prisma.career.findUnique({ where: { id: (await params).id } });
  if (!career) notFound();

  const boundAction = updateCareerAction.bind(null, career.id);
  return (
    <div className="ad-page is-narrow">
      <PageHeader title="Edit vacancy" back={{ href: "/admin/careers", label: "All vacancies" }} />
      <CareerForm action={boundAction} defaults={career} />
    </div>
  );
}
