import { z } from 'zod';
import {sessionClient,listSkins,getSkin,listOrders,skinFromRow} from './store.server';
import {fetchGitHubProfile} from './github.server';
import {compileSceneSvg} from './scene-compiler';
import {compileBlockSvg,compileFullSkinSvg} from './svg-compiler';
import type {SkinRecord} from '@/types/skin';
import type {Json} from '@/integrations/supabase/types';
const skinInput=z.object({id:z.string().optional(),name:z.string().trim().min(1).max(100),slug:z.string().optional(),tagline:z.string().max(500).optional(),category:z.enum(['Terminal','Studio','Hardware','Minimal','Custom']).default('Custom'),priceCents:z.number().int().min(0).max(1000000).default(0),status:z.enum(['draft','published']).default('draft'),featured:z.boolean().default(false),layoutMode:z.enum(['free','stack']).default('free'),theme:z.object({}).passthrough(),blocks:z.array(z.object({}).passthrough()).max(200),scene:z.object({}).passthrough().optional()});
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function handleStudioApi(request:Request){
 try{
 const url=new URL(request.url),path=url.pathname.split('/').filter(Boolean).slice(1),kind=path[0],id=path[1];
 if(kind==='github'&&id&&request.method==='GET')return json(await fetchGitHubProfile(id));
 if(kind==='render'&&request.method==='GET'){
 const skin=await getSkin(url.searchParams.get('slug')??'cyber-console',request);if(!skin)return json({error:'Skin not found'},404);
 const stats=await fetchGitHubProfile(url.searchParams.get('username')??'Biltu-Samanta');const blockId=url.searchParams.get('block'),mode=url.searchParams.get('mode')==='light'?'light':'dark';
 const block=skin.blocks.find(b=>b.id===blockId||b.type===blockId);const svg=skin.scene&&(!blockId||blockId==='scene')?compileSceneSvg(skin.scene,stats,{title:skin.name}):block?compileBlockSvg(block,skin.theme,stats,mode):compileFullSkinSvg(skin,stats,mode);
 return new Response(svg,{headers:{'Content-Type':'image/svg+xml; charset=utf-8','Cache-Control':'public, max-age=60','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; img-src data: https:; sandbox"}});
 }
 const {client,userId,isAdmin}=await sessionClient(request);
 if(kind==='skins'&&request.method==='GET'){if(id){const skin=await getSkin(id,request);return skin?json({skin}):json({error:'Not found'},404);}return json({skins:await listSkins(url.searchParams.get('all')==='1',request)});}
 if(!userId)return json({error:'Please sign in to save designs or unlock skins.'},401);
 if(kind==='drafts'){
 const draftId=id??'new';
 if(request.method==='GET'){const {data,error}=await client.from('editor_drafts').select('document').eq('id',draftId).eq('user_id',userId).maybeSingle();if(error)throw error;return json({draft:data?.document??null});}
 if(request.method==='PUT'){const body=z.object({name:z.string().max(100),scene:z.object({}).passthrough()}).parse(await request.json());const {error}=await client.from('editor_drafts').upsert({id:draftId,user_id:userId,document:body as NonNullable<Json>,updated_at:new Date().toISOString()});if(error)throw error;return json({saved:true});}
 }
 if(kind==='skins'&&request.method==='POST'){
 const body=skinInput.parse(await request.json());const existing=body.id?await getSkin(body.id,request):null;
 if(existing&&existing.authorId!==userId&&!isAdmin)return json({error:'You can only edit your own skins. Remix it as a new design.'},403);
 const skinId=existing?.id??crypto.randomUUID();const slug=existing?.slug??`${(body.slug??body.name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48)||'skin'}-${skinId.slice(0,8)}`;
 const document={...body,authorName:existing?.authorName??'Studio Creator'};
 const {data,error}=await client.from('skins').upsert({id:skinId,slug,name:body.name,status:body.status,author_id:existing?.authorId??userId,price_cents:body.priceCents,featured:isAdmin?body.featured:existing?.featured??false,sales_count:existing?.salesCount??0,document:document as unknown as NonNullable<Json>,updated_at:new Date().toISOString()}).select().single();if(error)throw error;return json({skin:skinFromRow(data)},201);
 }
 if(kind==='skins'&&id&&(request.method==='PATCH'||request.method==='DELETE')){
 const skin=await getSkin(id,request);if(!skin)return json({error:'Not found'},404);if(skin.authorId!==userId&&!isAdmin)return json({error:'Only the owner or an administrator can change this skin.'},403);
 if(request.method==='DELETE'){const {error}=await client.from('skins').delete().eq('id',skin.id);if(error)throw error;return json({deleted:true});}
 const body=z.object({status:z.enum(['draft','published']).optional(),featured:z.boolean().optional()}).parse(await request.json());if(body.featured!==undefined&&!isAdmin)return json({error:'Only administrators can feature skins.'},403);
 const {data,error}=await client.from('skins').update({...(body.status!==undefined?{status:body.status}:{}),...(body.featured!==undefined?{featured:body.featured}:{}),updated_at:new Date().toISOString()}).eq('id',skin.id).select().single();if(error)throw error;return json({skin:skinFromRow(data)});
 }
 if(kind==='orders'){
 if(request.method==='GET')return json({orders:await listOrders(request)});
 if(request.method==='POST'){const body=z.object({skinId:z.string()}).parse(await request.json());const skin=await getSkin(body.skinId,request);if(!skin||skin.status!=='published')return json({error:'Skin not found'},404);const order={skinId:skin.id,skinSlug:skin.slug,skinName:skin.name,buyerUserId:userId,buyerEmail:'Signed-in creator',amountCents:skin.priceCents,status:skin.priceCents===0?'unlocked':'demo_paid'};const {data,error}=await client.from('orders').insert({skin_id:skin.id,buyer_user_id:userId,document:order}).select().single();if(error)throw error;return json({order:{...order,id:data.id,createdAt:data.created_at}},201);}
 }
 return json({error:'Not found'},404);
 }catch(error){if(error instanceof z.ZodError)return json({error:'Please check the design fields and try again.'},400);console.error('Studio API failed',error);return json({error:'Could not complete this action. Please try again.'},500);}
}
