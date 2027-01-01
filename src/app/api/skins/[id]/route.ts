import { NextRequest, NextResponse } from "next/server";
import { getSafeSession } from "@/lib/auth";
import { deleteSkin, getSkinBySlugOrId, patchSkin } from "@/lib/store";
import type { SkinRecord } from "@/types/skin";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const skin = await getSkinBySlugOrId(id);
  if (!skin) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ skin });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSafeSession();
  if (session.configured && !session.isAuthenticated) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }
  const { id } = await context.params;
  const updates = (await req.json()) as Partial<SkinRecord>;
  const updated = await patchSkin(id, updates);
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ skin: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSafeSession();
  if (session.configured && !session.isAuthenticated) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }
  const { id } = await context.params;
  const ok = await deleteSkin(id);
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ deleted: true });
}
