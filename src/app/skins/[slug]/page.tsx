import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { fetchGitHubProfile } from "@/lib/github";
import { getSkinBySlugOrId } from "@/lib/store";
import { SkinDetailClient } from "@/components/SkinDetailClient";

async function DetailLoader({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ username?: string }>;
}) {
  await connection();
  const { slug } = await params;
  const sp = await searchParams;
  const skin = await getSkinBySlugOrId(slug);
  if (!skin) notFound();
  const stats = await fetchGitHubProfile(sp.username || "Biltu-Samanta");
  return <SkinDetailClient skin={skin} initialStats={stats} />;
}

export default function SkinDetailPage(props: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ username?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center font-mono text-sm text-emerald-400">
          Rendering live skin preview…
        </div>
      }
    >
      <DetailLoader params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}
