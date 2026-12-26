/**
 * Everything uploaded through the site, and where each item is used.
 * Complaint attachments and admission certificates are private records and are left out on purpose.
 */
import { readdir, rm, stat, unlink } from "node:fs/promises";
import path from "node:path";
import { del } from "@vercel/blob";
import { prisma } from "@/lib/db";
import { isNoticeBlobUrl } from "@/lib/notice-images";
import { getStorageRoot, getUploadPath, getUploadsRoot } from "@/lib/storage";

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

async function detachFromNotices(matches: (url: string) => boolean) {
  const notices = await prisma.notice.findMany({ select: { id: true, imageUrls: true } });
  for (const notice of notices) {
    const imageUrls = notice.imageUrls.filter((url) => !matches(url));
    if (imageUrls.length !== notice.imageUrls.length) {
      await prisma.notice.update({ where: { id: notice.id }, data: { imageUrls } });
    }
  }
}

/** Clear every reference to an uploaded file so no page is left with a broken image. */
async function detachFile(folder: string, name: string) {
  const needle = `/uploads/${folder}/${name}`;
  const contains = { contains: needle };
  await detachFromNotices((url) => url.includes(needle));
  await prisma.galleryItem.deleteMany({ where: { imageUrl: contains } });
  await prisma.sitePopup.updateMany({ where: { imageUrl: contains }, data: { imageUrl: null, isActive: false } });
  await prisma.teacherProfile.updateMany({ where: { photoUrl: contains }, data: { photoUrl: null } });
  await prisma.bloggerProfile.updateMany({ where: { photoUrl: contains }, data: { photoUrl: null } });
  await prisma.alumniMessage.updateMany({ where: { photoUrl: contains }, data: { photoUrl: null } });
  await prisma.blogArticle.updateMany({ where: { featuredImage: contains }, data: { featuredImage: null } });
  if (folder === "downloads") await prisma.download.deleteMany({ where: { storedName: name } });

  for (const article of await prisma.blogArticle.findMany({ where: { content: contains }, select: { id: true, content: true } })) {
    const content = article.content.replace(/<img\b[^>]*>/gi, (tag) => (tag.includes(needle) ? "" : tag));
    await prisma.blogArticle.update({ where: { id: article.id }, data: { content } });
  }
  for (const event of await prisma.event.findMany({ where: { photoUrls: contains }, select: { id: true, photoUrls: true } })) {
    let urls: string[] = [];
    try {
      urls = JSON.parse(event.photoUrls ?? "[]") as string[];
    } catch {
      continue;
    }
    await prisma.event.update({ where: { id: event.id }, data: { photoUrls: JSON.stringify(urls.filter((url) => !url.includes(needle))) } });
  }
}

export async function removeMedia(key: string) {
  const file = fileKeyParts(key);
  if (file) {
    const [folder, name] = file;
    const target = getUploadPath(folder, name);
    await detachFile(folder, name);
    await unlink(target).catch((error) => {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    });
    // Resized copies made by the uploads route.
    const cacheDir = path.join(getStorageRoot(), "cache", folder);
    for (const cached of await readdir(cacheDir).catch(() => [] as string[])) {
      if (cached.startsWith(`${name}.`)) await rm(path.join(cacheDir, cached), { force: true });
    }
    return;
  }

  if (key.startsWith("blob:")) {
    const url = key.slice(5);
    if (!isNoticeBlobUrl(url)) throw new Error("Unknown media item.");
    await detachFromNotices((value) => value === url);
    await del(url).catch((error) => console.error("Unable to delete stored blob.", error));
    return;
  }

  const [prefix, kind, id] = key.split(":");
  if (prefix !== "db" || !id) throw new Error("Unknown media item.");
  if (kind === "event") await prisma.event.update({ where: { id }, data: { coverImage: null } });
  else if (kind === "career") await prisma.career.update({ where: { id }, data: { imageData: null } });
  else if (kind === "blog") await prisma.blogArticle.update({ where: { id }, data: { featuredImage: null } });
  else throw new Error("Unknown media item.");
}
