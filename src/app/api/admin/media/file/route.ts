import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { fileKeyParts, isImageName, readStoredImage } from "@/lib/media";
import { getCurrentAdmin } from "@/lib/session";
import { getUploadPath } from "@/lib/storage";
import { readTrashEntry, trashFilePath } from "@/lib/trash";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Admin-only preview (with ?w=) or full copy of one media item. */
export async function GET(request: Request) {
  if (!(await getCurrentAdmin())) return new NextResponse("Not authorized", { status: 401 });

  const { searchParams } = new URL(request.url);
  let key = searchParams.get("key") ?? "";
  const thumbnail = searchParams.has("w");

  try {
    // "trash:<id>" previews something waiting in the trash.
    const trashed = key.startsWith("trash:") ? await readTrashEntry(key.slice(6)) : null;
    const source = trashed?.source;
    let stored: string | null = null;
    if (source?.kind === "stored") {
      const ref = trashed!.refs[0];
      stored = ref && "value" in ref ? ref.value : null;
    } else if (source?.kind === "file") {
      key = `file:${source.folder}/${source.file}`;
    }
    const file = fileKeyParts(key);

    let bytes: Buffer;
    let type = "application/octet-stream";
    let attachment: string | null = null;

    if (file) {
      const [folder, name] = file;
      bytes = await readFile(trashed ? trashFilePath(trashed.id) : getUploadPath(folder, name));
      if (isImageName(name)) {
        const extension = path.extname(name).slice(1).toLowerCase();
        type = `image/${extension === "jpg" ? "jpeg" : extension}`;
      } else {
        attachment = name;
      }
    } else {
      const match = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(stored ?? ((key.startsWith("db:") && (await readStoredImage(key))) || ""));
      if (!match) return new NextResponse("Not found", { status: 404 });
      type = match[1]!;
      bytes = Buffer.from(match[2]!, "base64");
    }

    if (thumbnail && type.startsWith("image/")) {
      bytes = await sharp(bytes).rotate().resize({ width: 384, withoutEnlargement: true }).webp({ quality: 75 }).toBuffer();
      type = "image/webp";
    }

    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "private, max-age=300",
        "X-Content-Type-Options": "nosniff",
        ...(attachment ? { "Content-Disposition": `attachment; filename="${attachment}"` } : {}),
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return new NextResponse("Not found", { status: 404 });
    console.error("Unable to read media item.", error);
    return new NextResponse("Unable to read file", { status: 500 });
  }
}
