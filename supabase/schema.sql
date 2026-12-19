-- Crystal People Lite
-- Run this in the Supabase SQL editor.

create table if not exists public.users (
  id text primary key,
  username text not null unique,
  name text not null,
  role text not null check (role in ('manager', 'employee')),
  title text not null
);

alter table public.users enable row level security;

drop policy if exists "Prototype read users" on public.users;

create policy "Prototype read users"
  on public.users for select
  to anon
  using (true);

insert into public.users (id, username, name, role, title) values
  ('mgr-01', 'manager', 'Ananya Roy', 'manager', 'People Manager'),
  ('emp-01', 'rahul', 'Rahul Das', 'employee', 'Warehouse Supervisor'),
  ('emp-02', 'meera', 'Meera Iyer', 'employee', 'Cold Room Operator'),
  ('emp-03', 'arjun', 'Arjun Sen', 'employee', 'Dispatch Coordinator'),
  ('emp-04', 'fatima', 'Fatima Khan', 'employee', 'Quality Analyst'),
  ('emp-05', 'vikram', 'Vikram Patel', 'employee', 'Inventory Lead'),
  ('emp-06', 'sneha', 'Sneha Ghosh', 'employee', 'HR Coordinator'),
  ('emp-07', 'imran', 'Imran Ali', 'employee', 'Fleet Supervisor'),
  ('emp-08', 'pooja', 'Pooja Sharma', 'employee', 'Accounts Executive'),
  ('emp-09', 'deb', 'Debjit Banerjee', 'employee', 'Maintenance Technician'),
  ('emp-10', 'nisha', 'Nisha Verma', 'employee', 'Shift Lead'),
  ('emp-11', 'karan', 'Karan Malhotra', 'employee', 'Procurement Associate'),
  ('emp-12', 'lina', 'Lina D''Souza', 'employee', 'Customer Operations'),
  ('emp-13', 'sanjay', 'Sanjay Mondal', 'employee', 'Loader'),
  ('emp-14', 'ritu', 'Ritu Agarwal', 'employee', 'Compliance Officer'),
  ('emp-15', 'aditya', 'Aditya Bose', 'employee', 'IT Support'),
  ('emp-16', 'farah', 'Farah Siddiqui', 'employee', 'Documentation Clerk'),
  ('emp-17', 'rohit', 'Rohit Nair', 'employee', 'Safety Officer'),
  ('emp-18', 'kavya', 'Kavya Reddy', 'employee', 'Planning Analyst'),
  ('emp-19', 'manoj', 'Manoj Yadav', 'employee', 'Dock Supervisor'),
  ('emp-20', 'isha', 'Isha Chatterjee', 'employee', 'Training Associate')
on conflict (id) do nothing;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id text not null,
  employee_name text not null,
  manager_name text not null,
  review_month text not null,
  output_quality integer not null check (output_quality between 1 and 5),
  attendance integer not null check (attendance between 1 and 5),
  teamwork integer not null check (teamwork between 1 and 5),
  overall_score numeric(3,1) not null,
  comment text not null,
  created_at timestamptz not null default now(),
  unique (employee_id, review_month)
);

alter table public.reviews enable row level security;

drop policy if exists "Prototype read reviews" on public.reviews;
drop policy if exists "Prototype insert reviews" on public.reviews;
drop policy if exists "Prototype update reviews" on public.reviews;

-- Hardcoded login prototype: the anon key can read and write reviews.
create policy "Prototype read reviews"
  on public.reviews for select
  to anon
  using (true);

create policy "Prototype insert reviews"
  on public.reviews for insert
  to anon
  with check (true);

create policy "Prototype update reviews"
  on public.reviews for update
  to anon
  using (true)
  with check (true);
