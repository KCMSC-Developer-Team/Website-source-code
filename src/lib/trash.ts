/**
 * Deleted uploads wait here for TRASH_DAYS before they are removed for good.
 * Kept on disk beside the uploads (never publicly served), so no database change is needed.
 */
import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { del } from "@vercel/blob";
import type { Download, GalleryItem } from "@prisma/client";
import { getStorageRoot, getUploadPath } from "@/lib/storage";

export const TRASH_DAYS = 15;
const DAY_MS = 24 * 60 * 60 * 1000;

/** A database row after its dates have been through JSON. */
type Stored<T> = { [K in keyof T]: T[K] extends Date ? string : T[K] };

/** What pointed at a file when it was deleted, so that restoring can put it back. */
export type MediaRef =
  | { type: "notice"; id: string; url: string; index: number }
  | { type: "galleryItem"; row: Stored<GalleryItem> }
  | { type: "popup"; id: string; imageUrl: string; isActive: boolean }
  | { type: "teacher" | "blogger" | "alumni" | "featured" | "eventCover" | "careerImage"; id: string; value: string }
  | { type: "content" | "eventPhotos"; id: string; before: string; after: string }
  | { type: "download"; row: Stored<Download> };

export type TrashSource =
  | { kind: "file"; folder: string; file: string }
  /** An image that lived in the database; its data is kept inside the refs. */
  | { kind: "stored"; folder: string }
  | { kind: "blob"; folder: string; url: string };

export type TrashEntry = {
  id: string;
  name: string;
  deletedAt: string;
  sizeBytes: number;
  source: TrashSource;
  refs: MediaRef[];
};

const ID_PATTERN = /^\d{13}-[0-9a-f-]{36}$/;

const trashRoot = () => path.join(getStorageRoot(), "trash");
const entryDir = (id: string) => path.join(trashRoot(), id);

export const trashFilePath = (id: string) => path.join(entryDir(id), "file");

export function daysLeft(entry: TrashEntry) {
  return Math.max(0, Math.ceil((Date.parse(entry.deletedAt) + TRASH_DAYS * DAY_MS - Date.now()) / DAY_MS));
}

export async function readTrashEntry(id: string): Promise<TrashEntry | null> {
  if (!ID_PATTERN.test(id)) return null;
  try {
    return JSON.parse(await readFile(path.join(entryDir(id), "meta.json"), "utf8")) as TrashEntry;
  } catch {
    return null;
  }
}

export async function removeTrashEntry(id: string) {
  if (ID_PATTERN.test(id)) await rm(entryDir(id), { recursive: true, force: true });
}

/** Entries still within their waiting period, newest first. Older ones are removed for good here. */
export async function listTrash(): Promise<TrashEntry[]> {
  const ids = await readdir(trashRoot()).catch(() => [] as string[]);
  const entries: TrashEntry[] = [];
  for (const id of ids) {
    const entry = await readTrashEntry(id);
    if (!entry) continue;
    if (Date.now() - Date.parse(entry.deletedAt) < TRASH_DAYS * DAY_MS) {
      entries.push(entry);
      continue;
    }
    if (entry.source.kind === "blob") await del(entry.source.url).catch((error) => console.error("Unable to delete stored blob.", error));
    await removeTrashEntry(id);
  }
  return entries.sort((a, b) => b.deletedAt.localeCompare(a.deletedAt));
}

async function addEntry(entry: Omit<TrashEntry, "id" | "deletedAt">) {
  const id = `${Date.now()}-${randomUUID()}`;
  await mkdir(entryDir(id), { recursive: true });
  const full: TrashEntry = { ...entry, id, deletedAt: new Date().toISOString() };
  await writeFile(path.join(entryDir(id), "meta.json"), JSON.stringify(full));
  return full;
}

async function clearResizedCopies(folder: string, file: string) {
  const cacheDir = path.join(getStorageRoot(), "cache", folder);
  for (const cached of await readdir(cacheDir).catch(() => [] as string[])) {
    if (cached.startsWith(`${file}.`)) await rm(path.join(cacheDir, cached), { force: true });
  }
}

/** Use this instead of unlink() for any uploaded file. A file that is already gone is ignored. */
export async function trashUpload(folder: string, file: string, options: { name?: string; refs?: MediaRef[] } = {}) {
  const source = getUploadPath(folder, file);
  const info = await stat(source).catch(() => null);
  if (!info?.isFile()) return;

  const entry = await addEntry({ name: options.name ?? file, sizeBytes: info.size, source: { kind: "file", folder, file }, refs: options.refs ?? [] });
  try {
    await rename(source, trashFilePath(entry.id));
  } catch (error) {
    await removeTrashEntry(entry.id);
    throw error;
  }
  await clearResizedCopies(folder, file);
  await listTrash();
}

/** For media that is not a file on this server (database images, legacy blob URLs). */
export async function trashRecord(entry: { name: string; sizeBytes: number; source: TrashSource; refs: MediaRef[] }) {
  await addEntry(entry);
}

/** Move a trashed file back under its original name. */
export async function restoreFile(entry: TrashEntry) {
  if (entry.source.kind !== "file") return;
  const target = getUploadPath(entry.source.folder, entry.source.file);
  if (await stat(target).catch(() => null)) return;
  await mkdir(path.dirname(target), { recursive: true });
  await rename(trashFilePath(entry.id), target);
}
