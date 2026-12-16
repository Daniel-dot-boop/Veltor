-- Notificações Web Push do VELTOR. Não altera finance_data nem funções existentes.
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  subscription jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user_id_idx on public.push_subscriptions(user_id);
alter table public.push_subscriptions enable row level security;
drop policy if exists "Users manage own push subscriptions" on public.push_subscriptions;
create policy "Users manage own push subscriptions" on public.push_subscriptions for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.push_subscriptions to authenticated;
create table if not exists public.push_notifications_sent (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  reminder_key text not null,
  reminder_date date not null,
  sent_at timestamptz not null default now(),
  unique(user_id, reminder_key, reminder_date)
);
alter table public.push_notifications_sent enable row level security;
revoke all on public.push_notifications_sent from anon, authenticated;
