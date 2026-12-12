-- Staff dashboard: S-Bux and store data next to each player account.
-- Run once in the Supabase SQL editor (safe to run again).

-- One row per player: wallet balance, S-Bux bought with money, S-Bux spent in the store, items owned.
create or replace function public.admin_player_sbux()
returns table (user_id uuid, balance int, bought int, spent int, items int)
language sql stable security definer set search_path = public as $$
  select p.id,
         coalesce(w.balance, 0)::int,
         coalesce((select sum(l.amount) from public.sbux_ledger l where l.user_id = p.id and l.reason = 'purchase'), 0)::int,
         coalesce((select sum(b.price_paid) from public.purchases b where b.user_id = p.id), 0)::int,
         (select count(*) from public.purchases b where b.user_id = p.id)::int
  from public.profiles p
  left join public.wallets w on w.user_id = p.id
  where public.is_staff();
$$;
revoke all on function public.admin_player_sbux() from public, anon;
grant execute on function public.admin_player_sbux() to authenticated;

-- Full detail for one player: owned items and the latest S-Bux history.
create or replace function public.admin_player_detail(p_user uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_staff() then raise exception 'staff only'; end if;
  return jsonb_build_object(
    'balance', coalesce((select balance from public.wallets where user_id = p_user), 0),
    'items', coalesce((select jsonb_agg(jsonb_build_object('name', i.name, 'emoji', i.emoji, 'price', b.price_paid, 'at', b.created_at) order by b.created_at desc)
                       from public.purchases b join public.store_items i on i.id = b.item_id where b.user_id = p_user), '[]'::jsonb),
    'history', coalesce((select jsonb_agg(jsonb_build_object('amount', h.amount, 'reason', h.reason, 'at', h.created_at) order by h.created_at desc)
                         from (select amount, reason, created_at from public.sbux_ledger
                               where user_id = p_user order by created_at desc limit 20) h), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.admin_player_detail(uuid) from public, anon;
grant execute on function public.admin_player_detail(uuid) to authenticated;
