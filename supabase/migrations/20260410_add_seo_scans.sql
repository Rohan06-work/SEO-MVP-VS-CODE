-- Adds persistent SEO scan history for website audits, SEO checker, and AI-readiness scans.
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

alter table seo_scans enable row level security;

create policy "Users can view own seo scans" on seo_scans
  for select using (auth.uid() = user_id);

create policy "Users can insert own seo scans" on seo_scans
  for insert with check (auth.uid() = user_id);
