-- Run once in Supabase: SQL Editor -> New query -> paste -> Run
create table if not exists briefs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  scenario text not null,
  model text,
  facts jsonb,
  brief jsonb,
  trail jsonb
);
create index if not exists briefs_scenario_created on briefs (scenario, created_at desc);

create table if not exists feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  brief_id uuid references briefs(id) on delete cascade,
  rating smallint check (rating in (-1, 1)),
  section text
);

-- Lock both tables: only the server (service role key) can read or write.
alter table briefs enable row level security;
alter table feedback enable row level security;
