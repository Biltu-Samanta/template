import { z } from 'zod';
import {
  listSkins,
  getSkin,
  saveSkin,
  updateSkin,
  deleteSkin,
  listOrders,
  createOrder,
  getDraft,
  saveDraft,
  getFavorites,
  createFavoriteFolder,
  deleteFavoriteFolder,
  upsertFavoriteItem,
  updateFavoriteItem,
  deleteFavoriteItem,
} from './store.server';
import { fetchGitHubProfile } from './github.server';
import { compileSceneSvg } from './scene-compiler';
import { compileBlockSvg, compileFullSkinSvg } from './svg-compiler';
import type { SkinRecord, OrderRecord } from '@/types/skin';
import { DEFAULT_FAVORITE_FOLDER, type FavoriteItem, type SceneDocument } from '@/types/scene';

const skinInput = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1).max(100),
  slug: z.string().optional(),
  tagline: z.string().max(500).optional(),
  category: z.enum(['Terminal', 'Studio', 'Hardware', 'Minimal', 'Custom']).default('Custom'),
  priceCents: z.number().int().min(0).max(1000000).default(0),
  status: z.enum(['draft', 'published']).default('draft'),
  featured: z.boolean().default(false),
  layoutMode: z.enum(['free', 'stack']).default('free'),
  theme: z.object({}).passthrough(),
  blocks: z.array(z.object({}).passthrough()).max(200),
  scene: z.object({}).passthrough().optional(),
});

const favoriteInput = z.object({
  id: z.string().trim().min(1).max(160),
  kind: z.enum(['element', 'gif', 'logo', 'link', 'computer', 'template', 'node']),
  label: z.string().trim().min(1).max(80),
  subtitle: z.string().max(120).optional(),
  folder: z.string().trim().min(1).max(40).default(DEFAULT_FAVORITE_FOLDER),
  payload: z.object({}).passthrough(),
});

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

export async function handleStudioApi(request: Request) {
  try {
    const url = new URL(request.url);
    const path = url.pathname.split('/').filter(Boolean).slice(1);
    const kind = path[0];
    const id = path[1];
    const sub = path[2];

    if (kind === 'github' && id && request.method === 'GET') {
      return json(await fetchGitHubProfile(id));
    }

    if (kind === 'render' && request.method === 'GET') {
      const draftId = url.searchParams.get('draft')?.trim();
      const stats = await fetchGitHubProfile(url.searchParams.get('username') ?? 'Biltu-Samanta');
      if (draftId) {
        const draft = await getDraft(draftId);
        if (!draft) return json({ error: 'Draft not found' }, 404);
        const rawScene = draft.scene as Partial<SceneDocument>;
        if (!rawScene || rawScene.version !== 2 || !rawScene.canvas || !Array.isArray(rawScene.nodes)) {
          return json({ error: 'Draft scene is invalid' }, 400);
        }
        const svg = compileSceneSvg(rawScene as SceneDocument, stats, { title: draft.name });
        return new Response(svg, {
          headers: {
            'Content-Type': 'image/svg+xml; charset=utf-8',
            'Cache-Control': 'no-store',
            'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data: https:; sandbox",
          },
        });
      }
      const skin = await getSkin(url.searchParams.get('slug') ?? 'cyber-console');
      if (!skin) return json({ error: 'Skin not found' }, 404);
      const blockId = url.searchParams.get('block');
      const mode = url.searchParams.get('mode') === 'light' ? 'light' : 'dark';
      const block = skin.blocks.find((b) => b.id === blockId || b.type === blockId);
      const svg =
        skin.scene && (!blockId || blockId === 'scene')
          ? compileSceneSvg(skin.scene, stats, { title: skin.name })
          : block
            ? compileBlockSvg(block, skin.theme, stats, mode)
            : compileFullSkinSvg(skin, stats, mode);
      return new Response(svg, {
        headers: {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'Cache-Control': url.searchParams.get('v') ? 'public, max-age=300' : 'public, max-age=60',
          'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data: https:; sandbox",
        },
      });
    }

    if (kind === 'favorites') {
      if (request.method === 'GET') {
        return json({ favorites: await getFavorites() });
      }
      if (id === 'folders') {
        if (request.method === 'POST') {
          const body = z.object({ name: z.string().trim().min(1).max(40) }).parse(await request.json());
          return json({ favorites: await createFavoriteFolder(body.name) }, 201);
        }
        if (sub && request.method === 'DELETE') {
          return json({ favorites: await deleteFavoriteFolder(decodeURIComponent(sub)) });
        }
      }
      if (request.method === 'POST' && !id) {
        const body = favoriteInput.parse(await request.json());
        const item = {
          ...body,
          createdAt: new Date().toISOString(),
        } as unknown as FavoriteItem;
        return json({ favorites: await upsertFavoriteItem(item) }, 201);
      }
      if (id && request.method === 'PATCH') {
        const body = z
          .object({
            folder: z.string().trim().min(1).max(40).optional(),
            label: z.string().trim().min(1).max(80).optional(),
          })
          .parse(await request.json());
        return json({
          favorites: await updateFavoriteItem(decodeURIComponent(id), {
            ...(body.folder !== undefined ? { folder: body.folder } : {}),
            ...(body.label !== undefined ? { label: body.label } : {}),
          }),
        });
      }
      if (id && request.method === 'DELETE') {
        return json({ favorites: await deleteFavoriteItem(decodeURIComponent(id)) });
      }
    }

    if (kind === 'drafts') {
      const draftId = id ?? 'new';
      if (request.method === 'GET') {
        return json({ draft: await getDraft(draftId) });
      }
      if (request.method === 'PUT') {
        const body = z
          .object({ name: z.string().max(100), scene: z.object({}).passthrough() })
          .parse(await request.json());
        await saveDraft(draftId, {
          name: body.name,
          scene: body.scene,
          updatedAt: new Date().toISOString(),
        });
        return json({ saved: true });
      }
    }

    if (kind === 'skins' && request.method === 'GET') {
      if (id) {
        const skin = await getSkin(id);
        return skin ? json({ skin }) : json({ error: 'Not found' }, 404);
      }
      return json({ skins: await listSkins(url.searchParams.get('all') === '1') });
    }

    if (kind === 'skins' && request.method === 'POST') {
      const body = skinInput.parse(await request.json());
      const existing = body.id ? await getSkin(body.id) : null;
      const skinId = existing?.id ?? crypto.randomUUID();
      const slug =
        existing?.slug ??
        `${(body.slug ?? body.name)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 48) || 'skin'}-${skinId.slice(0, 8)}`;
      const now = new Date().toISOString();
      const record = {
        ...body,
        id: skinId,
        slug,
        authorName: existing?.authorName ?? 'Studio Creator',
        authorId: existing?.authorId ?? 'local-studio',
        salesCount: existing?.salesCount ?? 0,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      } as unknown as SkinRecord;
      return json({ skin: await saveSkin(record) }, 201);
    }

    if (kind === 'skins' && id && (request.method === 'PATCH' || request.method === 'DELETE')) {
      const skin = await getSkin(id);
      if (!skin) return json({ error: 'Not found' }, 404);
      if (request.method === 'DELETE') {
        await deleteSkin(skin.id);
        return json({ deleted: true });
      }
      const body = z
        .object({
          status: z.enum(['draft', 'published']).optional(),
          featured: z.boolean().optional(),
        })
        .parse(await request.json());
      const updated = await updateSkin(skin.id, {
        ...(body.status !== undefined ? { status: body.status } : {}),
        ...(body.featured !== undefined ? { featured: body.featured } : {}),
      });
      return json({ skin: updated });
    }

    if (kind === 'orders') {
      if (request.method === 'GET') {
        return json({ orders: await listOrders() });
      }
      if (request.method === 'POST') {
        const body = z.object({ skinId: z.string() }).parse(await request.json());
        const skin = await getSkin(body.skinId);
        if (!skin || skin.status !== 'published') return json({ error: 'Skin not found' }, 404);
        const order: OrderRecord = {
          id: crypto.randomUUID(),
          skinId: skin.id,
          skinSlug: skin.slug,
          skinName: skin.name,
          buyerUserId: 'local-studio',
          buyerEmail: 'Guest',
          amountCents: skin.priceCents,
          status: skin.priceCents === 0 ? 'unlocked' : 'demo_paid',
          createdAt: new Date().toISOString(),
        };
        return json({ order: await createOrder(order) }, 201);
      }
    }

    return json({ error: 'Not found' }, 404);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return json({ error: 'Please check the design fields and try again.' }, 400);
    }
    console.error('Studio API failed', error);
    return json({ error: 'Could not complete this action. Please try again.' }, 500);
  }
}
