-- Игрок может скрыть своего героя от группы (галочка на карточке героя).
-- Скрытого героя видят только владелец и мастер.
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
