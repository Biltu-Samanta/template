import type { SkinRecord, OrderRecord } from '@/types/skin';
import { DEFAULT_FAVORITE_FOLDER, type FavoriteItem, type FavoritesState } from '@/types/scene';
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
  favorites: FavoritesState;
  knownSeedIds?: Set<string>;
}

const globalForStore = globalThis as typeof globalThis & { __gitskinStore?: StudioStore };

function getStore(): StudioStore {
  const seeds = getSeedSkins();
  if (!globalForStore.__gitskinStore) {
    globalForStore.__gitskinStore = {
      skins: seeds.map((skin) => ({ ...skin })),
      orders: [],
      drafts: new Map(),
      favorites: {
        folders: [DEFAULT_FAVORITE_FOLDER],
        items: [],
      },
      knownSeedIds: new Set(seeds.map((skin) => skin.id)),
    };
  } else {
    const store = globalForStore.__gitskinStore;
    if (!store.knownSeedIds) {
      store.knownSeedIds = new Set(store.skins.map((s) => s.id));
    }
    // Sync newly added seed skins into an existing HMR store without overwriting user edits or re-adding deleted skins
    const existingIds = new Set(store.skins.map((s) => s.id));
    const missing = seeds.filter(
      (seed) => !existingIds.has(seed.id) && !store.knownSeedIds!.has(seed.id),
    );
    if (missing.length > 0) {
      store.skins = [...missing.map((skin) => ({ ...skin })), ...store.skins];
      for (const seed of missing) store.knownSeedIds.add(seed.id);
    }
  }
  if (!globalForStore.__gitskinStore.favorites) {
    globalForStore.__gitskinStore.favorites = {
      folders: [DEFAULT_FAVORITE_FOLDER],
      items: [],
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

function cleanFolderName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, 40) || DEFAULT_FAVORITE_FOLDER;
}

export async function getFavorites(): Promise<FavoritesState> {
  const { favorites } = getStore();
  return {
    folders: [...favorites.folders],
    items: [...favorites.items],
  };
}

export async function createFavoriteFolder(name: string): Promise<FavoritesState> {
  const { favorites } = getStore();
  const clean = cleanFolderName(name);
  if (!favorites.folders.some((f) => f.toLowerCase() === clean.toLowerCase())) {
    favorites.folders.push(clean);
  }
  return getFavorites();
}

export async function deleteFavoriteFolder(name: string): Promise<FavoritesState> {
  const { favorites } = getStore();
  const clean = name.trim();
  if (!clean || clean.toLowerCase() === DEFAULT_FAVORITE_FOLDER.toLowerCase()) {
    return getFavorites();
  }
  favorites.folders = favorites.folders.filter((f) => f.toLowerCase() !== clean.toLowerCase());
  if (!favorites.folders.some((f) => f.toLowerCase() === DEFAULT_FAVORITE_FOLDER.toLowerCase())) {
    favorites.folders.unshift(DEFAULT_FAVORITE_FOLDER);
  }
  favorites.items = favorites.items.map((item) =>
    item.folder.toLowerCase() === clean.toLowerCase()
      ? { ...item, folder: DEFAULT_FAVORITE_FOLDER }
      : item,
  );
  return getFavorites();
}

export async function upsertFavoriteItem(item: FavoriteItem): Promise<FavoritesState> {
  const { favorites } = getStore();
  const folder = cleanFolderName(item.folder);
  const existingFolder = favorites.folders.find((f) => f.toLowerCase() === folder.toLowerCase());
  const resolvedFolder = existingFolder ?? folder;
  if (!existingFolder) {
    favorites.folders.push(resolvedFolder);
  }
  const normalized: FavoriteItem = {
    ...item,
    folder: resolvedFolder,
  };
  const idx = favorites.items.findIndex((x) => x.id === item.id);
  if (idx >= 0) {
    favorites.items[idx] = normalized;
  } else {
    favorites.items.unshift(normalized);
  }
  return getFavorites();
}

export async function updateFavoriteItem(
  id: string,
  patch: { folder?: string; label?: string },
): Promise<FavoritesState> {
  const { favorites } = getStore();
  const idx = favorites.items.findIndex((x) => x.id === id);
  if (idx < 0) return getFavorites();
  const current = favorites.items[idx]!;
  let resolvedFolder = current.folder;
  if (patch.folder !== undefined) {
    const clean = cleanFolderName(patch.folder);
    const existingFolder = favorites.folders.find((f) => f.toLowerCase() === clean.toLowerCase());
    resolvedFolder = existingFolder ?? clean;
    if (!existingFolder) favorites.folders.push(resolvedFolder);
  }
  favorites.items[idx] = {
    ...current,
    folder: resolvedFolder,
    ...(patch.label !== undefined && patch.label.trim() ? { label: patch.label.trim().slice(0, 80) } : {}),
  };
  return getFavorites();
}

export async function deleteFavoriteItem(id: string): Promise<FavoritesState> {
  const { favorites } = getStore();
  favorites.items = favorites.items.filter((x) => x.id !== id);
  return getFavorites();
}
