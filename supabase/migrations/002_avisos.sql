-- MJ-20/21: aplicar manualmente tras revisar; no programa envíos todavía.
create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  garden_id uuid not null,
  user_id uuid not null default auth.uid(),
  endpoint text not null unique check (length(endpoint) < 4096),
  keys jsonb not null check (keys ? 'p256dh' and keys ? 'auth'),
  last_sent_date date,
  foreign key (garden_id, user_id) references public.garden_members(garden_id,user_id) on delete cascade
);
alter table public.push_subscriptions enable row level security;
grant all on public.push_subscriptions to service_role;
revoke all on public.push_subscriptions from anon, authenticated;
grant select, delete on public.push_subscriptions to authenticated;
grant insert (garden_id,user_id,endpoint,keys) on public.push_subscriptions to authenticated;
grant update (garden_id,user_id,endpoint,keys) on public.push_subscriptions to authenticated;
create policy push_own on public.push_subscriptions for all to authenticated
  using (user_id = auth.uid() and public.is_member(garden_id))
  with check (user_id = auth.uid() and public.is_member(garden_id));
-- Reserva atómica: evita dos ejecuciones simultáneas para el mismo dispositivo/día.
create function public.claim_daily_push(s uuid, d date) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update public.push_subscriptions set last_sent_date = d
    where id = s and (last_sent_date is null or last_sent_date < d);
  return found;
end $$;
revoke all on function public.claim_daily_push(uuid,date) from public, anon, authenticated;
grant execute on function public.claim_daily_push(uuid,date) to service_role;
