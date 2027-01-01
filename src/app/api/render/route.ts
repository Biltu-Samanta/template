import { NextRequest, NextResponse } from "next/server";
import { fetchGitHubProfile } from "@/lib/github";
import { getSkinBySlugOrId, listSkins } from "@/lib/store";
import { compileBlockSvg, compileFullSkinSvg } from "@/lib/svg-compiler";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const slug = sp.get("slug") || "cyber-console";
  const username = sp.get("username") || "Biltu-Samanta";
  const mode = sp.get("mode") === "light" ? "light" : "dark";
  const blockId = sp.get("block");

  let skin = await getSkinBySlugOrId(slug);
  if (!skin) {
    const all = await listSkins(true);
    skin = all[0] ?? null;
  }
  if (!skin) {
    return NextResponse.json({ error: "No skin available" }, { status: 404 });
  }

  const stats = await fetchGitHubProfile(username);
  let svg: string;
  if (blockId) {
    const blk = skin.blocks.find((b) => b.id === blockId || b.type === blockId);
    if (!blk) {
      return NextResponse.json({ error: `Block '${blockId}' not found` }, { status: 404 });
    }
    svg = compileBlockSvg(blk, skin.theme, stats, mode);
  } else {
    svg = compileFullSkinSvg(skin, stats, mode);
  }

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "no-store, must-revalidate",
    },
  });
}
