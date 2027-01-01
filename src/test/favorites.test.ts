import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ANIMATED_GIF_ASSETS } from "@/lib/gif-assets";
import {
  createFavoriteFolder,
  deleteFavoriteFolder,
  deleteFavoriteItem,
  getFavorites,
  updateFavoriteItem,
  upsertFavoriteItem,
} from "@/lib/store.server";
import { handleStudioApi } from "@/lib/studio-api.server";
import { DEFAULT_FAVORITE_FOLDER } from "@/types/scene";

describe("Animated GIF collection", () => {
  it("includes 26 looping GIF89a assets backed by public/gifs files", () => {
    expect(ANIMATED_GIF_ASSETS.length).toBe(26);
    const ids = new Set(ANIMATED_GIF_ASSETS.map((g) => g.id));
    for (const expectedId of [
      "dino-game",
      "koi-pond",
      "campfire",
      "cyber-city",
      "pixel-heart",
      "planet-orbit",
      "ghost-patrol",
      "sonar-radar",
      "rainy-window",
    ]) {
      expect(ids.has(expectedId)).toBe(true);
    }

    for (const gif of ANIMATED_GIF_ASSETS) {
      expect(gif.dataUri.startsWith("data:image/gif;base64,")).toBe(true);
      const buf = Buffer.from(gif.dataUri.replace("data:image/gif;base64,", ""), "base64");
      expect(buf.subarray(0, 6).toString("ascii")).toBe("GIF89a");
      const filePath = path.resolve("public/gifs", `${gif.id}.gif`);
      expect(fs.existsSync(filePath)).toBe(true);
    }
  });
});

describe("Favorites folders & server store", () => {
  it("manages folders and items safely without losing items when deleting folders", async () => {
    await createFavoriteFolder("My Banner");
    await upsertFavoriteItem({
      id: "gif:koi-pond",
      kind: "gif",
      label: "Koi Pond",
      subtitle: "Swimming koi loop",
      folder: "My Banner",
      payload: { gifId: "koi-pond" },
      createdAt: new Date().toISOString(),
    });

    let state = await getFavorites();
    expect(state.folders).toContain(DEFAULT_FAVORITE_FOLDER);
    expect(state.folders).toContain("My Banner");
    expect(state.items.find((i) => i.id === "gif:koi-pond")?.folder).toBe("My Banner");

    // Moving to a new folder auto-creates it
    state = await updateFavoriteItem("gif:koi-pond", { folder: "Pond Assets", label: "Koi Loop" });
    expect(state.folders).toContain("Pond Assets");
    expect(state.items.find((i) => i.id === "gif:koi-pond")?.label).toBe("Koi Loop");

    // Deleting a custom folder keeps its items inside default "Favorites"
    state = await deleteFavoriteFolder("Pond Assets");
    expect(state.folders).not.toContain("Pond Assets");
    expect(state.items.find((i) => i.id === "gif:koi-pond")?.folder).toBe(DEFAULT_FAVORITE_FOLDER);

    // Default folder cannot be deleted
    state = await deleteFavoriteFolder(DEFAULT_FAVORITE_FOLDER);
    expect(state.folders).toContain(DEFAULT_FAVORITE_FOLDER);

    // Clean up test items
    await deleteFavoriteFolder("My Banner");
    state = await deleteFavoriteItem("gif:koi-pond");
    expect(state.items.some((i) => i.id === "gif:koi-pond")).toBe(false);
  });

  it("exposes /api/favorites CRUD endpoints and rejects invalid payloads", async () => {
    const createFolderRes = await handleStudioApi(
      new Request("http://localhost/api/favorites/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "API Test Folder" }),
      }),
    );
    expect(createFolderRes.status).toBe(201);

    const addRes = await handleStudioApi(
      new Request("http://localhost/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: "logo:react",
          kind: "logo",
          label: "React",
          folder: "API Test Folder",
          payload: { techId: "react" },
        }),
      }),
    );
    expect(addRes.status).toBe(201);

    const badRes = await handleStudioApi(
      new Request("http://localhost/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: "bad:1",
          kind: "invalid_kind",
          label: "Bad",
          payload: {},
        }),
      }),
    );
    expect(badRes.status).toBe(400);

    const patchRes = await handleStudioApi(
      new Request(`http://localhost/api/favorites/${encodeURIComponent("logo:react")}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: DEFAULT_FAVORITE_FOLDER }),
      }),
    );
    expect(patchRes.status).toBe(200);
    const patched = (await patchRes.json()) as { favorites: { items: { id: string; folder: string }[] } };
    expect(patched.favorites.items.find((i) => i.id === "logo:react")?.folder).toBe(DEFAULT_FAVORITE_FOLDER);

    const delItemRes = await handleStudioApi(
      new Request(`http://localhost/api/favorites/${encodeURIComponent("logo:react")}`, { method: "DELETE" }),
    );
    expect(delItemRes.status).toBe(200);

    const delFolderRes = await handleStudioApi(
      new Request(`http://localhost/api/favorites/folders/${encodeURIComponent("API Test Folder")}`, {
        method: "DELETE",
      }),
    );
    expect(delFolderRes.status).toBe(200);
  });
});
