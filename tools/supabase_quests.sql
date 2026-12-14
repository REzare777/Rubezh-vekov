-- «Рубеж веков» — вкладка «Задания» (только мастер).
-- Запуск: Supabase → SQL Editor → New query → вставить ВЕСЬ файл → Run. Повторный запуск безопасен.
-- Что делает: таблица для правок мастера по заданиям (тексты, НПС, звенья, заметки, шкалы).
-- Читать и писать её может только аккаунт с ролью мастера; игроки не получают из неё ничего.

create table if not exists rv_quest (
  k          text primary key,              -- «silnor/sec/obzor», «silnor/npc/koch», «silnor/note/…», «silnor/state»
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table rv_quest enable row level security;

create or replace function rv_quest_touch() returns trigger
language plpgsql as $$ begin new.updated_at := now(); return new; end $$;
drop trigger if exists rv_quest_touch on rv_quest;
create trigger rv_quest_touch before insert or update on rv_quest for each row execute function rv_quest_touch();

drop policy if exists rv_quest_gm on rv_quest;
create policy rv_quest_gm on rv_quest for all using (rv_role() = 'gm') with check (rv_role() = 'gm');

revoke all on rv_quest from anon;
grant select, insert, update, delete on rv_quest to authenticated;
