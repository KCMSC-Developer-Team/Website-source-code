import { adminPageMetadata } from "@/lib/seo";
import { CareerForm } from "../CareerForm";
import { createCareerAction } from "../actions";
import { PageHeader } from "@/components/admin/ui";

export const metadata = adminPageMetadata("New Vacancy | KCMSC Admin", "Create a career vacancy.");

export default function NewCareerPage() {
  return (
    <div className="ad-page is-narrow">
      <PageHeader title="New vacancy" back={{ href: "/admin/careers", label: "All vacancies" }} />
      <CareerForm action={createCareerAction} />
    </div>
  );
}
