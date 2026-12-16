-- Tenant integrity hardening for the Kalkan security operations schema.
-- PostgreSQL 17 supports column-specific ON DELETE SET NULL actions.
BEGIN;

-- Composite candidate keys make every cross-table relationship tenant-aware.
ALTER TABLE public.security_officers
  DROP CONSTRAINT IF EXISTS security_officers_id_org_id_key,
  ADD CONSTRAINT security_officers_id_org_id_key UNIQUE (id, org_id);
ALTER TABLE public.security_services
  DROP CONSTRAINT IF EXISTS security_services_id_org_id_key,
  ADD CONSTRAINT security_services_id_org_id_key UNIQUE (id, org_id);
ALTER TABLE public.security_zones
  DROP CONSTRAINT IF EXISTS security_zones_id_org_id_key,
  ADD CONSTRAINT security_zones_id_org_id_key UNIQUE (id, org_id);

-- A linked login must be a member of the same organization as the officer record.
ALTER TABLE public.security_officers
  DROP CONSTRAINT IF EXISTS security_officers_user_id_fkey,
  ADD CONSTRAINT security_officers_org_user_membership_fkey
    FOREIGN KEY (org_id, user_id)
    REFERENCES public.org_memberships (org_id, user_id)
    ON DELETE SET NULL (user_id);

-- Shift references must never cross organization boundaries.
ALTER TABLE public.shift_bookings
  DROP CONSTRAINT IF EXISTS shift_bookings_officer_id_fkey,
  DROP CONSTRAINT IF EXISTS shift_bookings_service_id_fkey,
  DROP CONSTRAINT IF EXISTS shift_bookings_created_by_fkey,
  ADD CONSTRAINT shift_bookings_officer_org_fkey
    FOREIGN KEY (officer_id, org_id)
    REFERENCES public.security_officers (id, org_id)
    ON DELETE RESTRICT,
  ADD CONSTRAINT shift_bookings_service_org_fkey
    FOREIGN KEY (service_id, org_id)
    REFERENCES public.security_services (id, org_id)
    ON DELETE SET NULL (service_id),
  ADD CONSTRAINT shift_bookings_creator_membership_fkey
    FOREIGN KEY (org_id, created_by)
    REFERENCES public.org_memberships (org_id, user_id)
    ON DELETE RESTRICT;

-- Zone assignments and incident/emergency references are tenant-safe.
ALTER TABLE public.security_zones
  DROP CONSTRAINT IF EXISTS security_zones_officer_assigned_id_fkey,
  ADD CONSTRAINT security_zones_assigned_officer_org_fkey
    FOREIGN KEY (officer_assigned_id, org_id)
    REFERENCES public.security_officers (id, org_id)
    ON DELETE SET NULL (officer_assigned_id);

ALTER TABLE public.security_incidents
  DROP CONSTRAINT IF EXISTS security_incidents_zone_id_fkey,
  DROP CONSTRAINT IF EXISTS security_incidents_reported_by_fkey,
  ADD CONSTRAINT security_incidents_zone_org_fkey
    FOREIGN KEY (zone_id, org_id)
    REFERENCES public.security_zones (id, org_id)
    ON DELETE SET NULL (zone_id),
  ADD CONSTRAINT security_incidents_reporter_membership_fkey
    FOREIGN KEY (org_id, reported_by)
    REFERENCES public.org_memberships (org_id, user_id)
    ON DELETE SET NULL (reported_by);

ALTER TABLE public.emergency_events
  DROP CONSTRAINT IF EXISTS emergency_events_zone_id_fkey,
  DROP CONSTRAINT IF EXISTS emergency_events_created_by_fkey,
  DROP CONSTRAINT IF EXISTS emergency_events_acknowledged_by_fkey,
  ADD CONSTRAINT emergency_events_zone_org_fkey
    FOREIGN KEY (zone_id, org_id)
    REFERENCES public.security_zones (id, org_id)
    ON DELETE SET NULL (zone_id),
  ADD CONSTRAINT emergency_events_creator_membership_fkey
    FOREIGN KEY (org_id, created_by)
    REFERENCES public.org_memberships (org_id, user_id)
    ON DELETE RESTRICT,
  ADD CONSTRAINT emergency_events_ack_membership_fkey
    FOREIGN KEY (org_id, acknowledged_by)
    REFERENCES public.org_memberships (org_id, user_id)
    ON DELETE SET NULL (acknowledged_by);

ALTER TABLE public.inspection_history
  DROP CONSTRAINT IF EXISTS inspection_history_inspector_id_fkey,
  ADD CONSTRAINT inspection_history_inspector_org_fkey
    FOREIGN KEY (inspector_id, org_id)
    REFERENCES public.security_officers (id, org_id)
    ON DELETE SET NULL (inspector_id);

ALTER TABLE public.officer_qr_credentials
  DROP CONSTRAINT IF EXISTS officer_qr_credentials_officer_id_fkey,
  ADD CONSTRAINT officer_qr_credentials_officer_org_fkey
    FOREIGN KEY (officer_id, org_id)
    REFERENCES public.security_officers (id, org_id)
    ON DELETE CASCADE;

ALTER TABLE public.notifications
  DROP CONSTRAINT IF EXISTS notifications_user_id_fkey,
  ADD CONSTRAINT notifications_recipient_membership_fkey
    FOREIGN KEY (org_id, user_id)
    REFERENCES public.org_memberships (org_id, user_id)
    ON DELETE CASCADE;

ALTER TABLE public.audit_logs
  DROP CONSTRAINT IF EXISTS audit_logs_actor_id_fkey,
  ADD CONSTRAINT audit_logs_actor_membership_fkey
    FOREIGN KEY (org_id, actor_id)
    REFERENCES public.org_memberships (org_id, user_id)
    ON DELETE SET NULL (actor_id);

-- The overlap function already exists; attach it so concurrent bookings are serialized
-- per organization/personnel pair and overlapping active shifts are rejected.
DROP TRIGGER IF EXISTS trg_prevent_officer_shift_overlap ON public.shift_bookings;
CREATE TRIGGER trg_prevent_officer_shift_overlap
  BEFORE INSERT OR UPDATE OF org_id, officer_id, starts_at, ends_at, status
  ON public.shift_bookings
  FOR EACH ROW EXECUTE FUNCTION public.prevent_officer_shift_overlap();

-- Keep updated_at trustworthy on mutable records.
DROP TRIGGER IF EXISTS trg_organizations_updated_at ON public.organizations;
CREATE TRIGGER trg_organizations_updated_at BEFORE UPDATE ON public.organizations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_security_officers_updated_at ON public.security_officers;
CREATE TRIGGER trg_security_officers_updated_at BEFORE UPDATE ON public.security_officers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_security_services_updated_at ON public.security_services;
CREATE TRIGGER trg_security_services_updated_at BEFORE UPDATE ON public.security_services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_shift_bookings_updated_at ON public.shift_bookings;
CREATE TRIGGER trg_shift_bookings_updated_at BEFORE UPDATE ON public.shift_bookings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_security_zones_updated_at ON public.security_zones;
CREATE TRIGGER trg_security_zones_updated_at BEFORE UPDATE ON public.security_zones
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_security_incidents_updated_at ON public.security_incidents;
CREATE TRIGGER trg_security_incidents_updated_at BEFORE UPDATE ON public.security_incidents
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS trg_emergency_events_updated_at ON public.emergency_events;
CREATE TRIGGER trg_emergency_events_updated_at BEFORE UPDATE ON public.emergency_events
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Security-definer helpers are only callable by authenticated clients, not anon/PUBLIC.
REVOKE ALL ON FUNCTION public.is_org_member(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.has_org_role(uuid, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_org_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_org_role(uuid, text[]) TO authenticated;
REVOKE ALL ON FUNCTION public.create_organization(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_organization(text) TO authenticated;

COMMIT;
