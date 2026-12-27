/**
 * Everything uploaded through the site, and where each item is used.
 * Complaint attachments and admission certificates are private records and are left out on purpose.
 */
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import type { Download } from "@prisma/client";
import { prisma } from "@/lib/db";
import { isNoticeBlobUrl } from "@/lib/notice-images";
import { getUploadsRoot } from "@/lib/storage";
import { readTrashEntry, removeTrashEntry, restoreFile, trashRecord, trashUpload, type MediaRef } from "@/lib/trash";

export const MEDIA_FOLDERS: Record<string, string> = {
  notifications: "Notices",
  galleries: "Galleries",
  "teacher-photos": "Teachers",
  "blogger-photos": "Blog writers",
  "site-popup": "Site pop-up",
  downloads: "Downloads",
  events: "Events",
  careers: "Careers",
  blog: "Blog covers",
};

export type MediaUse = { label: string; href?: string };

export type MediaItem = {
  /** "file:<folder>/<name>", "db:<event|career|blog>:<id>" or "blob:<url>" */
  key: string;
  folder: string;
  name: string;
  isImage: boolean;
  sizeBytes: number;
  addedAt: Date;
  uses: MediaUse[];
};

const IMAGE_PATTERN = /\.(jpe?g|png|webp)$/i;

export function isImageName(name: string) {
  return IMAGE_PATTERN.test(name);
}

export function fileKeyParts(key: string): [string, string] | null {
  const match = /^file:([a-z0-9-]+)\/([A-Za-z0-9][A-Za-z0-9._-]*)$/.exec(key);
  return match ? [match[1]!, match[2]!] : null;
}

export function mediaPreviewUrl(key: string, width?: number) {
  return `/api/admin/media/file?key=${encodeURIComponent(key)}${width ? `&w=${width}` : ""}`;
}

async function listFiles() {
  const root = getUploadsRoot();
  const folders = await readdir(root, { withFileTypes: true }).catch(() => []);
  const files: { folder: string; name: string; sizeBytes: number; addedAt: Date }[] = [];
  for (const folder of folders) {
    if (!folder.isDirectory()) continue;
    const entries = await readdir(path.join(root, folder.name), { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile() || entry.name.startsWith(".")) continue;
      const info = await stat(path.join(root, folder.name, entry.name)).catch(() => null);
      if (info) files.push({ folder: folder.name, name: entry.name, sizeBytes: info.size, addedAt: info.mtime });
    }
  }
  return files;
}

const dataSize = (value: string) => Math.floor(((value.length - value.indexOf(",") - 1) * 3) / 4);

/** Records that can point at an uploaded file, with the text to search for its path. */
async function loadReferences() {
  const [notices, galleryItems, popups, teachers, bloggers, alumni, events, articles, downloads] = await Promise.all([
    prisma.notice.findMany({ select: { id: true, titleEn: true, imageUrls: true, updatedAt: true } }),
    prisma.galleryItem.findMany({ select: { imageUrl: true, gallery: { select: { id: true, titleEn: true } } } }),
    prisma.sitePopup.findMany({ select: { imageUrl: true } }),
    prisma.teacherProfile.findMany({ select: { name: true, photoUrl: true } }),
    prisma.bloggerProfile.findMany({ select: { displayName: true, photoUrl: true } }),
    prisma.alumniMessage.findMany({ select: { id: true, nameEn: true, photoUrl: true } }),
    prisma.event.findMany({ select: { id: true, titleEn: true, coverImage: true, photoUrls: true, updatedAt: true } }),
    prisma.blogArticle.findMany({ select: { id: true, title: true, featuredImage: true, content: true, updatedAt: true } }),
    prisma.download.findMany({ select: { id: true, titleEn: true, storedName: true, originalName: true } }),
  ]);

  const references: { text: string; use: MediaUse }[] = [];
  const add = (text: string | null, label: string, href?: string) => {
    if (text?.includes("/uploads/")) references.push({ text, use: { label, href } });
  };
  notices.forEach((n) => n.imageUrls.forEach((url) => add(url, `Notice: ${n.titleEn}`, `/admin/notices/${n.id}/edit`)));
  galleryItems.forEach((g) => add(g.imageUrl, `Gallery: ${g.gallery.titleEn}`, `/admin/galleries/${g.gallery.id}/edit`));
  popups.forEach((p) => add(p.imageUrl, "Site pop-up", "/admin/site-popup"));
  teachers.forEach((t) => add(t.photoUrl, `Teacher: ${t.name}`, "/admin/teachers"));
  bloggers.forEach((b) => add(b.photoUrl, `Writer: ${b.displayName}`, "/admin/blog/profiles"));
  alumni.forEach((a) => add(a.photoUrl, `Alumni: ${a.nameEn}`, "/admin/alumni"));
  events.forEach((e) => add(e.photoUrls, `Event: ${e.titleEn}`, `/admin/events/${e.id}/edit`));
  articles.forEach((a) => {
    add(a.content, `Article: ${a.title}`);
    add(a.featuredImage, `Article: ${a.title}`);
  });

  return { references, notices, events, articles, downloads };
}

export async function listMedia(): Promise<MediaItem[]> {
  const [files, { references, notices, events, articles, downloads }, careers] = await Promise.all([
    listFiles(),
    loadReferences(),
    prisma.career.findMany({ select: { id: true, titleEn: true, imageData: true, updatedAt: true } }),
  ]);

  const items: MediaItem[] = files.map((file) => {
    const needle = `/uploads/${file.folder}/${file.name}`;
    const uses = references.filter((r) => r.text.includes(needle)).map((r) => r.use);
    const download = file.folder === "downloads" ? downloads.find((d) => d.storedName === file.name) : undefined;
    if (download) uses.push({ label: `Download: ${download.titleEn}`, href: `/admin/downloads/${download.id}/edit` });
    return {
      key: `file:${file.folder}/${file.name}`,
      folder: file.folder,
      name: download?.originalName ?? file.name,
      isImage: isImageName(file.name),
      sizeBytes: file.sizeBytes,
      addedAt: file.addedAt,
      uses: [...new Map(uses.map((use) => [use.label, use])).values()],
    };
  });

  const addStored = (kind: "event" | "career" | "blog", folder: string, id: string, value: string | null, label: string, href: string | undefined, at: Date) => {
    if (!value?.startsWith("data:image/")) return;
    items.push({ key: `db:${kind}:${id}`, folder, name: label, isImage: true, sizeBytes: dataSize(value), addedAt: at, uses: [{ label, href }] });
  };
  events.forEach((e) => addStored("event", "events", e.id, e.coverImage, `Event: ${e.titleEn}`, `/admin/events/${e.id}/edit`, e.updatedAt));
  careers.forEach((c) => addStored("career", "careers", c.id, c.imageData, `Career: ${c.titleEn}`, `/admin/careers/${c.id}/edit`, c.updatedAt));
  articles.forEach((a) => addStored("blog", "blog", a.id, a.featuredImage, `Article: ${a.title}`, undefined, a.updatedAt));

  notices.forEach((n) =>
    n.imageUrls.filter(isNoticeBlobUrl).forEach((url) =>
      items.push({ key: `blob:${url}`, folder: "notifications", name: path.basename(new URL(url).pathname), isImage: true, sizeBytes: 0, addedAt: n.updatedAt, uses: [{ label: `Notice: ${n.titleEn}`, href: `/admin/notices/${n.id}/edit` }] }),
    ),
  );

  return items.sort((a, b) => b.addedAt.getTime() - a.addedAt.getTime());
}

/** The base64 image kept in the database for a "db:" key. */
export async function readStoredImage(key: string): Promise<string | null> {
  const [, kind, id] = key.split(":");
  if (!id) return null;
  if (kind === "event") return (await prisma.event.findUnique({ where: { id }, select: { coverImage: true } }))?.coverImage ?? null;
  if (kind === "career") return (await prisma.career.findUnique({ where: { id }, select: { imageData: true } }))?.imageData ?? null;
  if (kind === "blog") return (await prisma.blogArticle.findUnique({ where: { id }, select: { featuredImage: true } }))?.featuredImage ?? null;
  return null;
}

async function noticeRefs(matches: (url: string) => boolean) {
  const notices = await prisma.notice.findMany({ select: { id: true, imageUrls: true } });
  return notices.flatMap((notice) =>
    notice.imageUrls.flatMap((url, index): MediaRef[] => (matches(url) ? [{ type: "notice", id: notice.id, url, index }] : [])),
  );
}

export function downloadRef(row: Download): MediaRef {
  return { type: "download", row: { ...row, createdAt: row.createdAt.toISOString(), updatedAt: row.updatedAt.toISOString() } };
}

/** Everything that points at an uploaded file, recorded so it can be cleared and later put back. */
async function findFileRefs(folder: string, name: string): Promise<MediaRef[]> {
  const needle = `/uploads/${folder}/${name}`;
  const contains = { contains: needle };
  const [galleryItems, popups, teachers, bloggers, alumni, featured, articles, events, download] = await Promise.all([
    prisma.galleryItem.findMany({ where: { imageUrl: contains } }),
    prisma.sitePopup.findMany({ where: { imageUrl: contains } }),
    prisma.teacherProfile.findMany({ where: { photoUrl: contains }, select: { id: true, photoUrl: true } }),
    prisma.bloggerProfile.findMany({ where: { photoUrl: contains }, select: { id: true, photoUrl: true } }),
    prisma.alumniMessage.findMany({ where: { photoUrl: contains }, select: { id: true, photoUrl: true } }),
    prisma.blogArticle.findMany({ where: { featuredImage: contains }, select: { id: true, featuredImage: true } }),
    prisma.blogArticle.findMany({ where: { content: contains }, select: { id: true, content: true } }),
    prisma.event.findMany({ where: { photoUrls: contains }, select: { id: true, photoUrls: true } }),
    folder === "downloads" ? prisma.download.findFirst({ where: { storedName: name } }) : null,
  ]);

  const refs = await noticeRefs((url) => url.includes(needle));
  galleryItems.forEach((item) => refs.push({ type: "galleryItem", row: { ...item, createdAt: item.createdAt.toISOString() } }));
  popups.forEach((p) => refs.push({ type: "popup", id: p.id, imageUrl: p.imageUrl!, isActive: p.isActive }));
  teachers.forEach((t) => refs.push({ type: "teacher", id: t.id, value: t.photoUrl! }));
  bloggers.forEach((b) => refs.push({ type: "blogger", id: b.id, value: b.photoUrl! }));
  alumni.forEach((a) => refs.push({ type: "alumni", id: a.id, value: a.photoUrl! }));
  featured.forEach((a) => refs.push({ type: "featured", id: a.id, value: a.featuredImage! }));
  articles.forEach((a) =>
    refs.push({ type: "content", id: a.id, before: a.content, after: a.content.replace(/<img\b[^>]*>/gi, (tag) => (tag.includes(needle) ? "" : tag)) }),
  );
  events.forEach((event) => {
    try {
      const urls = JSON.parse(event.photoUrls ?? "[]") as string[];
      refs.push({ type: "eventPhotos", id: event.id, before: event.photoUrls!, after: JSON.stringify(urls.filter((url) => !url.includes(needle))) });
    } catch {
      // Not a JSON list, so there is nothing safe to rewrite.
    }
  });
  if (download) refs.push(downloadRef(download));
  return refs;
}

/** Clear references so no page is left with a broken image. */
async function detach(refs: MediaRef[]) {
  const noticeIds = [...new Set(refs.flatMap((ref) => (ref.type === "notice" ? [ref.id] : [])))];
  for (const id of noticeIds) {
    const removed = new Set(refs.flatMap((ref) => (ref.type === "notice" && ref.id === id ? [ref.url] : [])));
    const notice = await prisma.notice.findUnique({ where: { id }, select: { imageUrls: true } });
    if (notice) await prisma.notice.update({ where: { id }, data: { imageUrls: notice.imageUrls.filter((url) => !removed.has(url)) } });
  }
  for (const ref of refs) {
    if (ref.type === "galleryItem") await prisma.galleryItem.deleteMany({ where: { id: ref.row.id } });
    else if (ref.type === "popup") await prisma.sitePopup.updateMany({ where: { id: ref.id }, data: { imageUrl: null, isActive: false } });
    else if (ref.type === "teacher") await prisma.teacherProfile.updateMany({ where: { id: ref.id }, data: { photoUrl: null } });
    else if (ref.type === "blogger") await prisma.bloggerProfile.updateMany({ where: { id: ref.id }, data: { photoUrl: null } });
    else if (ref.type === "alumni") await prisma.alumniMessage.updateMany({ where: { id: ref.id }, data: { photoUrl: null } });
    else if (ref.type === "featured") await prisma.blogArticle.updateMany({ where: { id: ref.id }, data: { featuredImage: null } });
    else if (ref.type === "eventCover") await prisma.event.updateMany({ where: { id: ref.id }, data: { coverImage: null } });
    else if (ref.type === "careerImage") await prisma.career.updateMany({ where: { id: ref.id }, data: { imageData: null } });
    else if (ref.type === "content") await prisma.blogArticle.updateMany({ where: { id: ref.id }, data: { content: ref.after } });
    else if (ref.type === "eventPhotos") await prisma.event.updateMany({ where: { id: ref.id }, data: { photoUrls: ref.after } });
    else if (ref.type === "download") await prisma.download.deleteMany({ where: { id: ref.row.id } });
  }
}

/** Put references back, without overwriting anything that was changed after the deletion. */
async function reattach(refs: MediaRef[]) {
  for (const ref of refs) {
    if (ref.type === "notice") {
      const notice = await prisma.notice.findUnique({ where: { id: ref.id }, select: { imageUrls: true } });
      if (notice && !notice.imageUrls.includes(ref.url)) {
        const imageUrls = [...notice.imageUrls];
        imageUrls.splice(ref.index, 0, ref.url);
        await prisma.notice.update({ where: { id: ref.id }, data: { imageUrls } });
      }
    } else if (ref.type === "galleryItem") {
      const [gallery, existing] = await Promise.all([
        prisma.gallery.findUnique({ where: { id: ref.row.galleryId }, select: { id: true } }),
        prisma.galleryItem.findUnique({ where: { id: ref.row.id }, select: { id: true } }),
      ]);
      if (gallery && !existing) await prisma.galleryItem.create({ data: { ...ref.row, createdAt: new Date(ref.row.createdAt) } });
    } else if (ref.type === "popup") {
      await prisma.sitePopup.updateMany({ where: { id: ref.id, imageUrl: null }, data: { imageUrl: ref.imageUrl, isActive: ref.isActive } });
    } else if (ref.type === "teacher") {
      await prisma.teacherProfile.updateMany({ where: { id: ref.id, photoUrl: null }, data: { photoUrl: ref.value } });
    } else if (ref.type === "blogger") {
      await prisma.bloggerProfile.updateMany({ where: { id: ref.id, photoUrl: null }, data: { photoUrl: ref.value } });
    } else if (ref.type === "alumni") {
      await prisma.alumniMessage.updateMany({ where: { id: ref.id, photoUrl: null }, data: { photoUrl: ref.value } });
    } else if (ref.type === "featured") {
      await prisma.blogArticle.updateMany({ where: { id: ref.id, featuredImage: null }, data: { featuredImage: ref.value } });
    } else if (ref.type === "eventCover") {
      await prisma.event.updateMany({ where: { id: ref.id, coverImage: null }, data: { coverImage: ref.value } });
    } else if (ref.type === "careerImage") {
      await prisma.career.updateMany({ where: { id: ref.id, imageData: null }, data: { imageData: ref.value } });
    } else if (ref.type === "content") {
      await prisma.blogArticle.updateMany({ where: { id: ref.id, content: ref.after }, data: { content: ref.before } });
    } else if (ref.type === "eventPhotos") {
      await prisma.event.updateMany({ where: { id: ref.id, photoUrls: ref.after }, data: { photoUrls: ref.before } });
    } else if (ref.type === "download") {
      const existing = await prisma.download.findFirst({ where: { OR: [{ id: ref.row.id }, { storedName: ref.row.storedName }] } });
      if (!existing) await prisma.download.create({ data: { ...ref.row, createdAt: new Date(ref.row.createdAt), updatedAt: new Date(ref.row.updatedAt) } });
    }
  }
}

/** Move one gallery item to the trash. */
export async function removeMedia(key: string) {
  const file = fileKeyParts(key);
  if (file) {
    const [folder, name] = file;
    const refs = await findFileRefs(folder, name);
    const download = refs.find((ref) => ref.type === "download");
    await trashUpload(folder, name, { name: download?.type === "download" ? download.row.originalName : name, refs });
    await detach(refs);
    return;
  }

  if (key.startsWith("blob:")) {
    const url = key.slice(5);
    if (!isNoticeBlobUrl(url)) throw new Error("Unknown media item.");
    const refs = await noticeRefs((value) => value === url);
    await trashRecord({ name: path.basename(new URL(url).pathname), sizeBytes: 0, source: { kind: "blob", folder: "notifications", url }, refs });
    await detach(refs);
    return;
  }

  const [prefix, kind, id] = key.split(":");
  const value = prefix === "db" && id ? await readStoredImage(key) : null;
  if (!value || !id) throw new Error("Unknown media item.");
  let ref: MediaRef;
  let folder: string;
  let name: string;
  if (kind === "event") {
    ref = { type: "eventCover", id, value };
    folder = "events";
    name = `Event: ${(await prisma.event.findUniqueOrThrow({ where: { id } })).titleEn}`;
  } else if (kind === "career") {
    ref = { type: "careerImage", id, value };
    folder = "careers";
    name = `Career: ${(await prisma.career.findUniqueOrThrow({ where: { id } })).titleEn}`;
  } else {
    ref = { type: "featured", id, value };
    folder = "blog";
    name = `Article: ${(await prisma.blogArticle.findUniqueOrThrow({ where: { id } })).title}`;
  }
  await trashRecord({ name, sizeBytes: dataSize(value), source: { kind: "stored", folder }, refs: [ref] });
  await detach([ref]);
}

export async function restoreMedia(id: string) {
  const entry = await readTrashEntry(id);
  if (!entry) throw new Error("This item is no longer in the trash.");
  await restoreFile(entry);
  await reattach(entry.refs);
  await removeTrashEntry(id);
}
