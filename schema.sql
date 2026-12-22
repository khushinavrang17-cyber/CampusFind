-- College Lost & Found database schema
-- Run this in your Supabase SQL editor

create table items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  type text not null check (type in ('lost', 'found')),
  location text not null,
  date date not null,
  contact text not null,
  created_at timestamptz default now()
);

-- Row Level Security: public can only select and insert
alter table items enable row level security;

create policy "Public can view items"
  on items for select
  to anon
  using (true);

create policy "Public can insert items"
  on items for insert
  to anon
  with check (true);
