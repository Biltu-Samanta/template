import { createFileRoute } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { getDashboard } from '@/lib/studio.functions';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';
import { pageHead } from '@/lib/page-head';

const options = queryOptions({ queryKey: ['dashboard'], queryFn: () => getDashboard() });

export const Route = createFileRoute('/admin')({
  head: () => pageHead('Dashboard', 'Manage your GitSkin designs and unlock history.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(options),
  component: Dashboard,
  errorComponent: () => <div className="p-10">Could not load the dashboard. Please refresh.</div>,
  notFoundComponent: () => <div>Dashboard not found.</div>,
});

function Dashboard() {
  const { data } = useSuspenseQuery(options);
  return <AdminDashboardClient initialSkins={data.skins} initialOrders={data.orders} />;
}
