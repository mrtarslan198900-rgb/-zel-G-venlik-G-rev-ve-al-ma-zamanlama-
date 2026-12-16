-- Remove duplicate trigger aliases introduced during the hardening rollout.
-- The original canonical triggers created by the baseline migration remain active.
DROP TRIGGER IF EXISTS trg_prevent_officer_shift_overlap ON public.shift_bookings;
DROP TRIGGER IF EXISTS trg_organizations_updated_at ON public.organizations;
DROP TRIGGER IF EXISTS trg_security_officers_updated_at ON public.security_officers;
DROP TRIGGER IF EXISTS trg_security_services_updated_at ON public.security_services;
DROP TRIGGER IF EXISTS trg_shift_bookings_updated_at ON public.shift_bookings;
DROP TRIGGER IF EXISTS trg_security_zones_updated_at ON public.security_zones;
DROP TRIGGER IF EXISTS trg_security_incidents_updated_at ON public.security_incidents;
DROP TRIGGER IF EXISTS trg_emergency_events_updated_at ON public.emergency_events;
