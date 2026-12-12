-- «Рубеж веков» — общий календарь кампании.
-- Запуск: Supabase → SQL Editor → New query → вставить ВЕСЬ файл → Run. Повторный запуск безопасен.
-- Паролей здесь нет — ничего менять не нужно.

create table if not exists rv_cal (
  id uuid primary key default gen_random_uuid(),
  owner uuid references auth.users(id) on delete set null default auth.uid(),
  kind text not null default 'ev' check (kind in ('ev','today')),
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table rv_cal enable row level security;

-- видимость отметки: sc = all (все), me (только автор), gm (автор и мастер)
drop policy if exists rv_cal_read on rv_cal;
create policy rv_cal_read on rv_cal for select using (
  rv_role() is not null and (
    kind = 'today' or coalesce(data->>'sc','all') = 'all' or owner = auth.uid()
    or (rv_role() = 'gm' and data->>'sc' = 'gm')));
drop policy if exists rv_cal_insert on rv_cal;
create policy rv_cal_insert on rv_cal for insert with check (
  rv_role() is not null and owner = auth.uid() and (kind = 'ev' or rv_role() = 'gm'));
drop policy if exists rv_cal_update on rv_cal;
create policy rv_cal_update on rv_cal for update using (owner = auth.uid() or rv_role() = 'gm');
drop policy if exists rv_cal_delete on rv_cal;
create policy rv_cal_delete on rv_cal for delete using (owner = auth.uid() or rv_role() = 'gm');

drop trigger if exists rv_cal_touch on rv_cal;
create trigger rv_cal_touch before update on rv_cal for each row execute function rv_touch();

revoke all on rv_cal from anon;
grant select, insert, update, delete on rv_cal to authenticated;

do $$ begin
  alter publication supabase_realtime add table rv_cal;
exception when duplicate_object then null; end $$;
