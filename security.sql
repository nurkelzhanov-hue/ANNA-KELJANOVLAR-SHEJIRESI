-- =====================================================================
-- SHEJIRE — QÁWIPSIZLIK QOSÍMSHASÍ  (schema.sql dan KEYIN bir ret Run basıń)
-- Qaytalap júrgizse boladı (idempotent).
-- =====================================================================

-- 1) Admin email boyınsha emes, akkaunt ID si boyınsha anıqlanadı.
--    (Email arqalı tosınnan admin bolıp alıw múmkin emes.)
create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.app_admins enable row level security;     -- siyasat joq = hesh kim tuwrıdan oqıy almaydı
revoke all on public.app_admins from anon, authenticated;
insert into public.app_admins(user_id)
  select id from auth.users where lower(email) = 'nurkelzhanov@gmail.com' and email_confirmed_at is not null
  on conflict do nothing;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from app_admins where user_id = auth.uid());
$$;

-- 2) Jalǵan «Telegram» emaillar menen dizimnen ótiwdi toqtatıw
--    (basqa adam Telegram akkauntına aldınan jaylasıp alıwı múmkin edi)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.email like '%@telegram.shejire.example' and coalesce(new.raw_app_meta_data->>'tg', '') <> '1' then
    raise exception 'Bul email ruxsat etilmeydi';
  end if;
  insert into profiles (id, name, email)
  values (new.id,
          left(coalesce(nullif(new.raw_user_meta_data->>'name', ''), split_part(coalesce(new.email, ''), '@', 1)), 120),
          case when new.email like '%@telegram.shejire.example' then '' else lower(coalesce(new.email, '')) end)
  on conflict (id) do nothing;
  return new;
end $$;

-- 3) Maǵlıwmat kólemi hám túrin sheklew
alter table public.images drop constraint if exists images_data_chk;
alter table public.images add constraint images_data_chk
  check (left(data, 30) ~ '^data:image/(jpeg|png|webp|gif);base64,' and length(data) <= 2500000) not valid;
alter table public.trees drop constraint if exists trees_size_chk;
alter table public.trees add constraint trees_size_chk
  check (pg_column_size(data) <= 6000000 and length(name) <= 200) not valid;
alter table public.profiles drop constraint if exists profiles_size_chk;
alter table public.profiles add constraint profiles_size_chk
  check (length(name) <= 120 and pg_column_size(meta) <= 20000 and pg_column_size(prefs) <= 20000) not valid;
alter table public.notifs drop constraint if exists notifs_size_chk;
alter table public.notifs add constraint notifs_size_chk check (pg_column_size(data) <= 4000) not valid;

-- 4) Kvotalar: bir adam sistemanı «toltırıp» taslamasın
create or replace function public.enforce_quota() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if is_admin() then return new; end if;
  if tg_table_name = 'trees' then
    select count(*) into n from trees where owner_id = new.owner_id;
    if n >= 30 then raise exception 'Shejire sanı sheklewge jetti'; end if;
  elsif tg_table_name = 'images' then
    select count(*) into n from images where owner_id = new.owner_id;
    if n >= 1500 then raise exception 'Súwret sanı sheklewge jetti'; end if;
  elsif tg_table_name = 'tree_members' then
    select count(*) into n from tree_members where tree_id = new.tree_id;
    if n >= 100 then raise exception 'Bir shejirege 100 den artıq paydalanıwshı qosıp bolmaydı'; end if;
  elsif tg_table_name = 'person_grants' then
    select count(*) into n from person_grants where tree_id = new.tree_id;
    if n >= 600 then raise exception 'Kartochka ruxsatları sheklewge jetti'; end if;
  end if;
  return new;
end $$;
drop trigger if exists q_trees on public.trees;
create trigger q_trees before insert on public.trees for each row execute function public.enforce_quota();
drop trigger if exists q_images on public.images;
create trigger q_images before insert on public.images for each row execute function public.enforce_quota();
drop trigger if exists q_members on public.tree_members;
create trigger q_members before insert on public.tree_members for each row execute function public.enforce_quota();
drop trigger if exists q_grants on public.person_grants;
create trigger q_grants before insert on public.person_grants for each row execute function public.enforce_quota();

-- Habarlandırıwlar: bir paydalanıwshıǵa eń kóbi 200 (kóbeyip ketpesin, spam bolmasın)
create or replace function public.trim_notifs() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from notifs where user_id = new.user_id and id in (
    select id from notifs where user_id = new.user_id order by created_at desc offset 200);
  return null;
end $$;
drop trigger if exists t_trim_notifs on public.notifs;
create trigger t_trim_notifs after insert on public.notifs for each row execute function public.trim_notifs();

-- 5) Járdemshi funkciyalar tek kirgen paydalanıwshılarǵa
revoke all on function public.is_admin(), public.is_blocked(), public.my_keys(), public.tree_role(text), public.norm_key(text) from public, anon;
grant execute on function public.is_admin(), public.is_blocked(), public.my_keys(), public.tree_role(text), public.norm_key(text) to authenticated;

-- 6) Háreketler jurnalı (audit): kim, qashan, ne islegen. Tek admin kóredi.
create table if not exists public.audit_log (
  id bigserial primary key,
  at timestamptz not null default now(),
  uid uuid,
  action text not null,
  target text,
  detail jsonb not null default '{}'::jsonb
);
alter table public.audit_log enable row level security;
revoke all on public.audit_log from anon, authenticated;

create or replace function public.audit_tg() returns trigger
language plpgsql security definer set search_path = public as $$
declare r jsonb; o jsonb;
begin
  if tg_op in ('INSERT', 'UPDATE') then r := to_jsonb(new); end if;
  if tg_op in ('DELETE', 'UPDATE') then o := to_jsonb(old); end if;
  if tg_table_name = 'trees' and tg_op = 'DELETE' then
    insert into audit_log(uid, action, target, detail) values (auth.uid(), 'shejire óshirildi', o->>'id', jsonb_build_object('name', o->>'name', 'owner', o->>'owner_id'));
  elsif tg_table_name = 'tree_members' then
    insert into audit_log(uid, action, target, detail) values (auth.uid(), case tg_op when 'INSERT' then 'ruxsat berildi' else 'ruxsat alındı' end,
      coalesce(r->>'tree_id', o->>'tree_id'), jsonb_build_object('key', coalesce(r->>'key', o->>'key'), 'role', coalesce(r->>'role', o->>'role')));
  elsif tg_table_name = 'person_grants' then
    insert into audit_log(uid, action, target, detail) values (auth.uid(), case tg_op when 'INSERT' then 'kartochka ruxsatı berildi' else 'kartochka ruxsatı alındı' end,
      coalesce(r->>'tree_id', o->>'tree_id'), jsonb_build_object('person', coalesce(r->>'person_id', o->>'person_id'), 'key', coalesce(r->>'key', o->>'key')));
  elsif tg_table_name = 'profiles' and tg_op = 'UPDATE' and (r->>'blocked') is distinct from (o->>'blocked') then
    insert into audit_log(uid, action, target, detail) values (auth.uid(), case when (r->>'blocked')::boolean then 'bloklandı' else 'blok alındı' end, r->>'id', jsonb_build_object('name', r->>'name'));
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
drop trigger if exists a_trees on public.trees;
create trigger a_trees after delete on public.trees for each row execute function public.audit_tg();
drop trigger if exists a_members on public.tree_members;
create trigger a_members after insert or delete on public.tree_members for each row execute function public.audit_tg();
drop trigger if exists a_grants on public.person_grants;
create trigger a_grants after insert or delete on public.person_grants for each row execute function public.audit_tg();
drop trigger if exists a_profiles on public.profiles;
create trigger a_profiles after update on public.profiles for each row execute function public.audit_tg();

create or replace function public.admin_audit(p_limit int default 80) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Tek admin ushın'; end if;
  return coalesce((select jsonb_agg(x) from (
    select a.id, a.at, a.action, a.target, a.detail, coalesce(p.name, '—') as who
    from audit_log a left join profiles p on p.id = a.uid order by a.id desc limit least(greatest(p_limit, 1), 300)) x), '[]'::jsonb);
end $$;
revoke all on function public.admin_audit(int) from public, anon;
grant execute on function public.admin_audit(int) to authenticated;

-- Bir ret tekseriw: eski jazıwlar da sheklewge sáykes pe?
-- (qáte shıqsa, sol jazıwdı admin qolda tuwrılaydı; bul jazıw hesh nárseni buzbaydı)
do $$ begin
  begin alter table public.images validate constraint images_data_chk; exception when others then raise notice 'images: eski jazıwlar sheklewge sáykes emes'; end;
  begin alter table public.trees validate constraint trees_size_chk; exception when others then raise notice 'trees: eski jazıwlar sheklewge sáykes emes'; end;
  begin alter table public.profiles validate constraint profiles_size_chk; exception when others then raise notice 'profiles: eski jazıwlar sheklewge sáykes emes'; end;
  begin alter table public.notifs validate constraint notifs_size_chk; exception when others then raise notice 'notifs: eski jazıwlar sheklewge sáykes emes'; end;
end $$;
