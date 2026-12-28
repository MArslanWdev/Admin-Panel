grant usage on schema public to anon, authenticated;
grant all privileges on table public.users to anon, authenticated;

grant usage, select on all sequences in schema public to anon, authenticated;
alter default privileges in schema public grant all privileges on tables to anon, authenticated;

insert into storage.buckets (id, name, public)
values ('user-profiles', 'user-profiles', true)
on conflict (id) do update set public = true;

alter table public.users enable row level security;

drop policy if exists "Dashboard can read users" on public.users;
create policy "Dashboard can read users"
  on public.users for select
  to anon, authenticated
  using (true);

drop policy if exists "Dashboard can insert users" on public.users;
create policy "Dashboard can insert users"
  on public.users for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Dashboard can update users" on public.users;
create policy "Dashboard can update users"
  on public.users for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Dashboard can delete users" on public.users;
create policy "Dashboard can delete users"
  on public.users for delete
  to anon, authenticated
  using (true);

drop policy if exists "Public read user profile images" on storage.objects;
create policy "Public read user profile images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'user-profiles');

drop policy if exists "Dashboard can upload user profile images" on storage.objects;
create policy "Dashboard can upload user profile images"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'user-profiles');

drop policy if exists "Dashboard can update user profile images" on storage.objects;
create policy "Dashboard can update user profile images"
  on storage.objects for update
  to anon, authenticated
  using (bucket_id = 'user-profiles')
  with check (bucket_id = 'user-profiles');

drop policy if exists "Dashboard can delete user profile images" on storage.objects;
create policy "Dashboard can delete user profile images"
  on storage.objects for delete
  to anon, authenticated
  using (bucket_id = 'user-profiles');

notify pgrst, 'reload schema';
