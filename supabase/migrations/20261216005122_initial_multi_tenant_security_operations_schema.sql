-- Initial multi-tenant schema for the Private Security Operations app.
-- No demo/personal seed records are inserted. Existing records are not modified.
create extension if not exists pgcrypto;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 160),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.org_memberships (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','admin','supervisor','officer','auditor')),
  created_at timestamptz not null default now(),
  unique (org_id, user_id)
);

create table if not exists public.security_services (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 2 and 160),
  description text not null default '',
  category text not null check (category in ('Fiziki','Elektronik','Danışmanlık')),
  price numeric(12,2) not null default 0 check (price >= 0),
  price_unit text not null default '',
  duration_label text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.security_officers (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  name text not null check (char_length(trim(name)) between 2 and 160),
  role_title text not null default '',
  badge_no text not null,
  specialty text not null check (specialty in ('Fiziki','Elektronik','Danışmanlık')),
  armed_certified boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, badge_no),
  unique (org_id, user_id)
);

create table if not exists public.shift_bookings (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  service_id uuid references public.security_services(id) on delete set null,
  officer_id uuid not null references public.security_officers(id) on delete restrict,
  service_title_snapshot text not null default '',
  officer_name_snapshot text not null default '',
  officer_role_snapshot text not null default '',
  facility_name text not null check (char_length(trim(facility_name)) between 2 and 200),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'Planlandı' check (status in ('Planlandı','Aktif','Tamamlandı','İptal')),
  notes text,
  created_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.security_zones (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 160),
  code text not null,
  status text not null default 'Kontrol Bekliyor' check (status in ('Güvenli','Kontrol Bekliyor','Uyarı')),
  last_checked_at timestamptz,
  checkpoint_count integer not null default 0 check (checkpoint_count >= 0),
  completed_checkpoints integer not null default 0 check (completed_checkpoints >= 0 and completed_checkpoints <= checkpoint_count),
  officer_assigned_id uuid references public.security_officers(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, code)
);

create table if not exists public.security_incidents (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  zone_id uuid references public.security_zones(id) on delete set null,
  title text not null check (char_length(trim(title)) between 2 and 200),
  severity text not null check (severity in ('Düşük','Orta','Yüksek')),
  description text not null default '',
  resolved boolean not null default false,
  reported_by uuid default auth.uid() references auth.users(id) on delete set null,
  reported_at timestamptz not null default now(),
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inspection_history (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  inspector_id uuid references public.security_officers(id) on delete set null,
  inspector_name_snapshot text not null default '',
  score numeric(5,2) not null check (score between 0 and 100),
  summary text not null default '',
  findings_count integer not null default 0 check (findings_count >= 0),
  inspected_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  detail text not null default '',
  kind text not null check (kind in ('shift','alert','system')),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.emergency_events (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  zone_id uuid references public.security_zones(id) on delete set null,
  title text not null,
  description text not null default '',
  status text not null default 'open' check (status in ('open','acknowledged','dispatched','resolved','cancelled')),
  created_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  acknowledged_by uuid references auth.users(id) on delete set null,
  dispatched_at timestamptz,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Store only a hash of a QR credential. Raw QR secrets must never be exposed to browser clients.
create table if not exists public.officer_qr_credentials (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  officer_id uuid not null references public.security_officers(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  org_id uuid not null references public.organizations(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_org_memberships_user on public.org_memberships(user_id, org_id);
create index if not exists idx_officers_org on public.security_officers(org_id, is_active);
create index if not exists idx_shifts_org_start on public.shift_bookings(org_id, starts_at);
create index if not exists idx_shifts_officer_start on public.shift_bookings(org_id, officer_id, starts_at);
create index if not exists idx_zones_org on public.security_zones(org_id);
create index if not exists idx_incidents_org_reported on public.security_incidents(org_id, reported_at desc);
create index if not exists idx_inspections_org_date on public.inspection_history(org_id, inspected_at desc);
create index if not exists idx_notifications_user_unread on public.notifications(user_id, created_at desc) where read_at is null;
create index if not exists idx_emergency_events_org_status on public.emergency_events(org_id, status, created_at desc);
create index if not exists idx_audit_logs_org_date on public.audit_logs(org_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public, pg_temp as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['organizations','profiles','security_services','security_officers','shift_bookings','security_zones','security_incidents','emergency_events'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end;
$$;

create or replace function public.is_org_member(p_org_id uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.org_memberships m
    where m.org_id = p_org_id and m.user_id = (select auth.uid())
  );
$$;

create or replace function public.has_org_role(p_org_id uuid, p_roles text[])
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.org_memberships m
    where m.org_id = p_org_id
      and m.user_id = (select auth.uid())
      and m.role = any(p_roles)
  );
$$;

-- A signed-in user creates an organization and becomes its owner atomically.
create or replace function public.create_organization(p_name text)
returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare new_org_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if p_name is null or char_length(trim(p_name)) < 2 or char_length(trim(p_name)) > 160 then
    raise exception 'Organization name must be between 2 and 160 characters' using errcode = '22023';
  end if;
  insert into public.organizations(name, created_by)
  values (trim(p_name), auth.uid())
  returning id into new_org_id;
  insert into public.org_memberships(org_id, user_id, role)
  values (new_org_id, auth.uid(), 'owner');
  return new_org_id;
end;
$$;
revoke all on function public.create_organization(text) from public;
grant execute on function public.create_organization(text) to authenticated;

-- Prevent overlapping non-cancelled shifts for the same officer, including concurrent requests.
create or replace function public.prevent_officer_shift_overlap()
returns trigger language plpgsql set search_path = public, pg_temp as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.org_id::text || ':' || new.officer_id::text, 0));
  if new.status <> 'İptal' and exists (
    select 1
    from public.shift_bookings s
    where s.org_id = new.org_id
      and s.officer_id = new.officer_id
      and s.id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid)
      and s.status <> 'İptal'
      and tstzrange(s.starts_at, s.ends_at, '[)') && tstzrange(new.starts_at, new.ends_at, '[)')
  ) then
    raise exception 'Officer already has an overlapping shift' using errcode = '23P01';
  end if;
  return new;
end;
$$;
drop trigger if exists prevent_officer_shift_overlap on public.shift_bookings;
create trigger prevent_officer_shift_overlap
before insert or update of org_id, officer_id, starts_at, ends_at, status
on public.shift_bookings
for each row execute function public.prevent_officer_shift_overlap();

-- Keep tenant references consistent across foreign keys.
create or replace function public.enforce_same_org_relations()
returns trigger language plpgsql set search_path = public, pg_temp as $$
begin
  if tg_table_name = 'shift_bookings' then
    if new.service_id is not null and not exists (select 1 from public.security_services s where s.id = new.service_id and s.org_id = new.org_id) then
      raise exception 'Service belongs to a different organization' using errcode = '23514';
    end if;
    if not exists (select 1 from public.security_officers o where o.id = new.officer_id and o.org_id = new.org_id) then
      raise exception 'Officer belongs to a different organization' using errcode = '23514';
    end if;
  elsif tg_table_name = 'security_zones' then
    if new.officer_assigned_id is not null and not exists (select 1 from public.security_officers o where o.id = new.officer_assigned_id and o.org_id = new.org_id) then
      raise exception 'Assigned officer belongs to a different organization' using errcode = '23514';
    end if;
  elsif tg_table_name = 'security_incidents' then
    if new.zone_id is not null and not exists (select 1 from public.security_zones z where z.id = new.zone_id and z.org_id = new.org_id) then
      raise exception 'Zone belongs to a different organization' using errcode = '23514';
    end if;
  elsif tg_table_name = 'emergency_events' then
    if new.zone_id is not null and not exists (select 1 from public.security_zones z where z.id = new.zone_id and z.org_id = new.org_id) then
      raise exception 'Zone belongs to a different organization' using errcode = '23514';
    end if;
  elsif tg_table_name = 'officer_qr_credentials' then
    if not exists (select 1 from public.security_officers o where o.id = new.officer_id and o.org_id = new.org_id) then
      raise exception 'Officer belongs to a different organization' using errcode = '23514';
    end if;
  end if;
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['shift_bookings','security_zones','security_incidents','emergency_events','officer_qr_credentials'] loop
    execute format('drop trigger if exists enforce_same_org_relations on public.%I', t);
    execute format('create trigger enforce_same_org_relations before insert or update on public.%I for each row execute function public.enforce_same_org_relations()', t);
  end loop;
end;
$$;

-- Enable RLS on every application table.
alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.org_memberships enable row level security;
alter table public.security_services enable row level security;
alter table public.security_officers enable row level security;
alter table public.shift_bookings enable row level security;
alter table public.security_zones enable row level security;
alter table public.security_incidents enable row level security;
alter table public.inspection_history enable row level security;
alter table public.notifications enable row level security;
alter table public.emergency_events enable row level security;
alter table public.officer_qr_credentials enable row level security;
alter table public.audit_logs enable row level security;

-- Profile access is restricted to the authenticated profile owner.
drop policy if exists profiles_select_self on public.profiles;
create policy profiles_select_self on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists organizations_select_member on public.organizations;
create policy organizations_select_member on public.organizations for select to authenticated using (public.is_org_member(id));
drop policy if exists organizations_update_admin on public.organizations;
create policy organizations_update_admin on public.organizations for update to authenticated using (public.has_org_role(id, array['owner','admin'])) with check (public.has_org_role(id, array['owner','admin']));

drop policy if exists memberships_select_self_or_admin on public.org_memberships;
create policy memberships_select_self_or_admin on public.org_memberships for select to authenticated using (user_id = (select auth.uid()) or public.has_org_role(org_id, array['owner','admin']));

-- Standard tenant policies: members can read; management roles can write.
do $$
declare t text;
begin
  foreach t in array array['security_services','security_officers','shift_bookings','security_zones','security_incidents','inspection_history','emergency_events'] loop
    execute format('drop policy if exists %I on public.%I', t || '_select_member', t);
    execute format('create policy %I on public.%I for select to authenticated using (public.is_org_member(org_id))', t || '_select_member', t);
    execute format('drop policy if exists %I on public.%I', t || '_insert_manager', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.has_org_role(org_id, array[''owner'',''admin'',''supervisor'']))', t || '_insert_manager', t);
    execute format('drop policy if exists %I on public.%I', t || '_update_manager', t);
    execute format('create policy %I on public.%I for update to authenticated using (public.has_org_role(org_id, array[''owner'',''admin'',''supervisor''])) with check (public.has_org_role(org_id, array[''owner'',''admin'',''supervisor'']))', t || '_update_manager', t);
    execute format('drop policy if exists %I on public.%I', t || '_delete_admin', t);
    execute format('create policy %I on public.%I for delete to authenticated using (public.has_org_role(org_id, array[''owner'',''admin'']))', t || '_delete_admin', t);
  end loop;
end;
$$;

drop policy if exists notifications_select_recipient_or_admin on public.notifications;
create policy notifications_select_recipient_or_admin on public.notifications for select to authenticated using (
  (user_id = (select auth.uid()) and public.is_org_member(org_id))
  or public.has_org_role(org_id, array['owner','admin'])
);
drop policy if exists notifications_update_recipient on public.notifications;
create policy notifications_update_recipient on public.notifications for update to authenticated using (user_id = (select auth.uid()) and public.is_org_member(org_id)) with check (user_id = (select auth.uid()) and public.is_org_member(org_id));
drop policy if exists notifications_insert_manager on public.notifications;
create policy notifications_insert_manager on public.notifications for insert to authenticated with check (public.has_org_role(org_id, array['owner','admin','supervisor']));

-- QR secrets have no authenticated-client policies; validate them only in a trusted server/Edge Function.
-- Audit logs are readable by management, and append-only for authenticated tenant members.
drop policy if exists audit_logs_select_admin on public.audit_logs;
create policy audit_logs_select_admin on public.audit_logs for select to authenticated using (public.has_org_role(org_id, array['owner','admin']));
drop policy if exists audit_logs_insert_member on public.audit_logs;
create policy audit_logs_insert_member on public.audit_logs for insert to authenticated with check (public.is_org_member(org_id) and actor_id = (select auth.uid()));

-- Automatically create a profile row for new Supabase Auth users.
create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into public.profiles(id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users
for each row execute function public.handle_new_auth_user();

comment on table public.officer_qr_credentials is 'Hashed QR credentials only; no authenticated client policies. Use trusted Edge Functions for issue/revoke/verify.';
comment on table public.audit_logs is 'Append-only organization audit trail; do not store secrets or unnecessary personal data in metadata.';
