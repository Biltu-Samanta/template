import { describe, expect, it } from "vitest";
import { compileSceneReadme, toSvgFileName } from "@/lib/social-links";
import { buildAtomicPreset } from "@/lib/scene-presets";
import { handleStudioApi } from "@/lib/studio-api.server";
import type { SceneDocument, TextNode } from "@/types/scene";

describe("Studio export preserves edited templates", () => {
  it("renders edited draft scenes via /api/render?draft= with no-store cache headers", async () => {
    const edited: SceneDocument = buildAtomicPreset("cyber-console");
    const firstText = edited.nodes.find((n): n is TextNode => n.type === "text")!;
    firstText.text = "MY CUSTOM EDITED HEADING";

    const putRes = await handleStudioApi(
      new Request("http://localhost/api/drafts/cyber-console-edit-test", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Edited Cyber", scene: edited }),
      }),
    );
    expect(putRes.status).toBe(200);

    const renderRes = await handleStudioApi(
      new Request("http://localhost/api/render?draft=cyber-console-edit-test&username=octocat&block=scene&v=123"),
    );
    expect(renderRes.status).toBe(200);
    expect(renderRes.headers.get("Cache-Control")).toBe("no-store");
    const svg = await renderRes.text();
    expect(svg).toContain("MY CUSTOM EDITED HEADING");
    expect(svg).toContain("<title>Edited Cyber</title>");

    // Meanwhile the public marketplace seed skin URL stays untouched
    const seedRes = await handleStudioApi(
      new Request("http://localhost/api/render?slug=cyber-console&username=octocat&block=scene"),
    );
    expect(seedRes.status).toBe(200);
    const seedSvg = await seedRes.text();
    expect(seedSvg).not.toContain("MY CUSTOM EDITED HEADING");
  });

  it("rejects missing or corrupted drafts cleanly", async () => {
    const missing = await handleStudioApi(
      new Request("http://localhost/api/render?draft=does-not-exist-xyz&username=octocat"),
    );
    expect(missing.status).toBe(404);

    await handleStudioApi(
      new Request("http://localhost/api/drafts/bad-draft-test", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Broken", scene: { version: 1 } }),
      }),
    );
    const bad = await handleStudioApi(
      new Request("http://localhost/api/render?draft=bad-draft-test&username=octocat"),
    );
    expect(bad.status).toBe(400);
  });

  it("generates live draft URLs, cache-busting params, and zero-hosting Repo SVG README snippets", () => {
    const scene = buildAtomicPreset("cyber-console");
    const file = toSvgFileName("My Cool: Profile / v2!");
    expect(file).toBe("my-cool-profile-v2.svg");

    const draftReadme = compileSceneReadme(
      scene,
      "octocat",
      "https://gitskin.example",
      "My Cool Profile",
      "cyber-console",
      { draftId: "cyber-console-edit", version: 999 },
    );
    expect(draftReadme).toContain(
      "https://gitskin.example/api/render?draft=cyber-console-edit&username=octocat&block=scene&v=999",
    );

    const staticReadme = compileSceneReadme(
      scene,
      "octocat",
      "http://localhost:8080",
      "My Cool Profile",
      "cyber-console",
      { staticSvgFile: file },
    );
    expect(staticReadme).toContain('src="./my-cool-profile-v2.svg"');
    expect(staticReadme).not.toContain("localhost");
  });
});
