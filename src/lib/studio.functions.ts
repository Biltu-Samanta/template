import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

export const getCatalog = createServerFn({ method: 'GET' }).handler(async () => {
  const { listSkins } = await import('./store.server');
  return listSkins();
});

export const getBuilder = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ skin: z.string().optional(), username: z.string().optional() }))
  .handler(async ({ data }) => {
    const { getSkin, listSkins } = await import('./store.server');
    const { fetchGitHubProfile } = await import('./github.server');
    const skin = (data.skin ? await getSkin(data.skin) : null) ?? (await listSkins())[0];
    if (!skin) throw new Error('No skin available');
    return { skin, stats: await fetchGitHubProfile(data.username ?? 'Biltu-Samanta') };
  });

export const getDetail = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ slug: z.string(), username: z.string().optional() }))
  .handler(async ({ data }) => {
    const { getSkin } = await import('./store.server');
    const { fetchGitHubProfile } = await import('./github.server');
    const skin = await getSkin(data.slug);
    return skin ? { skin, stats: await fetchGitHubProfile(data.username ?? 'Biltu-Samanta') } : null;
  });

export const getDashboard = createServerFn({ method: 'GET' }).handler(async () => {
  const { listSkins, listOrders } = await import('./store.server');
  return { skins: await listSkins(true), orders: await listOrders() };
});
