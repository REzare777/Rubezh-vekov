-- «Рубеж веков» — персонажи мастера «только для себя».
-- Запуск: Supabase → SQL Editor → New query → вставить ВЕСЬ файл → Run. Повторный запуск безопасен.
-- Что делает: если у персонажа стоит отметка «только мой» (data.gmOnly = true),
-- игроки не получают его из базы вообще — ни в списке, ни прямым запросом.
-- Владелец и мастер видят как раньше.
drop policy if exists rv_chars_read on rv_chars;
create policy rv_chars_read on rv_chars for select using (
  rv_role() is not null
  and (
    coalesce((data->>'gmOnly')::boolean, false) = false
    or owner = auth.uid()
    or rv_role() = 'gm'
  )
);
