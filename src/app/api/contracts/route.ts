import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { ContractStatus } from "@prisma/client";

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.organizationId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const search = searchParams.get("search");
  const validStatuses = Object.values(ContractStatus);
  const statusFilter = validStatuses.includes(status as ContractStatus)
    ? (status as ContractStatus)
    : undefined;

  const contracts = await db.contract.findMany({
    where: {
      organizationId: session.user.organizationId,
      ...(statusFilter && { status: statusFilter }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { partyA: { contains: search, mode: "insensitive" } },
          { partyB: { contains: search, mode: "insensitive" } },
        ],
      }),
    },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { clauses: true, obligations: true } },
    },
  });

  return NextResponse.json(contracts);
}
