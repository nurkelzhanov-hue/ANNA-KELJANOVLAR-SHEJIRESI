-- =====================================================================
-- SHEJIRE — Supabase bazası (bir ret SQL Editor-de Run basıń)
-- Admin: nurkelzhanov@gmail.com (email tastıyıqlanǵan bolıwı shárt)
-- =====================================================================

-- ---------- Kestelер ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text not null default '',
  tg_id bigint unique,
  tg_username text not null default '',
  meta jsonb not null default '{}'::jsonb,    -- avatar, pin, kiriw tariyxı
  prefs jsonb not null default '{}'::jsonb,   -- sazlawlar
  blocked boolean not null default false,
  created_at timestamptz not null default now(),
  last_login timestamptz
);

create table if not exists public.trees (
  id text primary key,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null default '',
  data jsonb not null default '{}'::jsonb,    -- people, photos, events, sources, log ...
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tree_members (
  tree_id text not null references public.trees(id) on delete cascade,
  key text not null,                          -- email | @username | tg:ID
  role text not null check (role in ('view','add','edit')),
  added_at timestamptz not null default now(),
  primary key (tree_id, key)
);

-- Hár adamǵa (kartochkaǵa) bólek ruxsat: usı adam tek óz kartochkasın ózgertedi
create table if not exists public.person_grants (
  tree_id text not null references public.trees(id) on delete cascade,
  person_id text not null,
  key text not null,
  granted_by uuid references public.profiles(id) on delete set null,
  added_at timestamptz not null default now(),
  primary key (tree_id, person_id, key)
);

create table if not exists public.images (
  id text primary key,
  tree_id text references public.trees(id) on delete cascade,  -- null = profil súwreti
  owner_id uuid not null references public.profiles(id) on delete cascade,
  data text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.notifs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  data jsonb not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists trees_owner_idx on public.trees(owner_id);
create index if not exists images_tree_idx on public.images(tree_id);
create index if not exists grants_key_idx on public.person_grants(key);
create index if not exists members_key_idx on public.tree_members(key);

-- ---------- Járdemshi funkciyalar ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public, auth as $$
  select exists (
    select 1 from auth.users u
    where u.id = auth.uid()
      and lower(u.email) = 'nurkelzhanov@gmail.com'
      and u.email_confirmed_at is not null
  );
$$;

create or replace function public.is_blocked() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select blocked from profiles where id = auth.uid()), true);
$$;

create or replace function public.my_keys() returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_remove(array[
    nullif(lower(p.email), ''),
    case when p.tg_username <> '' then '@' || lower(p.tg_username) end,
    case when p.tg_id is not null then 'tg:' || p.tg_id::text end
  ], null), '{}')
  from profiles p where p.id = auth.uid();
$$;

create or replace function public.norm_key(k text) returns text
language sql immutable as $$
  select case
    when lower(trim(k)) ~ '^[0-9]+$' then 'tg:' || lower(trim(k))
    else lower(trim(k)) end;
$$;

-- Meniń rolim: owner | edit | add | view | self | null
create or replace function public.tree_role(tid text) returns text
language plpgsql stable security definer set search_path = public as $$
declare r text; own uuid;
begin
  if auth.uid() is null or is_blocked() then return null; end if;
  if is_admin() then return 'owner'; end if;
  select owner_id into own from trees where id = tid;
  if own is null then return null; end if;
  if own = auth.uid() then return 'owner'; end if;
  select role into r from tree_members where tree_id = tid and key = any(my_keys())
    order by case role when 'edit' then 1 when 'add' then 2 else 3 end limit 1;
  if r is not null then return r; end if;
  if exists (select 1 from person_grants where tree_id = tid and key = any(my_keys())) then return 'self'; end if;
  return null;
end $$;

-- Jańa akkaunt -> profil
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, name, email)
  values (new.id,
          coalesce(nullif(new.raw_user_meta_data->>'name', ''), split_part(coalesce(new.email, ''), '@', 1)),
          case when new.email like '%@telegram.shejire.example' then '' else lower(coalesce(new.email, '')) end)
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Email ózgergende profil de ózgeredi (tek tastıyıqlanǵannan keyin)
create or replace function public.sync_user_email() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update profiles set email = case when new.email like '%@telegram.shejire.example' then '' else lower(coalesce(new.email, '')) end
  where id = new.id;
  return new;
end $$;
drop trigger if exists on_auth_user_email on auth.users;
create trigger on_auth_user_email after update of email on auth.users
  for each row when (old.email is distinct from new.email) execute function public.sync_user_email();

-- ---------- RLS ----------
alter table public.profiles enable row level security;
alter table public.trees enable row level security;
alter table public.tree_members enable row level security;
alter table public.person_grants enable row level security;
alter table public.images enable row level security;
alter table public.notifs enable row level security;

drop policy if exists profiles_sel on public.profiles;
create policy profiles_sel on public.profiles for select using (id = auth.uid() or is_admin());
drop policy if exists profiles_upd on public.profiles;
create policy profiles_upd on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
-- paydalanıwshı tek usı baǵanalardı ózgerte aladı (blocked, tg_id h.t.b. emes!)
revoke update on public.profiles from authenticated, anon;
grant update (name, meta, prefs, last_login) on public.profiles to authenticated;

drop policy if exists trees_sel on public.trees;
create policy trees_sel on public.trees for select using (tree_role(id) is not null);
drop policy if exists trees_ins on public.trees;
create policy trees_ins on public.trees for insert with check (owner_id = auth.uid() and not is_blocked());
drop policy if exists trees_upd on public.trees;
create policy trees_upd on public.trees for update
  using (tree_role(id) in ('owner','edit','add')) with check (tree_role(id) in ('owner','edit','add'));
drop policy if exists trees_del on public.trees;
create policy trees_del on public.trees for delete using (tree_role(id) = 'owner');
revoke update on public.trees from authenticated, anon;
grant update (name, data, updated_at) on public.trees to authenticated;

-- tree_members / person_grants: tek RPC arqalı (tuwrıdan jazıw joq)
drop policy if exists members_sel on public.tree_members;
create policy members_sel on public.tree_members for select using (tree_role(tree_id) in ('owner','edit'));
drop policy if exists grants_sel on public.person_grants;
create policy grants_sel on public.person_grants for select using (
  tree_role(tree_id) in ('owner','edit') or key = any(my_keys()) or granted_by = auth.uid());

drop policy if exists images_sel on public.images;
create policy images_sel on public.images for select using (
  (tree_id is null and (owner_id = auth.uid() or is_admin())) or (tree_id is not null and tree_role(tree_id) is not null));
drop policy if exists images_ins on public.images;
create policy images_ins on public.images for insert with check (
  owner_id = auth.uid() and not is_blocked() and (tree_id is null or tree_role(tree_id) in ('owner','edit','add','self')));
drop policy if exists images_del on public.images;
create policy images_del on public.images for delete using (
  owner_id = auth.uid() or (tree_id is not null and tree_role(tree_id) in ('owner','edit')));

drop policy if exists notifs_sel on public.notifs;
create policy notifs_sel on public.notifs for select using (user_id = auth.uid());
drop policy if exists notifs_upd on public.notifs;
create policy notifs_upd on public.notifs for update using (user_id = auth.uid());
drop policy if exists notifs_del on public.notifs;
create policy notifs_del on public.notifs for delete using (user_id = auth.uid());
revoke update on public.notifs from authenticated, anon;
grant update (read) on public.notifs to authenticated;

-- ---------- RPC: meniń shejirelerim ----------
create or replace function public.get_my_trees()
returns table (id text, owner_id uuid, name text, data jsonb, created_at timestamptz, updated_at timestamptz, role text, my_persons text[])
language sql stable security definer set search_path = public as $$
  with k as (select my_keys() as keys, auth.uid() as uid)
  select t.id, t.owner_id, t.name, t.data, t.created_at, t.updated_at,
    case
      when t.owner_id = k.uid then 'owner'
      else coalesce(
        (select m.role from tree_members m where m.tree_id = t.id and m.key = any(k.keys)
          order by case m.role when 'edit' then 1 when 'add' then 2 else 3 end limit 1), 'self') end,
    coalesce((select array_agg(g.person_id) from person_grants g where g.tree_id = t.id and g.key = any(k.keys)), '{}')
  from trees t, k
  where not is_blocked() and (
    t.owner_id = k.uid
    or exists (select 1 from tree_members m where m.tree_id = t.id and m.key = any(k.keys))
    or exists (select 1 from person_grants g where g.tree_id = t.id and g.key = any(k.keys)));
$$;

-- Ruxsat dizimi (iyesi/redaktor: hámmesi; qalǵanlar: tek óz bergenleri)
create or replace function public.get_tree_access(p_tree text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r text := tree_role(p_tree); is_full boolean;
begin
  if r is null then return jsonb_build_object('members','[]'::jsonb,'grants','[]'::jsonb); end if;
  is_full := r in ('owner','edit');
  return jsonb_build_object(
    'members', case when is_full then coalesce((select jsonb_agg(jsonb_build_object('key', key, 'role', role, 'addedAt', (extract(epoch from added_at)*1000)::bigint)) from tree_members where tree_id = p_tree), '[]') else '[]'::jsonb end,
    'grants', coalesce((select jsonb_agg(jsonb_build_object('personId', person_id, 'key', key, 'by', granted_by, 'mine', granted_by = auth.uid(), 'addedAt', (extract(epoch from added_at)*1000)::bigint))
        from person_grants where tree_id = p_tree and (is_full or granted_by = auth.uid() or key = any(my_keys()))), '[]'));
end $$;

-- ---------- RPC: shejireni bólisiw (tek iyesi / admin / redaktor emes) ----------
create or replace function public.share_tree(p_tree text, p_key text, p_role text)
returns void language plpgsql security definer set search_path = public as $$
declare k text := norm_key(p_key); tname text; target uuid;
begin
  if tree_role(p_tree) <> 'owner' then raise exception 'Ruxsat joq'; end if;
  if p_role not in ('view','add','edit') then raise exception 'Ruxsat túri nadurıs'; end if;
  if k !~ '^(@[a-z0-9_]{3,}|tg:[0-9]+|[^@\s]+@[^@\s]+\.[^@\s]{2,})$' then raise exception 'Email, @username yamasa Telegram ID jazıń'; end if;
  insert into tree_members(tree_id, key, role) values (p_tree, k, p_role)
    on conflict (tree_id, key) do update set role = excluded.role;
  select name into tname from trees where id = p_tree;
  select id into target from profiles where norm_key(email) = k or '@' || lower(tg_username) = k or 'tg:' || tg_id::text = k limit 1;
  if target is not null then
    insert into notifs(user_id, data) values (target, jsonb_build_object('kind','share','title','«' || tname || '» shejiresine ruxsat berildi','text','Ruxsat: ' || p_role,'tree',p_tree,'at',(extract(epoch from now())*1000)::bigint));
  end if;
end $$;

create or replace function public.unshare_tree(p_tree text, p_key text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if tree_role(p_tree) <> 'owner' then raise exception 'Ruxsat joq'; end if;
  delete from tree_members where tree_id = p_tree and key = norm_key(p_key);
end $$;

-- ---------- Adam kartochkasına ruxsat: iyesi/redaktor hámme adamǵa;
-- ruxsatlı adam tek óz kartochkasına hám jaqın tuwısqanlarına (ata-ana, joldas, aǵa-ini, bala) ----------
create or replace function public.person_in_reach(p_tree text, p_target text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare people jsonb; g record; x jsonb; tgt jsonb;
begin
  select data->'people' into people from trees where id = p_tree;
  tgt := people -> p_target;
  if tgt is null then return false; end if;
  for g in select person_id from person_grants where tree_id = p_tree and key = any(my_keys()) loop
    if g.person_id = p_target then return true; end if;
    x := people -> g.person_id;
    if x is null then continue; end if;
    if coalesce(x->>'fatherId','') = p_target or coalesce(x->>'motherId','') = p_target then return true; end if;           -- ata-anası
    if coalesce(tgt->>'fatherId','') = g.person_id or coalesce(tgt->>'motherId','') = g.person_id then return true; end if;  -- balası
    if jsonb_typeof(x->'spouses') = 'array' and (x->'spouses') @> to_jsonb(p_target) then return true; end if;               -- joldası
    if coalesce(x->>'fatherId','') <> '' and x->>'fatherId' = tgt->>'fatherId' then return true; end if;                      -- aǵa-ini
    if coalesce(x->>'motherId','') <> '' and x->>'motherId' = tgt->>'motherId' then return true; end if;
  end loop;
  return false;
end $$;

create or replace function public.set_person_access(p_tree text, p_person text, p_key text, p_on boolean)
returns void language plpgsql security definer set search_path = public as $$
declare r text := tree_role(p_tree); k text := norm_key(p_key); pname text; tname text; target uuid; ok boolean;
begin
  if r is null then raise exception 'Ruxsat joq'; end if;
  if not exists (select 1 from trees where id = p_tree and data->'people' ? p_person) then raise exception 'Adam tabılmadı'; end if;
  ok := r in ('owner','edit') or person_in_reach(p_tree, p_person);
  if not p_on then
    -- alıp taslaw: iyesi/redaktor yamasa ruxsattı ózi bergen adam
    if r in ('owner','edit') or exists (select 1 from person_grants where tree_id = p_tree and person_id = p_person and key = k and granted_by = auth.uid()) then
      delete from person_grants where tree_id = p_tree and person_id = p_person and key = k;
      return;
    end if;
    raise exception 'Ruxsat joq';
  end if;
  if not ok then raise exception 'Siz tek óz jaqın tuwısqanlarıńızǵa ruxsat bere alasız'; end if;
  if k !~ '^(@[a-z0-9_]{3,}|tg:[0-9]+|[^@\s]+@[^@\s]+\.[^@\s]{2,})$' then raise exception 'Email, @username yamasa Telegram ID jazıń'; end if;
  insert into person_grants(tree_id, person_id, key, granted_by) values (p_tree, p_person, k, auth.uid())
    on conflict (tree_id, person_id, key) do nothing;
  select name, data->'people'->p_person->>'first' into tname, pname from trees where id = p_tree;
  select id into target from profiles where norm_key(email) = k or '@' || lower(tg_username) = k or 'tg:' || tg_id::text = k limit 1;
  if target is not null then
    insert into notifs(user_id, data) values (target, jsonb_build_object('kind','share','title','«' || tname || '» shejiresinde ' || coalesce(pname,'') || ' kartochkasın toltırıwǵa ruxsat berildi','text','Óz maǵlıwmatıńızdı kirgize alasız','tree',p_tree,'person',p_person,'at',(extract(epoch from now())*1000)::bigint));
  end if;
end $$;

-- ---------- Óz kartochkasın ózgertiw (tek ruxsat etilgen maydanlar) ----------
create or replace function public.update_own_person(p_tree text, p_person text, p_patch jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r text := tree_role(p_tree); clean jsonb; res jsonb;
begin
  if r is null then raise exception 'Ruxsat joq'; end if;
  if r not in ('owner','edit') and not exists (select 1 from person_grants where tree_id = p_tree and person_id = p_person and key = any(my_keys())) then
    raise exception 'Bul kartochkanı ózgertiwge ruxsat joq';
  end if;
  select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) into clean
  from jsonb_each(p_patch) e
  where e.key in ('first','last','middle','photo','birth','death','dead','place','deathPlace','ruw','job','bio','extra');
  update trees set data = jsonb_set(data, array['people', p_person], (data->'people'->p_person) || clean), updated_at = now()
   where id = p_tree and data->'people' ? p_person
  returning data->'people'->p_person into res;
  if res is null then raise exception 'Adam tabılmadı'; end if;
  return res;
end $$;

-- ---------- ADMIN ----------
create or replace function public.admin_overview() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Tek admin ushın'; end if;
  return jsonb_build_object(
    'users', coalesce((select jsonb_agg(jsonb_build_object(
        'id', p.id, 'name', p.name, 'email', p.email, 'tgId', p.tg_id, 'tgUsername', p.tg_username,
        'blocked', p.blocked, 'createdAt', p.created_at, 'lastLogin', p.last_login,
        'trees', (select count(*) from trees t where t.owner_id = p.id)) order by p.created_at desc) from profiles p), '[]'),
    'trees', coalesce((select jsonb_agg(jsonb_build_object(
        'id', t.id, 'name', t.name, 'ownerId', t.owner_id, 'owner', p.name, 'updatedAt', t.updated_at,
        'people', (select count(*) from jsonb_object_keys(coalesce(t.data->'people','{}'::jsonb))),
        'members', (select count(*) from tree_members m where m.tree_id = t.id),
        'grants', (select count(*) from person_grants g where g.tree_id = t.id)) order by t.updated_at desc)
      from trees t join profiles p on p.id = t.owner_id), '[]'));
end $$;

create or replace function public.admin_set_blocked(p_user uuid, p_blocked boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Tek admin ushın'; end if;
  if p_user = auth.uid() then raise exception 'Ózińizdi bloklay almaysız'; end if;
  update profiles set blocked = p_blocked where id = p_user;
end $$;

create or replace function public.admin_delete_user(p_user uuid) returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if not is_admin() then raise exception 'Tek admin ushın'; end if;
  if p_user = auth.uid() then raise exception 'Ózińizdi óshire almaysız'; end if;
  delete from auth.users where id = p_user;   -- profil, shejireler, súwretler cascade
end $$;

create or replace function public.admin_set_owner(p_tree text, p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Tek admin ushın'; end if;
  update trees set owner_id = p_user where id = p_tree;
end $$;


create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'Kiriń'; end if;
  if is_admin() then raise exception 'Admin akkaunttı óshirilmeydi'; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- RPC-larǵa tek kirgen paydalanıwshılar shaqıra aladı
revoke all on function public.get_my_trees(), public.get_tree_access(text), public.share_tree(text,text,text),
  public.unshare_tree(text,text), public.set_person_access(text,text,text,boolean), public.update_own_person(text,text,jsonb),
  public.admin_overview(), public.admin_set_blocked(uuid,boolean), public.admin_delete_user(uuid), public.admin_set_owner(text,uuid),
  public.person_in_reach(text,text), public.delete_my_account() from public, anon;
grant execute on function public.get_my_trees(), public.get_tree_access(text), public.share_tree(text,text,text),
  public.unshare_tree(text,text), public.set_person_access(text,text,text,boolean), public.update_own_person(text,text,jsonb),
  public.admin_overview(), public.admin_set_blocked(uuid,boolean), public.admin_delete_user(uuid), public.admin_set_owner(text,uuid),
  public.person_in_reach(text,text), public.delete_my_account() to authenticated;
