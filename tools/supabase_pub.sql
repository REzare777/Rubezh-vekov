-- «Рубеж веков» — то, что мастер открыл игрокам (сейчас — наступившие события Хроники).
-- Запуск: Supabase → SQL Editor → New query → вставить ВЕСЬ файл → Run. Повторный запуск безопасен.
-- Читать может любой вошедший аккаунт, писать — только мастер. Сайт заполняет таблицу сам,
-- когда мастер открывает Хронику: туда попадают события, дата которых уже наступила в календаре кампании.

create table if not exists rv_pub (
  k          text primary key,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table rv_pub enable row level security;

drop policy if exists rv_pub_sel on rv_pub;
create policy rv_pub_sel on rv_pub for select using (rv_role() is not null);
drop policy if exists rv_pub_gm on rv_pub;
create policy rv_pub_gm on rv_pub for all using (rv_role() = 'gm') with check (rv_role() = 'gm');

revoke all on rv_pub from anon;
grant select, insert, update, delete on rv_pub to authenticated;
