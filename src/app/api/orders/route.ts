import { NextRequest, NextResponse } from "next/server";
import { getSafeSession } from "@/lib/auth";
import { createOrder, getSkinBySlugOrId, listOrders } from "@/lib/store";

export async function GET() {
  const session = await getSafeSession();
  const orders = await listOrders(session.userId ?? undefined);
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  const session = await getSafeSession();
  const body = (await req.json()) as { skinId?: string; email?: string };
  if (!body.skinId) {
    return NextResponse.json({ error: "skinId is required" }, { status: 400 });
  }
  const skin = await getSkinBySlugOrId(body.skinId);
  if (!skin) {
    return NextResponse.json({ error: "Skin not found" }, { status: 404 });
  }
  const order = await createOrder({
    skinId: skin.id,
    skinSlug: skin.slug,
    skinName: skin.name,
    buyerUserId: session.userId || "guest-demo",
    buyerEmail: body.email || (session.userId ? "clerk-user@verified" : "demo@local"),
    amountCents: skin.priceCents,
    status: skin.priceCents === 0 ? "unlocked" : "demo_paid",
  });
  return NextResponse.json({ order }, { status: 201 });
}
