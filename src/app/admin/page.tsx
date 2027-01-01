import { Suspense } from "react";
import { connection } from "next/server";
import { getSafeSession } from "@/lib/auth";
import { listOrders, listSkins } from "@/lib/store";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

async function AdminLoader() {
  await connection();
  const [skins, orders, session] = await Promise.all([
    listSkins(true),
    listOrders(),
    getSafeSession(),
  ]);
  return (
    <AdminDashboardClient
      initialSkins={skins}
      initialOrders={orders}
      clerkConfigured={session.configured}
      isSignedIn={session.isAuthenticated}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center font-mono text-sm text-emerald-400">
          Loading Admin Dashboard…
        </div>
      }
    >
      <AdminLoader />
    </Suspense>
  );
}
