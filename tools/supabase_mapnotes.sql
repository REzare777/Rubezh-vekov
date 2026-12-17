-- «Рубеж веков» — пути и масштаб на карте.
-- Запуск: Supabase → SQL Editor → New query → вставить ВЕСЬ файл → Run. Повторный запуск безопасен.
-- Что делает: таблица для сохранённых путей с расстоянием и для масштаба карт.
-- Видят все вошедшие в аккаунт; пути «только мастер» видит только мастер.
-- Сохранять пути может любой аккаунт (видны всем), масштаб и тайные пути — только мастер.

create table if not exists rv_mapnotes (
  id         uuid primary key default gen_random_uuid(),
  map        text not null,
  kind       text not null check (kind in ('route','scale')),
  name       text not null default '',
  vis        text not null default 'all' check (vis in ('all','gm')),
  data       jsonb not null default '{}'::jsonb,
  owner      uuid default rv_player(),
  created_at timestamptz not null default now()
);
alter table rv_mapnotes enable row level security;

drop policy if exists rv_mapnotes_sel on rv_mapnotes;
create policy rv_mapnotes_sel on rv_mapnotes for select
  using ((vis = 'all' and rv_role() is not null) or rv_role() = 'gm');

drop policy if exists rv_mapnotes_ins on rv_mapnotes;
create policy rv_mapnotes_ins on rv_mapnotes for insert
  with check (rv_role() = 'gm' or (rv_role() = 'player' and kind = 'route' and vis = 'all' and owner = rv_player()));

drop policy if exists rv_mapnotes_del on rv_mapnotes;
create policy rv_mapnotes_del on rv_mapnotes for delete
  using (rv_role() = 'gm' or owner = rv_player());

revoke all on rv_mapnotes from anon;
grant select, insert, delete on rv_mapnotes to authenticated;
