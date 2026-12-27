"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import path from "node:path";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { logAudit } from "@/lib/audit";
import { downloadRef } from "@/lib/media";
import { trashUpload, type MediaRef } from "@/lib/trash";

const downloadSchema = z.object({
  titleEn: z.string().trim().min(1).max(180),
  titleBn: z.string().trim().min(1).max(180),
  descriptionEn: z.string().max(2000).nullable(),
  descriptionBn: z.string().max(2000).nullable(),
  categoryEn: z.string().max(80).nullable(),
  categoryBn: z.string().max(80).nullable(),
  storedName: z.string().regex(/^[a-f0-9-]+\.(pdf|doc|docx|xls|xlsx|ppt|pptx|csv|txt|zip)$/i),
  originalName: z.string().min(1).max(180).refine((name) => Array.from(name).every((character) => { const code = character.charCodeAt(0); return code >= 32 && code !== 47 && code !== 92; }), "Invalid file name"),
  mimeType: z.enum(["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation", "text/csv", "text/plain", "application/zip"]),
  sizeBytes: z.number().int().positive().max(25 * 1024 * 1024),
  isPublished: z.boolean(),
}).superRefine((data, ctx) => {
  const extension = data.storedName.slice(data.storedName.lastIndexOf(".")).toLowerCase();
  const expectedTypes: Record<string, string> = {
    ".pdf": "application/pdf",
    ".doc": "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".xls": "application/vnd.ms-excel",
    ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ".ppt": "application/vnd.ms-powerpoint",
    ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ".csv": "text/csv",
    ".txt": "text/plain",
    ".zip": "application/zip",
  };
  if (expectedTypes[extension] !== data.mimeType) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["mimeType"], message: "File type does not match its extension." });
  }
});

function parseForm(formData: FormData) {
  const optional = (name: string) => String(formData.get(name) ?? "").trim() || null;
  return downloadSchema.parse({
    titleEn: formData.get("titleEn"),
    titleBn: formData.get("titleBn"),
    descriptionEn: optional("descriptionEn"),
    descriptionBn: optional("descriptionBn"),
    categoryEn: optional("categoryEn"),
    categoryBn: optional("categoryBn"),
    storedName: formData.get("storedName"),
    originalName: formData.get("originalName"),
    mimeType: formData.get("mimeType"),
    sizeBytes: Number(formData.get("sizeBytes")),
    isPublished: formData.get("isPublished") === "on",
  });
}

/** Moves the file to the trash. */
async function removeStoredFile(storedName: string, name: string, refs: MediaRef[] = []) {
  if (!/^[a-f0-9-]+\.(pdf|doc|docx|xls|xlsx|ppt|pptx|csv|txt|zip)$/i.test(storedName)) return;
  await trashUpload("downloads", path.basename(storedName), { name, refs }).catch((error) => {
    console.error("Unable to remove download file.", error);
  });
}

function revalidateDownloads() {
  revalidatePath("/admin/downloads");
  revalidatePath("/en/downloads");
  revalidatePath("/bn/downloads");
}

export async function createDownloadAction(formData: FormData) {
  const actor = await requireAdmin();
  const data = parseForm(formData);
  const download = await prisma.download.create({ data });
  await logAudit({
    userId: actor.id,
    actorLabel: actor.email,
    action: "CREATE_DOWNLOAD",
    targetType: "Download",
    targetId: download.id,
  });
  revalidateDownloads();
  redirect("/admin/downloads");
}

export async function updateDownloadAction(id: string, formData: FormData) {
  const actor = await requireAdmin();
  const data = parseForm(formData);
  const existing = await prisma.download.findUniqueOrThrow({ where: { id } });
  await prisma.download.update({ where: { id }, data });
  if (existing.storedName !== data.storedName) {
    await removeStoredFile(existing.storedName, existing.originalName);
  }
  await logAudit({
    userId: actor.id,
    actorLabel: actor.email,
    action: "UPDATE_DOWNLOAD",
    targetType: "Download",
    targetId: id,
  });
  revalidateDownloads();
  redirect("/admin/downloads");
}

export async function deleteDownloadAction(formData: FormData) {
  const actor = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const existing = await prisma.download.findUniqueOrThrow({ where: { id } });
  await prisma.download.delete({ where: { id } });
  await removeStoredFile(existing.storedName, existing.originalName, [downloadRef(existing)]);
  await logAudit({
    userId: actor.id,
    actorLabel: actor.email,
    action: "DELETE_DOWNLOAD",
    targetType: "Download",
    targetId: id,
  });
  revalidateDownloads();
}
