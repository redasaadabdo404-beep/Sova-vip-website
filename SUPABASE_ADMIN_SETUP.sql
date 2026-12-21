-- Replace ADMIN_USER_UUID with the UUID from Supabase Authentication > Users.
alter table public.products enable row level security;
drop policy if exists "Public can read active SOVA products" on public.products;
create policy "Public can read active SOVA products" on public.products for select to anon, authenticated using (active = true);
drop policy if exists "SOVA admin manages products" on public.products;
create policy "SOVA admin manages products" on public.products for all to authenticated
using (auth.uid() = 'ADMIN_USER_UUID'::uuid) with check (auth.uid() = 'ADMIN_USER_UUID'::uuid);
-- Create a PUBLIC bucket named product-images in Storage dashboard.
drop policy if exists "SOVA admin uploads product images" on storage.objects;
create policy "SOVA admin uploads product images" on storage.objects for insert to authenticated
with check (bucket_id = 'product-images' and auth.uid() = 'ADMIN_USER_UUID'::uuid);
drop policy if exists "SOVA admin updates product images" on storage.objects;
create policy "SOVA admin updates product images" on storage.objects for update to authenticated
using (bucket_id = 'product-images' and auth.uid() = 'ADMIN_USER_UUID'::uuid)
with check (bucket_id = 'product-images' and auth.uid() = 'ADMIN_USER_UUID'::uuid);
drop policy if exists "SOVA admin deletes product images" on storage.objects;
create policy "SOVA admin deletes product images" on storage.objects for delete to authenticated
using (bucket_id = 'product-images' and auth.uid() = 'ADMIN_USER_UUID'::uuid);
