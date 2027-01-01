import type { SkinRecord, OrderRecord } from '@/types/skin';
import { getSeedSkins } from './seed-skins';

export interface DraftRecord {
  name: string;
  scene: Record<string, unknown>;
  updatedAt: string;
}

interface StudioStore {
  skins: SkinRecord[];
  orders: OrderRecord[];
  drafts: Map<string, DraftRecord>;
}

const globalForStore = globalThis as typeof globalThis & { __gitskinStore?: StudioStore };

function getStore(): StudioStore {
  if (!globalForStore.__gitskinStore) {
    globalForStore.__gitskinStore = {
      skins: getSeedSkins().map((skin) => ({ ...skin })),
      orders: [],
      drafts: new Map(),
    };
  }
  return globalForStore.__gitskinStore;
}

export async function listSkins(all = false): Promise<SkinRecord[]> {
  const { skins } = getStore();
  return all ? [...skins] : skins.filter((s) => s.status === 'published');
}

export async function getSkin(identifier: string): Promise<SkinRecord | null> {
  const clean = identifier.trim();
  const { skins } = getStore();
  return skins.find((s) => s.id === clean || s.slug === clean) ?? null;
}

export async function saveSkin(skin: SkinRecord): Promise<SkinRecord> {
  const store = getStore();
  const idx = store.skins.findIndex((s) => s.id === skin.id);
  if (idx >= 0) {
    store.skins[idx] = skin;
  } else {
    store.skins.unshift(skin);
  }
  return skin;
}

export async function updateSkin(
  id: string,
  patch: Partial<Pick<SkinRecord, 'status' | 'featured'>>,
): Promise<SkinRecord | null> {
  const store = getStore();
  const idx = store.skins.findIndex((s) => s.id === id);
  if (idx < 0) return null;
  const current = store.skins[idx]!;
  const next: SkinRecord = {
    ...current,
    ...(patch.status !== undefined ? { status: patch.status } : {}),
    ...(patch.featured !== undefined ? { featured: patch.featured } : {}),
    updatedAt: new Date().toISOString(),
  };
  store.skins[idx] = next;
  return next;
}

export async function deleteSkin(id: string): Promise<boolean> {
  const store = getStore();
  const before = store.skins.length;
  store.skins = store.skins.filter((s) => s.id !== id);
  return store.skins.length < before;
}

export async function listOrders(): Promise<OrderRecord[]> {
  return [...getStore().orders];
}

export async function createOrder(order: OrderRecord): Promise<OrderRecord> {
  const store = getStore();
  store.orders.unshift(order);
  const idx = store.skins.findIndex((s) => s.id === order.skinId);
  if (idx >= 0) {
    const skin = store.skins[idx]!;
    store.skins[idx] = { ...skin, salesCount: (skin.salesCount || 0) + 1 };
  }
  return order;
}

export async function getDraft(id: string): Promise<DraftRecord | null> {
  return getStore().drafts.get(id) ?? null;
}

export async function saveDraft(id: string, draft: DraftRecord): Promise<void> {
  getStore().drafts.set(id, draft);
}
