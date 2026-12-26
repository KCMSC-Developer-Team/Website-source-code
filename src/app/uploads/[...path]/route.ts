import { NextResponse } from "next/server";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getStorageRoot, getUploadPath } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const contentTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

// Only these widths are generated, so the cache cannot be filled with arbitrary sizes.
const WIDTHS = [384, 640, 828, 1080, 1200, 1920];

/** A smaller WebP copy of an upload, created on first request and kept on disk. */
async function resized(directory: string, filename: string, requested: number) {
  const width = WIDTHS.find((value) => value >= requested) ?? WIDTHS[WIDTHS.length - 1]!;
  const cacheDir = path.join(getStorageRoot(), "cache", directory);
  const cached = path.join(cacheDir, `${filename}.${width}.webp`);
  try {
    return await readFile(cached);
  } catch {
    // Not generated yet.
  }

  const output = await sharp(await readFile(getUploadPath(directory, filename)))
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer();
  try {
    await mkdir(cacheDir, { recursive: true });
    const temporary = `${cached}.${process.pid}-${Date.now()}.tmp`;
    await writeFile(temporary, output);
    await rename(temporary, cached);
  } catch (error) {
    console.error("Unable to cache resized upload.", error);
  }
  return output;
}

export async function GET(
  request: Request,
  { params }: { params: { path: string[] } },
) {
  const segments = params.path;

  if (
    !Array.isArray(segments) ||
    segments.length !== 2
  ) {
    return new NextResponse("Not found", { status: 404 });
  }

  const [directory, filename] = segments;

  if (
    !directory ||
    !filename ||
    [directory, filename].some(
      (part) =>
        part === "." ||
        part === ".." ||
        part.includes("/") ||
        part.includes("\\"),
    )
  ) {
    return new NextResponse("Not found", { status: 404 });
  }

  const extension = path.extname(filename).toLowerCase();
  const contentType = contentTypes[extension];

  if (!contentType) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const width = Number(new URL(request.url).searchParams.get("w"));
    let bytes: Buffer | null = null;
    let type = contentType;
    if (Number.isInteger(width) && width > 0) {
      try {
        bytes = await resized(directory, filename, width);
        type = "image/webp";
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") throw error;
        console.error("Unable to resize uploaded file.", error);
      }
    }
    bytes ??= await readFile(getUploadPath(directory, filename));

    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": type,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return new NextResponse("Not found", { status: 404 });
    }

    console.error("Unable to read uploaded file.", error);

    return new NextResponse("Unable to read file", { status: 500 });
  }
}
