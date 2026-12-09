-- «Рубеж веков» — база для персонажей.
-- Запуск: Supabase → SQL Editor → New query → вставить ВЕСЬ файл → Run.
-- Перед запуском замени ДВА пароля в самом низу файла на свои (пароль игроков и пароль мастера).
-- Повторный запуск безопасен: он только обновит пароли и функции.

create extension if not exists pgcrypto;

-- Пароли группы (никому не видны: доступ только у функций ниже)
create table if not exists rv_secrets (
  role text primary key check (role in ('player','gm')),
  hash text not null
);
alter table rv_secrets enable row level security;
revoke all on rv_secrets from anon, authenticated;

-- Участники: каждое устройство входит анонимно и получает роль после пароля
create table if not exists rv_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('player','gm')),
  joined_at timestamptz not null default now()
);
alter table rv_members enable row level security;

-- Персонажи
create table if not exists rv_chars (
  id uuid primary key default gen_random_uuid(),
  owner uuid references auth.users(id) on delete set null default auth.uid(),
  claim_code text not null default upper(substr(encode(gen_random_bytes(6),'hex'),1,8)),
  data jsonb not null default '{}'::jsonb,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table rv_chars enable row level security;

create or replace function rv_role() returns text
language sql stable security definer set search_path = public as $$
  select role from rv_members where user_id = auth.uid()
$$;

-- Вход по паролю: игрок или мастер
create or replace function rv_join(pw text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare r text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select role into r from rv_secrets where hash = crypt(pw, hash)
    order by case role when 'gm' then 0 else 1 end limit 1;
  if r is null then return null; end if;
  insert into rv_members(user_id, role) values (auth.uid(), r)
    on conflict (user_id) do update set role = case when rv_members.role = 'gm' then 'gm' else excluded.role end;
  return (select role from rv_members where user_id = auth.uid());
end $$;

-- Забрать своего персонажа на новое устройство по коду из листа
create or replace function rv_claim(cid uuid, code text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if rv_role() is null then return false; end if;
  update rv_chars set owner = auth.uid() where id = cid and claim_code = upper(trim(code));
  return found;
end $$;

drop policy if exists rv_members_self on rv_members;
create policy rv_members_self on rv_members for select using (user_id = auth.uid() or rv_role() = 'gm');

drop policy if exists rv_chars_read on rv_chars;
create policy rv_chars_read on rv_chars for select using (rv_role() is not null);
drop policy if exists rv_chars_insert on rv_chars;
create policy rv_chars_insert on rv_chars for insert with check (rv_role() is not null and owner = auth.uid());
drop policy if exists rv_chars_update on rv_chars;
create policy rv_chars_update on rv_chars for update using (owner = auth.uid() or rv_role() = 'gm');
drop policy if exists rv_chars_delete on rv_chars;
create policy rv_chars_delete on rv_chars for delete using (owner = auth.uid() or rv_role() = 'gm');

create or replace function rv_touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists rv_chars_touch on rv_chars;
create trigger rv_chars_touch before update on rv_chars for each row execute function rv_touch();

-- код переноса видят только владелец и мастер
create or replace function rv_code(cid uuid) returns text
language sql stable security definer set search_path = public as $$
  select claim_code from rv_chars where id = cid and (owner = auth.uid() or rv_role() = 'gm')
$$;
revoke select on rv_chars from anon, authenticated;
grant select (id, owner, data, archived, created_at, updated_at) on rv_chars to authenticated;
grant insert (data) on rv_chars to authenticated;
grant update (data, archived) on rv_chars to authenticated;
grant delete on rv_chars to authenticated;
grant select on rv_members to authenticated;

grant execute on function rv_join(text), rv_claim(uuid, text), rv_role(), rv_code(uuid) to authenticated;

-- Живые обновления листов у мастера
do $$ begin
  alter publication supabase_realtime add table rv_chars;
exception when duplicate_object then null; end $$;

-- ▼▼▼ ПАРОЛИ: замени текст в кавычках на свои ▼▼▼
insert into rv_secrets(role, hash) values
  ('player', crypt('ПАРОЛЬ_ИГРОКОВ', gen_salt('bf'))),
  ('gm',     crypt('ПАРОЛЬ_МАСТЕРА', gen_salt('bf')))
on conflict (role) do update set hash = excluded.hash;
