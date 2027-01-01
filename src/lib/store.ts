import { promises as fs } from "fs";
import path from "path";
import type { OrderRecord, SkinRecord } from "@/types/skin";
import { getSeedSkins } from "./seed-skins";

const DATA_DIR = path.join(process.cwd(), "data");
const SKINS_FILE = path.join(DATA_DIR, "skins.json");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

// Fallback in-memory cache for read-only serverless filesystems (e.g. Vercel)
let memSkins: SkinRecord[] | null = null;
let memOrders: OrderRecord[] | null = null;

async function ensureDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch {
    // Ignore on read-only serverless filesystems
  }
}

async function readJson<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    try {
      await ensureDir();
      await fs.writeFile(filePath, JSON.stringify(fallback, null, 2), "utf-8");
    } catch {
      // Read-only filesystem (Vercel) — serve fallback in memory
    }
    return fallback;
  }
}

async function writeJson<T>(filePath: string, data: T): Promise<void> {
  try {
    await ensureDir();
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch {
    // Read-only filesystem (Vercel) — caller keeps updated in-memory copy
  }
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || `skin-${Date.now()}`
  );
}

export async function listSkins(includeDrafts = false): Promise<SkinRecord[]> {
  if (!memSkins) {
    memSkins = await readJson<SkinRecord[]>(SKINS_FILE, getSeedSkins());
  }
  return includeDrafts ? memSkins : memSkins.filter((s) => s.status === "published");
}

export async function getSkinBySlugOrId(identifier: string): Promise<SkinRecord | null> {
  const skins = await listSkins(true);
  return skins.find((s) => s.id === identifier || s.slug === identifier) ?? null;
}

export async function saveSkin(
  incoming: Omit<SkinRecord, "id" | "createdAt" | "updatedAt" | "salesCount"> & {
    id?: string;
    salesCount?: number;
  }
): Promise<SkinRecord> {
  const skins = [...(await listSkins(true))];
  const now = new Date().toISOString();

  if (incoming.id) {
    const idx = skins.findIndex((s) => s.id === incoming.id);
    if (idx !== -1) {
      const updated: SkinRecord = {
        ...skins[idx],
        ...incoming,
        id: skins[idx].id,
        slug: incoming.slug ? slugify(incoming.slug) : skins[idx].slug,
        updatedAt: now,
      };
      skins[idx] = updated;
      memSkins = skins;
      await writeJson(SKINS_FILE, skins);
      return updated;
    }
  }

  const baseSlug = slugify(incoming.slug || incoming.name);
  let candidate = baseSlug;
  let counter = 2;
  while (skins.some((s) => s.slug === candidate)) {
    candidate = `${baseSlug}-${counter++}`;
  }

  const created: SkinRecord = {
    ...incoming,
    id: `skin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    slug: candidate,
    salesCount: incoming.salesCount ?? 0,
    createdAt: now,
    updatedAt: now,
  };
  skins.unshift(created);
  memSkins = skins;
  await writeJson(SKINS_FILE, skins);
  return created;
}

export async function patchSkin(id: string, updates: Partial<SkinRecord>): Promise<SkinRecord | null> {
  const skins = [...(await listSkins(true))];
  const idx = skins.findIndex((s) => s.id === id || s.slug === id);
  if (idx === -1) return null;
  const updated: SkinRecord = {
    ...skins[idx],
    ...updates,
    id: skins[idx].id,
    updatedAt: new Date().toISOString(),
  };
  skins[idx] = updated;
  memSkins = skins;
  await writeJson(SKINS_FILE, skins);
  return updated;
}

export async function deleteSkin(id: string): Promise<boolean> {
  const skins = await listSkins(true);
  const next = skins.filter((s) => s.id !== id && s.slug !== id);
  if (next.length === skins.length) return false;
  memSkins = next;
  await writeJson(SKINS_FILE, next);
  return true;
}

export async function listOrders(userId?: string): Promise<OrderRecord[]> {
  if (!memOrders) {
    memOrders = await readJson<OrderRecord[]>(ORDERS_FILE, []);
  }
  return userId ? memOrders.filter((o) => o.buyerUserId === userId) : memOrders;
}

export async function createOrder(
  order: Omit<OrderRecord, "id" | "createdAt">
): Promise<OrderRecord> {
  const orders = [...(await listOrders())];
  const created: OrderRecord = {
    ...order,
    id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  orders.unshift(created);
  memOrders = orders;
  await writeJson(ORDERS_FILE, orders);

  const skins = [...(await listSkins(true))];
  const idx = skins.findIndex((s) => s.id === order.skinId || s.slug === order.skinSlug);
  if (idx !== -1) {
    skins[idx] = { ...skins[idx], salesCount: (skins[idx].salesCount || 0) + 1 };
    memSkins = skins;
    await writeJson(SKINS_FILE, skins);
  }
  return created;
}
