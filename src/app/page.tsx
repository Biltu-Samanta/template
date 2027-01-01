import { Suspense } from "react";
import { connection } from "next/server";
import { listSkins } from "@/lib/store";
import { MarketplaceClient } from "@/components/MarketplaceClient";

async function MarketplaceLoader() {
  await connection();
  const skins = await listSkins(false);
  return <MarketplaceClient initialSkins={skins} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center font-mono text-sm text-emerald-400">
          Loading GitSkin Marketplace…
        </div>
      }
    >
      <MarketplaceLoader />
    </Suspense>
  );
}
