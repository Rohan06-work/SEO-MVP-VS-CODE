-- Supabase schema for AI SEO Content Factory MVP

-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Custom users table for additional user data (auth.users is handled by Supabase)
create table if not exists users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text default 'user',
  created_at timestamptz default now()
);

create table if not exists plans (
  id text primary key,
  stripe_price_id text,
  name text not null,
  monthly_cluster_limit int not null,
  monthly_outline_limit int not null,
  monthly_article_limit int not null
);

create table if not exists subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade,
  stripe_subscription_id text not null unique,
  plan_id text references plans(id),
  status text not null,
  current_period_end timestamptz,
  created_at timestamptz default now()
);

create table if not exists projects (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  seed_topic text not null,
  created_at timestamptz default now()
);

create table if not exists keyword_clusters (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid references projects(id) on delete cascade,
  primary_keyword text not null,
  secondary_keywords text[] not null,
  intent text not null,
  suggested_title text not null,
  created_at timestamptz default now()
);

create type article_status as enum ('outline_generated', 'article_generated');

create table if not exists articles (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid references projects(id) on delete cascade,
  cluster_id uuid references keyword_clusters(id) on delete cascade,
  keyword text not null,
  title text not null,
  meta_description text not null,
  outline jsonb not null,
  faq jsonb not null,
  content text,
  status article_status not null default 'outline_generated',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists internal_links (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid references projects(id) on delete cascade,
  source_article_id uuid references articles(id) on delete cascade,
  target_article_id uuid references articles(id) on delete cascade,
  anchor_text text not null,
  created_at timestamptz default now()
);

create table if not exists usage_records (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade,
  type text not null,
  count int not null default 0,
  period_start date not null,
  created_at timestamptz default now()
);

create table if not exists seo_scans (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  scan_type text not null,
  target_url text not null,
  score int not null default 0,
  issues_count int not null default 0,
  result jsonb not null default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Simple todos table for testing
create table if not exists todos (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  completed boolean default false,
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table users enable row level security;
alter table subscriptions enable row level security;
alter table projects enable row level security;
alter table keyword_clusters enable row level security;
alter table articles enable row level security;
alter table internal_links enable row level security;
alter table usage_records enable row level security;
alter table seo_scans enable row level security;
alter table todos enable row level security;

-- RLS Policies

-- Users can only access their own user record
create policy "Users can view own user data" on users
  for select using (auth.uid() = id);

create policy "Users can update own user data" on users
  for update using (auth.uid() = id);

-- Subscriptions policies
create policy "Users can view own subscriptions" on subscriptions
  for select using (auth.uid() = user_id);

create policy "Users can insert own subscriptions" on subscriptions
  for insert with check (auth.uid() = user_id);

create policy "Users can update own subscriptions" on subscriptions
  for update using (auth.uid() = user_id);

-- Projects policies
create policy "Users can view own projects" on projects
  for select using (auth.uid() = user_id);

create policy "Users can insert own projects" on projects
  for insert with check (auth.uid() = user_id);

create policy "Users can update own projects" on projects
  for update using (auth.uid() = user_id);

create policy "Users can delete own projects" on projects
  for delete using (auth.uid() = user_id);

-- Keyword clusters policies (through project ownership)
create policy "Users can view keyword clusters for own projects" on keyword_clusters
  for select using (
    exists (
      select 1 from projects
      where projects.id = keyword_clusters.project_id
      and projects.user_id = auth.uid()
    )
  );

create policy "Users can insert keyword clusters for own projects" on keyword_clusters
  for insert with check (
    exists (
      select 1 from projects
      where projects.id = keyword_clusters.project_id
      and projects.user_id = auth.uid()
    )
  );

create policy "Users can update keyword clusters for own projects" on keyword_clusters
  for update using (
    exists (
      select 1 from projects
      where projects.id = keyword_clusters.project_id
      and projects.user_id = auth.uid()
    )
  );

create policy "Users can delete keyword clusters for own projects" on keyword_clusters
  for delete using (
    exists (
      select 1 from projects
      where projects.id = keyword_clusters.project_id
      and projects.user_id = auth.uid()
    )
  );

-- Articles policies (through project ownership)
create policy "Users can view articles for own projects" on articles
  for select using (
    exists (
      select 1 from projects
      where projects.id = articles.project_id
      and projects.user_id = auth.uid()
    )
  );

create policy "Users can insert articles for own projects" on articles
  for insert with check (
    exists (
      select 1 from projects
      where projects.id = articles.project_id
      and projects.user_id = auth.uid()
    )
  );

create policy "Users can update articles for own projects" on articles
  for update using (
    exists (
      select 1 from projects
      where projects.id = articles.project_id
      and projects.user_id = auth.uid()
    )
  );

create policy "Users can delete articles for own projects" on articles
  for delete using (
    exists (
      select 1 from projects
      where projects.id = articles.project_id
      and projects.user_id = auth.uid()
    )
  );

-- Internal links policies (through project ownership)
create policy "Users can view internal links for own projects" on internal_links
  for select using (
    exists (
      select 1 from projects
      where projects.id = internal_links.project_id
      and projects.user_id = auth.uid()
    )
  );

create policy "Users can insert internal links for own projects" on internal_links
  for insert with check (
    exists (
      select 1 from projects
      where projects.id = internal_links.project_id
      and projects.user_id = auth.uid()
    )
  );

create policy "Users can update internal links for own projects" on internal_links
  for update using (
    exists (
      select 1 from projects
      where projects.id = internal_links.project_id
      and projects.user_id = auth.uid()
    )
  );

create policy "Users can delete internal links for own projects" on internal_links
  for delete using (
    exists (
      select 1 from projects
      where projects.id = internal_links.project_id
      and projects.user_id = auth.uid()
    )
  );

-- Usage records policies
create policy "Users can view own usage records" on usage_records
  for select using (auth.uid() = user_id);

create policy "Users can insert own usage records" on usage_records
  for insert with check (auth.uid() = user_id);

create policy "Users can view own seo scans" on seo_scans
  for select using (auth.uid() = user_id);

create policy "Users can insert own seo scans" on seo_scans
  for insert with check (auth.uid() = user_id);

-- Todos policies (for testing)
create policy "Users can view own todos" on todos
  for select using (auth.uid() = user_id);

create policy "Users can insert own todos" on todos
  for insert with check (auth.uid() = user_id);

create policy "Users can update own todos" on todos
  for update using (auth.uid() = user_id);

create policy "Users can delete own todos" on todos
  for delete using (auth.uid() = user_id);
