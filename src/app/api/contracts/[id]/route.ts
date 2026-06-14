import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { del } from "@vercel/blob";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(
  request: NextRequest,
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
    include: {
      clauses: true,
      obligations: true,
      alerts: { where: { dismissed: false } },
    },
  });

  if (!contract) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(contract);
}

export async function DELETE(
  request: NextRequest,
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
  });

  if (!contract) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.contract.delete({ where: { id } });

  if (process.env.BLOB_READ_WRITE_TOKEN && isVercelBlobUrl(contract.fileUrl)) {
    try {
      await del(contract.fileUrl);
    } catch {
      // The database record is authoritative; stale blob cleanup can be retried manually.
    }
  }

  return NextResponse.json({ success: true });
}

function isVercelBlobUrl(value: string) {
  try {
    const url = new URL(value);
    return url.hostname.endsWith(".blob.vercel-storage.com");
  } catch {
    return false;
  }
}
