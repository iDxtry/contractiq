import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.organizationId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const contract = await db.contract.findFirst({
    where: {
      id,
      organizationId: session.user.organizationId,
    },
    select: {
      fileName: true,
      fileUrl: true,
      mimeType: true,
    },
  });

  if (!contract) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (contract.fileUrl.startsWith("/")) {
    return servePublicFile(contract.fileUrl, contract.fileName, contract.mimeType);
  }

  if (contract.fileUrl.startsWith("data:")) {
    return serveDataUrl(contract.fileUrl, contract.fileName, contract.mimeType);
  }

  return NextResponse.redirect(contract.fileUrl);
}

async function servePublicFile(fileUrl: string, fileName: string, mimeType: string) {
  const publicDir = path.join(process.cwd(), "public");
  const filePath = path.normalize(path.join(publicDir, fileUrl));

  if (!filePath.startsWith(publicDir)) {
    return NextResponse.json({ error: "Invalid file path" }, { status: 400 });
  }

  const file = await fs.readFile(filePath);
  return new NextResponse(file, {
    headers: pdfHeaders(fileName, mimeType),
  });
}

function serveDataUrl(fileUrl: string, fileName: string, fallbackMimeType: string) {
  const match = fileUrl.match(/^data:([^;,]+);base64,(.+)$/);
  if (!match) {
    return NextResponse.json({ error: "Invalid stored file" }, { status: 400 });
  }

  const file = Buffer.from(match[2], "base64");
  return new NextResponse(file, {
    headers: pdfHeaders(fileName, match[1] || fallbackMimeType),
  });
}

function pdfHeaders(fileName: string, mimeType: string) {
  return {
    "Content-Type": mimeType || "application/pdf",
    "Content-Disposition": `inline; filename="${fileName.replace(/"/g, "")}"`,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, max-age=60",
  };
}
