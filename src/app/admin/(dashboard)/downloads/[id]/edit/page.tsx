import { adminPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { DownloadForm } from "../../DownloadForm";
import { updateDownloadAction } from "../../actions";

export const metadata = adminPageMetadata("Edit Download | KCMSC Admin", "Edit a downloadable school resource.");

export default async function EditDownloadPage({ params }: { params: Promise<{ id: string }> }) {
  const download = await prisma.download.findUnique({ where: { id: (await params).id } });
  if (!download) notFound();

  const boundAction = updateDownloadAction.bind(null, download.id);
  return (
    <div>
      <h1 className="font-heading text-2xl text-ink">Edit download</h1>
      <div className="mt-6">
        <DownloadForm action={boundAction} defaults={download} />
      </div>
    </div>
  );
}
