import { NextRequest, NextResponse } from "next/server";
import { getSafeSession } from "@/lib/auth";
import { listSkins, saveSkin } from "@/lib/store";
import type { SkinRecord } from "@/types/skin";

export async function GET(req: NextRequest) {
  const includeDrafts = req.nextUrl.searchParams.get("all") === "1";
  const skins = await listSkins(includeDrafts);
  return NextResponse.json({ skins });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<SkinRecord>;
    if (!body.name || !body.theme || !Array.isArray(body.blocks)) {
      return NextResponse.json({ error: "name, theme, and blocks are required" }, { status: 400 });
    }
    const session = await getSafeSession();
    // In production with Clerk configured, protect mutations with auth
    if (session.configured && !session.isAuthenticated) {
      return NextResponse.json({ error: "Please sign in with Clerk to publish skins." }, { status: 401 });
    }

    const saved = await saveSkin({
      id: body.id,
      slug: body.slug || body.name,
      name: body.name,
      tagline: body.tagline || "Custom animated GitHub profile skin created in GitSkin Studio.",
      category: body.category || "Custom",
      priceCents: Number.isFinite(body.priceCents) ? Math.max(0, Math.round(Number(body.priceCents))) : 0,
      status: body.status === "draft" ? "draft" : "published",
      featured: Boolean(body.featured),
      authorName: body.authorName || "Studio Admin",
      authorId: session.userId || "local-admin",
      layoutMode: body.layoutMode === "free" ? "free" : "stack",
      theme: body.theme,
      blocks: body.blocks,
      scene: body.scene,
    });
    return NextResponse.json({ skin: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
