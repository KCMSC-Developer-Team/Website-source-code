import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/db";
import { getUploadPath } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SAFE_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/csv",
  "text/plain",
  "application/zip",
]);

function attachmentHeader(filename: string) {
  const safeAscii = filename.replace(/[^\x20-\x7E]/g, "_").replace(/["\\]/g, "_");
  return `attachment; filename="${safeAscii}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const download = await prisma.download.findFirst({
    where: { id: params.id, isPublished: true },
  });
  if (!download || !SAFE_TYPES.has(download.mimeType)) {
    return new NextResponse("Not found", { status: 404 });
  }

  if (!/^[a-f0-9-]+\.(pdf|doc|docx|xls|xlsx|ppt|pptx|csv|txt|zip)$/i.test(download.storedName)) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const bytes = await readFile(getUploadPath("downloads", path.basename(download.storedName)));
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": download.mimeType,
        "Content-Length": String(bytes.byteLength),
        "Content-Disposition": attachmentHeader(download.originalName),
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return new NextResponse("Not found", { status: 404 });
    }
    console.error("Unable to read download.", error);
    return new NextResponse("Unable to read file", { status: 500 });
  }
}
