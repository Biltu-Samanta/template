import {createFileRoute} from '@tanstack/react-router';
import {queryOptions,useSuspenseQuery} from '@tanstack/react-query';
import {z} from 'zod';
import {getBuilder} from '@/lib/studio.functions';
import {ProEditor} from '@/components/builder/ProEditor';
import {pageHead} from '@/lib/page-head';
const schema=z.object({skin:z.string().optional(),username:z.string().optional()});
const options=(data:z.infer<typeof schema>)=>queryOptions({queryKey:['builder',data],queryFn:()=>getBuilder({data})});
export const Route=createFileRoute('/builder')({validateSearch:schema,loaderDeps:({search})=>search,head:()=>pageHead('Visual Builder','Design, remix, and export animated GitHub profile SVG skins.'),loader:({context,deps})=>context.queryClient.ensureQueryData(options(deps)),component:Builder,errorComponent:()=> <div className="p-10">Could not open the editor. Please refresh.</div>,notFoundComponent:()=> <div>Design not found.</div>});
function Builder(){const search=Route.useSearch();const {data}=useSuspenseQuery(options(search));return <ProEditor key={search.skin??'new'} initialSkin={data.skin} initialStats={data.stats} isNew={true}/>;}
