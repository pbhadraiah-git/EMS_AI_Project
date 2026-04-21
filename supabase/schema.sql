create extension if not exists pgcrypto;

create sequence if not exists employee_id_sequence
start with 1
increment by 1
no minvalue
no maxvalue
cache 1;

create or replace function public.generate_employee_id()
returns text
language sql
as $$
  select 'US' || lpad(nextval('public.employee_id_sequence')::text, 4, '0');
$$;

create table if not exists employees (
    employee_id varchar(16) primary key default public.generate_employee_id(),
    first_name varchar not null,
    last_name varchar not null,
    email varchar unique,
    mobile_number varchar not null,
    phone_number varchar,
    address_line1 varchar not null,
    address_line2 varchar,
    city varchar not null,
    state varchar,
    zip_code varchar,
    country varchar not null,
    department varchar not null,
    role varchar not null,
    status varchar default 'INACTIVE' check (status in ('INACTIVE', 'ACTIVE', 'ONBOARDING')),
    start_date date,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now(),
    constraint employees_employee_id_format check (employee_id ~ '^US[0-9]{4,}$')
);

create table if not exists salaries (
    id uuid primary key default gen_random_uuid(),
    employee_id varchar(16) not null references employees(employee_id) on delete cascade,
    salary decimal(12, 2) not null check (salary > 0),
    currency varchar(3) default 'USD' not null,
    created_at timestamp with time zone default now()
);

create index if not exists idx_employee_name
on employees(first_name, last_name);

create index if not exists idx_employee_department
on employees(department);

create index if not exists idx_salaries_employee_id
on salaries(employee_id);

create or replace function public.current_app_role()
returns text
language sql
stable
as $$
  select upper(coalesce(
    auth.jwt() -> 'app_metadata' ->> 'role',
    auth.jwt() -> 'app_metadata' ->> 'user_role',
    auth.jwt() -> 'user_metadata' ->> 'role',
    'USER'
  ));
$$;

alter table employees enable row level security;
alter table salaries enable row level security;

drop policy if exists "Authenticated users can read employees" on employees;
create policy "Authenticated users can read employees"
on employees
for select
to authenticated
using (true);

drop policy if exists "HR/Admin can insert employees" on employees;
create policy "HR/Admin can insert employees"
on employees
for insert
to authenticated
with check (public.current_app_role() in ('HR', 'ADMIN'));

drop policy if exists "HR/Admin can update employees" on employees;
create policy "HR/Admin can update employees"
on employees
for update
to authenticated
using (public.current_app_role() in ('HR', 'ADMIN'))
with check (public.current_app_role() in ('HR', 'ADMIN'));

drop policy if exists "HR/Admin can access salary" on salaries;
create policy "HR/Admin can access salary"
on salaries
for select
to authenticated
using (public.current_app_role() in ('HR', 'ADMIN'));

drop policy if exists "HR/Admin can insert salary" on salaries;
create policy "HR/Admin can insert salary"
on salaries
for insert
to authenticated
with check (public.current_app_role() in ('HR', 'ADMIN'));
