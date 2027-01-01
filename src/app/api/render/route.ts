import { NextRequest, NextResponse } from "next/server";
import { fetchGitHubProfile } from "@/lib/github";
import { getSkinBySlugOrId, listSkins } from "@/lib/store";
import { compileSceneSvg } from "@/lib/scene-compiler";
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
  if (skin.scene && !blockId) {
    svg = compileSceneSvg(skin.scene, stats, { title: `${skin.name} — ${stats.username}` });
  } else if (skin.scene && blockId === "scene") {
    svg = compileSceneSvg(skin.scene, stats, { title: `${skin.name} — ${stats.username}` });
  } else if (blockId) {
    const blk = skin.blocks.find((b) => b.id === blockId || b.type === blockId);
    svg = blk
      ? compileBlockSvg(blk, skin.theme, stats, mode)
      : skin.scene
        ? compileSceneSvg(skin.scene, stats, { title: `${skin.name} — ${stats.username}` })
        : compileFullSkinSvg(skin, stats, mode);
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
