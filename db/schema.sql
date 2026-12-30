-- Soussa Fresh Market app: what the admin panel changes and every shopper's phone reads.
-- Applied to the Supabase project the app's config.js points to. Run it once on a new project.

-- The whole shop (sections, products, the L.L rate and the market's settings) is one document in one row.
-- "stamp" counts the saves: a save names the stamp it started from, so two admins cannot silently overwrite each other.
create table public.shop (
  id    text primary key check (id = 'live'),
  doc   jsonb not null check (jsonb_typeof(doc) = 'object' and octet_length(doc::text) < 600000),
  stamp bigint not null default 1
);

create function public.shop_bump() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.id := old.id;
  new.stamp := old.stamp + 1;
  return new;
end $$;

create trigger shop_bump before update on public.shop
for each row execute function public.shop_bump();

-- The one row. The admin panel fills it: "Put the sample shop back" on the Market screen.
insert into public.shop (id, doc) values ('live', '{}'::jsonb);

alter table public.shop enable row level security;
revoke all on public.shop from anon, authenticated;
grant select, update on public.shop to anon, authenticated;

create policy "anyone reads the shop" on public.shop
for select to anon, authenticated using (true);

-- OPEN DEMO: there is no sign-in, so anyone who has the admin link can change the shop,
-- including the WhatsApp number that orders are sent to.
-- To close it before real shoppers use the app, all three are needed:
--   1. a sign-in in admin.html (Supabase Auth), with live.js sending the signed-in person's token;
--   2. a list of who is an admin, for example a table public.shop_admins (user_id uuid primary key);
--   3. both "open demo" rules rewritten for "to authenticated" only, with
--      (select auth.uid()) in (select user_id from public.shop_admins) added to their checks.
-- "to authenticated" alone is NOT enough: while sign-ups are open, anyone can make an account.
create policy "open demo: anyone edits the shop" on public.shop
for update to anon, authenticated using (id = 'live') with check (id = 'live');

-- Product pictures the admin uploads: small pictures only, under the plain names live.js gives them,
-- never listed, replaced or removed from outside.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pictures', 'pictures', true, 307200, array['image/webp', 'image/jpeg', 'image/png']);

create policy "open demo: anyone adds a picture" on storage.objects
for insert to anon, authenticated
with check (bucket_id = 'pictures' and name ~ '^[a-z0-9]+-[a-z0-9]+\.(webp|jpg|png)$');
