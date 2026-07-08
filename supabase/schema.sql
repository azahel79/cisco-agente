create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  role text default 'Estudiante de redes',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.consultations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  problem text not null,
  category text not null default 'General',
  severity text not null default 'Informativo',
  status text not null default 'Resuelto',
  favorite boolean not null default false,
  solution jsonb not null,
  created_at timestamptz default now()
);

create table if not exists public.search_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  query text not null,
  source text not null default 'historial',
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.consultations enable row level security;
alter table public.search_events enable row level security;

create policy "Users can read own profile"
on public.profiles for select
using (auth.uid() = id);

create policy "Users can update own profile"
on public.profiles for update
using (auth.uid() = id);

create policy "Users can insert own profile"
on public.profiles for insert
with check (auth.uid() = id);

create policy "Users can read own consultations"
on public.consultations for select
using (auth.uid() = user_id);

create policy "Users can insert own consultations"
on public.consultations for insert
with check (auth.uid() = user_id);

create policy "Users can update own consultations"
on public.consultations for update
using (auth.uid() = user_id);

create policy "Users can delete own consultations"
on public.consultations for delete
using (auth.uid() = user_id);

create policy "Users can read own search events"
on public.search_events for select
using (auth.uid() = user_id);

create policy "Users can insert own search events"
on public.search_events for insert
with check (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
