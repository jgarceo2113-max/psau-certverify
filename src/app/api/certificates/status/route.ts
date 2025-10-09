import { updateCertificateStatus } from "@/aactions/certificates";
import { getEnv } from "@/aactions/shared/utils";
import { createSessionClient } from "@/lib/server/appwrite";
import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { ids, status, user } = body;

    if (!user) {
      return NextResponse.json(
        { ok: false, error: "UserId is required" },
        { status: 400 },
      );
    }

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Invalid or missing ids array" },
        { status: 400 },
      );
    }

    if (!["-1", "0", "1"].includes(status)) {
      return NextResponse.json(
        { ok: false, error: "Invalid status. Must be -1, 0, or 1" },
        { status: 400 },
      );
    }

    const { databases } = await createSessionClient();
    const { databaseId, certificates } = getEnv();

    let updated = 0;
    let errorList: string[] = [];

    // Update each certificate
    for (const id of ids) {
      const res = await updateCertificateStatus(
        databaseId,
        certificates,
        databases,
        status,
        id,
      );
      if (!res.ok) {
        errorList.push(res.error);
        console.error(res.error);
      } else {
        updated++;
      }
    }

    revalidateTag(`certificates-${user}`);
    revalidateTag(`issued-certificates-${user}`);
    revalidateTag(`pending-certificates-${user}`);
    revalidateTag(`revoked-certificates-${user}`);
    return NextResponse.json({ ok: true, updated, errorList });
  } catch (error) {
    console.error("[v0] Error updating certificate status:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to update certificate status" },
      { status: 500 },
    );
  }
}
