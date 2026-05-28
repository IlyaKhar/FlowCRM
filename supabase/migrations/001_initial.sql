-- Профили пользователей (связь с auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  company text,
  created_at timestamptz not null default now()
);

-- Клиенты CRM
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  email text,
  phone text,
  company text,
  created_at timestamptz not null default now()
);

-- Лиды / сделки
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  client_id uuid references public.clients (id) on delete set null,
  title text not null,
  status text not null default 'new' check (status in ('new', 'contact', 'proposal', 'won', 'lost')),
  amount numeric(12, 2) default 0,
  progress smallint not null default 0 check (progress between 0 and 7),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  created_at timestamptz not null default now()
);

-- Задачи
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  lead_id uuid references public.leads (id) on delete set null,
  title text not null,
  completed boolean not null default false,
  due_date date,
  created_at timestamptz not null default now()
);

-- Лента активности
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  activity_type text not null,
  message text not null,
  meta jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_clients_user on public.clients (user_id);
create index if not exists idx_leads_user on public.leads (user_id);
create index if not exists idx_tasks_user on public.tasks (user_id);
create index if not exists idx_activities_user on public.activities (user_id desc);

-- Автосоздание профиля при регистрации
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.leads enable row level security;
alter table public.tasks enable row level security;
alter table public.activities enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

create policy "clients_all_own" on public.clients for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "leads_all_own" on public.leads for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "tasks_all_own" on public.tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "activities_all_own" on public.activities for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Демо-данные для нового пользователя
create or replace function public.seed_demo_data()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  cid uuid;
begin
  if uid is null then return; end if;
  if exists (select 1 from public.leads where user_id = uid limit 1) then return; end if;

  insert into public.clients (user_id, name, email, company)
  values (uid, 'ООО «Вектор»', 'hello@vector.ru', '+7 900 000-00-01', 'Вектор')
  returning id into cid;

  insert into public.leads (user_id, client_id, title, status, amount, progress, priority) values
    (uid, cid, 'Поставка оборудования', 'proposal', 450000, 5, 'high'),
    (uid, null, 'Подписка SaaS', 'contact', 89000, 3, 'medium'),
    (uid, null, 'Консалтинг Q2', 'new', 120000, 1, 'low');

  insert into public.tasks (user_id, title, completed, due_date) values
    (uid, 'Позвонить клиенту', false, current_date + 1),
    (uid, 'Отправить КП', false, current_date + 3),
    (uid, 'Согласовать договор', true, current_date - 1);

  insert into public.activities (user_id, activity_type, message) values
    (uid, 'lead', 'Создан лид «Поставка оборудования»'),
    (uid, 'task', 'Задача «Отправить КП» добавлена'),
    (uid, 'win', 'Сделка «Консалтинг Q1» закрыта успешно');
end;
$$;

grant execute on function public.seed_demo_data() to authenticated;
