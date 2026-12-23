import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getUploadPath } from "@/lib/storage";
import { getCurrentAdmin } from "@/lib/session";

export const runtime = "nodejs";

const MAX_BYTES = 25 * 1024 * 1024;
const TYPES: Record<string, string> = {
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

const OLE_SIGNATURE = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);

function hasValidSignature(extension: string, bytes: Buffer) {
  if (extension === ".pdf") return bytes.subarray(0, 5).toString("ascii") === "%PDF-";
  if ([".doc", ".xls", ".ppt"].includes(extension)) {
    return bytes.length >= 8 && bytes.subarray(0, 8).equals(OLE_SIGNATURE);
  }
  if ([".docx", ".xlsx", ".pptx", ".zip"].includes(extension)) {
    return bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b;
  }
  if ([".csv", ".txt"].includes(extension)) {
    return !bytes.includes(0);
  }
  return false;
}

export async function POST(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Choose a file to upload." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Files must be 25 MB or smaller." }, { status: 400 });
    }

    const extension = path.extname(file.name).toLowerCase();
    const mimeType = TYPES[extension];
    if (!mimeType) {
      return NextResponse.json(
        { error: "Supported formats: PDF, Word, Excel, PowerPoint, CSV, TXT and ZIP." },
        { status: 400 },
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    if (!hasValidSignature(extension, bytes)) {
      return NextResponse.json({ error: "The file content does not match its file type." }, { status: 400 });
    }

    const storedName = `${randomUUID()}${extension}`;
    const directory = getUploadPath("downloads");
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, storedName), bytes, { flag: "wx" });

    return NextResponse.json({
      ok: true,
      storedName,
      originalName: Array.from(file.name).map((character) => { const code = character.charCodeAt(0); return code < 32 || code === 47 || code === 92 ? "_" : character; }).join("").slice(0, 180),
      mimeType,
      sizeBytes: bytes.byteLength,
    });
  } catch (error) {
    console.error("Download upload failed.", error);
    return NextResponse.json({ error: "Unable to store the uploaded file." }, { status: 500 });
  }
}
