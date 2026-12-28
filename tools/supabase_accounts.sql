-- «Рубеж веков» — аккаунты игроков (имя + пароль).
-- Запуск: Supabase → SQL Editor → New query → вставить ВЕСЬ файл → Run. Повторный запуск безопасен.
-- Паролей в этом файле нет: при регистрации каждый вводит своё имя, свой пароль
-- и пароль группы (игроков или мастера) — он решает, кем станет аккаунт.
-- После запуска каждый, включая мастера, один раз регистрируется на сайте.
-- Листы героев открывает только владелец и мастер; остальные видят героя во вкладке «Группа» кратко.

create extension if not exists pgcrypto;

-- Аккаунты (пароли хранятся только в виде хэша; таблицу напрямую не видит никто)
create table if not exists rv_players (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  pass text not null,
  role text not null check (role in ('player','gm')),
  created_at timestamptz not null default now()
);
create unique index if not exists rv_players_name on rv_players (lower(name));
alter table rv_players enable row level security;
revoke all on rv_players from anon, authenticated;

-- Какое устройство (браузер) сейчас вошло в какой аккаунт
create table if not exists rv_sessions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  player_id uuid not null references rv_players(id) on delete cascade,
  at timestamptz not null default now()
);
alter table rv_sessions enable row level security;
revoke all on rv_sessions from anon, authenticated;

create or replace function rv_player() returns uuid
language sql stable security definer set search_path = public as $$
  select player_id from rv_sessions where user_id = auth.uid()
$$;

-- Роль теперь берётся только из аккаунта
create or replace function rv_role() returns text
language sql stable security definer set search_path = public as $$
  select p.role from rv_sessions s join rv_players p on p.id = s.player_id where s.user_id = auth.uid()
$$;

-- Герой принадлежит аккаунту
alter table rv_chars add column if not exists player uuid references rv_players(id) on delete set null;
alter table rv_chars alter column player set default rv_player();

create or replace function rv_bind(pid uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into rv_sessions(user_id, player_id) values (auth.uid(), pid)
    on conflict (user_id) do update set player_id = excluded.player_id, at = now();
  -- герои, созданные с этого браузера до аккаунтов, переходят к аккаунту
  update rv_chars set player = pid where player is null and owner = auth.uid();
end $$;

create or replace function rv_register(nm text, pw text, gpw text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare r text; pid uuid;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  nm := btrim(coalesce(nm, ''));
  if length(nm) < 2 or length(nm) > 24 then return json_build_object('err', 'name'); end if;
  if length(coalesce(pw, '')) < 4 then return json_build_object('err', 'pass'); end if;
  select role into r from rv_secrets where hash = crypt(gpw, hash)
    order by case role when 'gm' then 0 else 1 end limit 1;
  if r is null then return json_build_object('err', 'group'); end if;
  if exists (select 1 from rv_players where lower(name) = lower(nm)) then return json_build_object('err', 'taken'); end if;
  insert into rv_players(name, pass, role) values (nm, crypt(pw, gen_salt('bf')), r) returning id into pid;
  perform rv_bind(pid);
  return json_build_object('id', pid, 'name', nm, 'role', r);
end $$;

create or replace function rv_login(nm text, pw text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare p rv_players;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into p from rv_players where lower(name) = lower(btrim(nm)) and pass = crypt(pw, pass);
  if p.id is null then perform pg_sleep(0.5); return json_build_object('err', 'bad'); end if;
  perform rv_bind(p.id);
  return json_build_object('id', p.id, 'name', p.name, 'role', p.role);
end $$;

create or replace function rv_logout() returns void
language sql security definer set search_path = public as $$
  delete from rv_sessions where user_id = auth.uid()
$$;

create or replace function rv_me() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('id', p.id, 'name', p.name, 'role', p.role)
  from rv_sessions s join rv_players p on p.id = s.player_id where s.user_id = auth.uid()
$$;

-- Список аккаунтов (без паролей) — видят только вошедшие
create or replace function rv_players_list() returns table(id uuid, name text, role text)
language sql stable security definer set search_path = public as $$
  select id, name, role from rv_players where rv_role() is not null order by role desc, lower(name)
$$;

-- Мастер передаёт героя аккаунту
create or replace function rv_assign(cid uuid, pid uuid) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if rv_role() is distinct from 'gm' then return false; end if;
  update rv_chars set player = pid where id = cid;
  return found;
end $$;

-- Смена своего пароля
create or replace function rv_passwd(oldp text, newp text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
begin
  if length(coalesce(newp, '')) < 4 then return false; end if;
  update rv_players set pass = crypt(newp, gen_salt('bf'))
    where id = rv_player() and pass = crypt(oldp, pass);
  return found;
end $$;

-- Мастер задаёт игроку новый пароль (если тот забыл)
create or replace function rv_reset(pid uuid, newp text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
begin
  if rv_role() is distinct from 'gm' or length(coalesce(newp, '')) < 4 then return false; end if;
  update rv_players set pass = crypt(newp, gen_salt('bf')) where id = pid;
  return found;
end $$;

-- Сделать свой аккаунт мастерским, введя пароль мастера
create or replace function rv_upgrade(gpw text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
begin
  if rv_player() is null then return false; end if;
  if not exists (select 1 from rv_secrets where role = 'gm' and hash = crypt(gpw, hash)) then return false; end if;
  update rv_players set role = 'gm' where id = rv_player();
  return true;
end $$;
grant execute on function rv_upgrade(text) to authenticated;

-- «Группа»: игроки видят героев друг друга только кратко (имя, народ, карьера, раны, портрет)
create or replace function rv_party() returns table(id uuid, player uuid, pname text, pub jsonb, updated_at timestamptz)
language sql stable security definer set search_path = public as $$
  select c.id, c.player, p.name,
         coalesce(c.data->'pub', '{}'::jsonb) || jsonb_build_object('name', c.data->>'name'),
         c.updated_at
  from rv_chars c left join rv_players p on p.id = c.player
  where rv_role() is not null and not c.archived
    and coalesce((c.data->>'gmOnly')::boolean, false) = false
    and (coalesce((c.data->>'hideParty')::boolean, false) = false or c.player = rv_player() or rv_role() = 'gm')
  order by c.created_at
$$;
grant execute on function rv_party() to authenticated;

-- Старые функции: теперь работают через аккаунт
create or replace function rv_code(cid uuid) returns text
language sql stable security definer set search_path = public as $$
  select claim_code from rv_chars where id = cid and (player = rv_player() or rv_role() = 'gm')
$$;
create or replace function rv_claim(cid uuid, code text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if rv_player() is null then return false; end if;
  update rv_chars set player = rv_player(), owner = auth.uid() where id = cid and claim_code = upper(trim(code));
  return found;
end $$;
-- вход без аккаунта больше не даёт доступа
create or replace function rv_join(pw text) returns text
language sql security definer set search_path = public as $$ select null::text $$;

-- Правила доступа к героям
drop policy if exists rv_chars_read on rv_chars;
create policy rv_chars_read on rv_chars for select using (
  player = rv_player() or rv_role() = 'gm'
);
drop policy if exists rv_chars_insert on rv_chars;
create policy rv_chars_insert on rv_chars for insert with check (
  rv_role() is not null and owner = auth.uid() and player = rv_player()
);
drop policy if exists rv_chars_update on rv_chars;
create policy rv_chars_update on rv_chars for update using (player = rv_player() or rv_role() = 'gm');
drop policy if exists rv_chars_delete on rv_chars;
create policy rv_chars_delete on rv_chars for delete using (player = rv_player() or rv_role() = 'gm');

revoke select on rv_chars from anon, authenticated;
grant select (id, owner, player, data, archived, created_at, updated_at) on rv_chars to authenticated;
grant insert (data) on rv_chars to authenticated;
grant update (data, archived) on rv_chars to authenticated;

revoke all on function rv_bind(uuid) from public, anon, authenticated;
grant execute on function rv_register(text, text, text), rv_login(text, text), rv_logout(), rv_me(),
  rv_players_list(), rv_assign(uuid, uuid), rv_passwd(text, text), rv_reset(uuid, text),
  rv_player(), rv_role(), rv_code(uuid), rv_claim(uuid, text), rv_join(text) to authenticated;
