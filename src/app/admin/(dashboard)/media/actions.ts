"use server";

import { revalidatePath } from "next/cache";
import { logAudit } from "@/lib/audit";
import { removeMedia, restoreMedia } from "@/lib/media";
import { requireAdmin } from "@/lib/session";

export async function deleteMediaAction(formData: FormData) {
  const actor = await requireAdmin();
  const key = String(formData.get("key") ?? "");
  await removeMedia(key);
  await logAudit({
    userId: actor.id,
    actorLabel: actor.email,
    action: "DELETE_MEDIA",
    targetType: "Media",
    targetId: key,
  });
  revalidatePath("/", "layout");
}

export async function restoreMediaAction(formData: FormData) {
  const actor = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  await restoreMedia(id);
  await logAudit({
    userId: actor.id,
    actorLabel: actor.email,
    action: "RESTORE_MEDIA",
    targetType: "Media",
    targetId: id,
  });
  revalidatePath("/", "layout");
}
