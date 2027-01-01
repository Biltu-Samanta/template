import { Suspense } from "react";
import { connection } from "next/server";
import { fetchGitHubProfile } from "@/lib/github";
import { getSkinBySlugOrId, listSkins } from "@/lib/store";
import { SkinBuilder } from "@/components/builder/SkinBuilder";

async function BuilderLoader({ searchParams }: { searchParams: Promise<{ skin?: string; username?: string }> }) {
  await connection();
  const sp = await searchParams;
  const slug = sp.skin;
  const username = sp.username || "Biltu-Samanta";
  const all = await listSkins(true);
  const target = (slug ? await getSkinBySlugOrId(slug) : null) || all[0];
  const stats = await fetchGitHubProfile(username);
  return <SkinBuilder initialSkin={target} initialStats={stats} isNew={!slug} />;
}

export default function BuilderPage({
  searchParams,
}: {
  searchParams: Promise<{ skin?: string; username?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex h-[calc(100vh-4rem)] items-center justify-center font-mono text-sm text-emerald-400">
          Loading GitSkin Studio Canvas…
        </div>
      }
    >
      <BuilderLoader searchParams={searchParams} />
    </Suspense>
  );
}
