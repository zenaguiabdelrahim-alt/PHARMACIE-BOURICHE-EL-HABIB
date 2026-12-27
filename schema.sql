-- Run in Supabase SQL Editor. Then create a Storage bucket named product-images.
create extension if not exists pgcrypto;
create table if not exists public.products (
 id uuid primary key default gen_random_uuid(),
 name_ar text not null, name_fr text not null,
 description_ar text, description_fr text,
 price numeric(12,2) not null check(price >= 0),
 category text not null, image_url text,
 active boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(),
 customer_name text not null, phone text not null,
 delivery_method text not null check(delivery_method in ('pickup','delivery')),
 address text, items jsonb not null,
 total numeric(12,2) not null check(total >= 0),
 status text not null default 'new' check(status in ('new','confirmed','ready','completed','cancelled')),
 created_at timestamptz not null default now()
);
alter table public.products enable row level security;
alter table public.orders enable row level security;
-- Public can read active products only.
drop policy if exists "Public read active products" on public.products;
create policy "Public read active products" on public.products for select using (active = true);
-- Admin authenticated account may manage products and view/manage orders.
drop policy if exists "Admin manage products" on public.products;
create policy "Admin manage products" on public.products for all to authenticated
using ((auth.jwt()->>'email') = 'Zenaguiabdelrahim@gmail.com')
with check ((auth.jwt()->>'email') = 'Zenaguiabdelrahim@gmail.com');
drop policy if exists "Admin manage orders" on public.orders;
create policy "Admin manage orders" on public.orders for all to authenticated
using ((auth.jwt()->>'email') = 'Zenaguiabdelrahim@gmail.com')
with check ((auth.jwt()->>'email') = 'Zenaguiabdelrahim@gmail.com');
-- Anonymous order submission: limit exposed fields and grant insert only.
drop policy if exists "Public submit order" on public.orders;
create policy "Public submit order" on public.orders for insert to anon
with check (status = 'new' and total >= 0 and length(customer_name) between 2 and 100 and length(phone) between 6 and 30);
grant select on public.products to anon, authenticated;
grant insert on public.orders to anon;
grant select, update, delete, insert on public.products to authenticated;
grant select, update, delete, insert on public.orders to authenticated;
-- Storage bucket product-images: set Public bucket ON in Storage settings.
-- Storage policies: authenticated admin can upload/update/delete; public can view.
insert into storage.buckets (id,name,public) values ('product-images','product-images',true)
on conflict (id) do update set public=true;
drop policy if exists "Public view product images" on storage.objects;
create policy "Public view product images" on storage.objects for select using (bucket_id='product-images');
drop policy if exists "Admin upload product images" on storage.objects;
create policy "Admin upload product images" on storage.objects for insert to authenticated
with check (bucket_id='product-images' and (auth.jwt()->>'email')='Zenaguiabdelrahim@gmail.com');
drop policy if exists "Admin update product images" on storage.objects;
create policy "Admin update product images" on storage.objects for update to authenticated
using (bucket_id='product-images' and (auth.jwt()->>'email')='Zenaguiabdelrahim@gmail.com');
drop policy if exists "Admin delete product images" on storage.objects;
create policy "Admin delete product images" on storage.objects for delete to authenticated
using (bucket_id='product-images' and (auth.jwt()->>'email')='Zenaguiabdelrahim@gmail.com');