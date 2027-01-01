import {createFileRoute} from '@tanstack/react-router';
import {queryOptions,useSuspenseQuery} from '@tanstack/react-query';
import {getCatalog} from '@/lib/studio.functions';
import {MarketplaceClient} from '@/components/MarketplaceClient';
import {pageHead} from '@/lib/page-head';
const options=queryOptions({queryKey:['skins'],queryFn:()=>getCatalog()});
export const Route=createFileRoute('/')({head:()=>pageHead('Marketplace','Browse animated GitHub profile skins and remix them in the visual studio.'),loader:({context})=>context.queryClient.ensureQueryData(options),component:Home,errorComponent:({error})=><div className="p-10">Could not load the marketplace. Please refresh.</div>,notFoundComponent:()=> <div>Marketplace not found.</div>});
function Home(){const {data}=useSuspenseQuery(options);return <MarketplaceClient initialSkins={data}/>;}
