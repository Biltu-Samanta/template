import { createClient } from '@supabase/supabase-js';
import { getRequest } from '@tanstack/react-start/server';
import type { Database } from '@/integrations/supabase/types';
import type { SkinRecord, OrderRecord } from '@/types/skin';
export async function sessionClient(request?: Request) {
 const req=request ?? getRequest();
 const token=req.headers.get('authorization')?.replace(/^Bearer /,'');
 const key=process.env['SUPABASE_PUBLISHABLE_KEY']!;
 const client=createClient<Database>(process.env['SUPABASE_URL']!,key,{global:{headers:{apikey:key,...(token?{Authorization:`Bearer ${token}`}:{})},fetch:(input,init)=>{const headers=new Headers(init?.headers);headers.set('apikey',key);if(headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');return fetch(input,{...init,headers})}},auth:{persistSession:false,autoRefreshToken:false}});
 let userId:string|null=null;
 if(token){const {data,error}=await client.auth.getClaims(token);if(!error&&data?.claims.sub)userId=data.claims.sub;}
 let isAdmin=false;
 if(userId){const {data}=await client.rpc('has_role',{_user_id:userId,_role:'admin'});isAdmin=data===true;}
 return {client,userId,isAdmin};
}
export function skinFromRow(row: Database['public']['Tables']['skins']['Row']):SkinRecord {
 return {...row.document as unknown as SkinRecord,id:row.id,slug:row.slug,name:row.name,status:row.status as SkinRecord['status'],featured:row.featured,priceCents:row.price_cents,salesCount:row.sales_count,authorId:row.author_id??'studio',createdAt:row.created_at,updatedAt:row.updated_at};
}
export async function listSkins(all=false,request?:Request){const {client}=await sessionClient(request);let q=client.from('skins').select('*').order('created_at',{ascending:false}).order('id');if(!all)q=q.eq('status','published');const {data,error}=await q.limit(100);if(error)throw error;return (data??[]).map(skinFromRow);}
export async function getSkin(identifier:string,request?:Request){const {client}=await sessionClient(request);const {data,error}=await client.from('skins').select('*').or(`id.eq.${identifier.replace(/[^\w-]/g,'')},slug.eq.${identifier.replace(/[^\w-]/g,'')}`).limit(1).maybeSingle();if(error)throw error;return data?skinFromRow(data):null;}
export async function listOrders(request?:Request):Promise<OrderRecord[]>{const {client,userId}=await sessionClient(request);if(!userId)return [];const {data,error}=await client.from('orders').select('*').order('created_at',{ascending:false}).limit(100);if(error)throw error;return (data??[]).map(r=>({...r.document as unknown as OrderRecord,id:r.id,createdAt:r.created_at}));}
