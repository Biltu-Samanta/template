-- Free-tier Supabase Postgres schema for production Vercel deployment
-- Run this inside Supabase SQL Editor when switching src/lib/store.ts from JSON to Postgres.

create table if not exists public.skins (
  id text primary key,
  slug text unique not null,
  name text not null,
  tagline text not null default '',
  category text not null default 'Custom',
  price_cents integer not null default 0,
  status text not null default 'draft' check (status in ('published', 'draft')),
  featured boolean not null default false,
  author_name text not null,
  author_id text not null,
  sales_count integer not null default 0,
  layout_mode text not null default 'stack' check (layout_mode in ('stack', 'free')),
  theme jsonb not null,
  blocks jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  skin_id text not null references public.skins(id) on delete cascade,
  skin_slug text not null,
  skin_name text not null,
  buyer_user_id text not null,
  buyer_email text not null,
  amount_cents integer not null default 0,
  status text not null default 'unlocked',
  created_at timestamptz not null default now()
);

create index if not exists idx_skins_status on public.skins(status);
create index if not exists idx_orders_buyer on public.orders(buyer_user_id);

alter table public.skins enable row level security;
alter table public.orders enable row level security;

create policy "Public can read published skins"
  on public.skins for select
  using (status = 'published');
