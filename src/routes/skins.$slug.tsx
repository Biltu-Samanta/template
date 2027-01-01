import {createFileRoute,notFound} from '@tanstack/react-router';
import {queryOptions,useSuspenseQuery} from '@tanstack/react-query';
import {z} from 'zod';
import {getDetail} from '@/lib/studio.functions';
import {SkinDetailClient} from '@/components/SkinDetailClient';
import {pageHead} from '@/lib/page-head';
const schema=z.object({username:z.string().optional()});
const options=(slug:string,username?:string)=>queryOptions({queryKey:['skin',slug,username],queryFn:async()=>{const result=await getDetail({data:{slug,...(username?{username}:{})}});if(!result)throw notFound();return result;}});
export const Route=createFileRoute('/skins/$slug')({validateSearch:schema,loaderDeps:({search})=>search,head:()=>pageHead('Skin Preview','Preview and export a GitHub profile skin with your public GitHub statistics.'),loader:({context,params,deps})=>context.queryClient.ensureQueryData(options(params.slug,deps.username)),component:Detail,errorComponent:()=> <div className="p-10">Could not load the skin. Please refresh.</div>,notFoundComponent:()=> <div className="p-10">This skin does not exist or is private.</div>});
function Detail(){const {slug}=Route.useParams();const {username}=Route.useSearch();const {data}=useSuspenseQuery(options(slug,username));return <SkinDetailClient skin={data.skin} initialStats={data.stats}/>;}
