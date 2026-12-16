import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabase';
import { AuthGate } from './components/AuthGate';
import { OrganizationGate, type OrganizationMembership } from './components/OrganizationGate';
import {
  CalendarCheck,
  ClipboardCheck,
  Home,
  Shield,
  User,
} from 'lucide-react';
import {
  INITIAL_INCIDENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROFILE,
  INITIAL_SHIFTS,
  INITIAL_ZONES,
  INSPECTION_HISTORY,
  SECURITY_OFFICERS,
  SECURITY_SERVICES,
} from './data/seedData';
import type {
  AppView,
  IncidentSeverity,
  NotificationItem,
  SecurityIncident,
  SecurityService,
  SecurityZone,
  ShiftBooking,
  UserProfile,
} from './types/security';
import { calculateSecurityScore } from './utils/securityLogic';
import { WelcomeScreen } from './components/WelcomeScreen';
import { HomeDashboard } from './components/HomeDashboard';
import { ServicesView } from './components/ServicesView';
import { BookingView } from './components/BookingView';
import { InspectionView } from './components/InspectionView';
import { ProfileView } from './components/ProfileView';
import {
  EmergencyModal,
  NotificationsModal,
  OfficersModal,
  QrVerifyModal,
} from './components/ActionModals';

const STORAGE_KEY = 'kalkan_security_state_v1';

interface PersistedState {
  started: boolean;
  shifts: ShiftBooking[];
  zones: SecurityZone[];
  incidents: SecurityIncident[];
  notifications: NotificationItem[];
  profile: UserProfile;
}

function loadInitialState(): PersistedState {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const fallback: PersistedState = {
    started: autostart,
    shifts: INITIAL_SHIFTS,
    zones: INITIAL_ZONES,
    incidents: INITIAL_INCIDENTS,
    notifications: INITIAL_NOTIFICATIONS,
    profile: INITIAL_PROFILE,
  };

  if (typeof window === 'undefined') {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      started: autostart || Boolean(parsed.started),
      shifts: Array.isArray(parsed.shifts) ? parsed.shifts : INITIAL_SHIFTS,
      zones: Array.isArray(parsed.zones) ? parsed.zones : INITIAL_ZONES,
      incidents: Array.isArray(parsed.incidents)
        ? parsed.incidents
        : INITIAL_INCIDENTS,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : INITIAL_NOTIFICATIONS,
      profile: parsed.profile
        ? { ...INITIAL_PROFILE, ...parsed.profile }
        : INITIAL_PROFILE,
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [authSession, setAuthSession] = useState<import('@supabase/supabase-js').Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [memberships, setMemberships] = useState<OrganizationMembership[]>([]);
  const [selectedOrganization, setSelectedOrganization] = useState<OrganizationMembership | null>(null);
  const [membershipLoading, setMembershipLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return; }
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) setAuthError(error.message);
      setAuthSession(data.session);
      setAuthReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthSession(session);
      setSelectedOrganization(null);
      setMemberships([]);
      setAuthError('');
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase || !authSession?.user) return;
    let cancelled = false;
    setMembershipLoading(true);
    supabase
      .from('org_memberships')
      .select('org_id, role, organizations(id, name)')
      .eq('user_id', authSession.user.id)
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) setAuthError(`Kuruluşlar yüklenemedi: ${error.message}`);
        else {
          const rows = (data ?? []).flatMap((row: any) => {
            const org = Array.isArray(row.organizations) ? row.organizations[0] : row.organizations;
            return org ? [{ orgId: row.org_id, role: row.role, name: org.name }] : [];
          }) as OrganizationMembership[];
          setMemberships(rows);
          if (rows.length === 1) setSelectedOrganization(rows[0]);
        }
        setMembershipLoading(false);
      });
    return () => { cancelled = true; };
  }, [authSession?.user.id]);

  const handleSignOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setAuthError(error.message);
  };
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [activeView, setActiveView] = useState<AppView>(() =>
    state.started ? 'home' : 'welcome',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [preselectedServiceId, setPreselectedServiceId] = useState<
    string | undefined
  >(undefined);
  const [preselectedOfficerId, setPreselectedOfficerId] = useState<
    string | undefined
  >(undefined);
  const [editingShiftId, setEditingShiftId] = useState<string | null>(null);
  const [editingFacilityName, setEditingFacilityName] = useState<
    string | undefined
  >(undefined);
  const [editingDateISO, setEditingDateISO] = useState<string | undefined>(
    undefined,
  );
  const [editingTimeSlot, setEditingTimeSlot] = useState<string | undefined>(
    undefined,
  );

  const [officersModalOpen, setOfficersModalOpen] = useState(false);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);
  const [notificationsModalOpen, setNotificationsModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted browsers
    }
  }, [state]);

  const scoreSummary = useMemo(
    () => calculateSecurityScore(state.zones, state.incidents),
    [state.zones, state.incidents],
  );

  const nextShift = useMemo(
    () =>
      state.shifts.find(
        (s) => s.status === 'Planlandı' || s.status === 'Aktif',
      ) || state.shifts[0],
    [state.shifts],
  );

  const handleStartApp = () => {
    setState((prev) => ({ ...prev, started: true }));
    setActiveView('home');
  };

  const handleSelectServiceToBook = (service: SecurityService) => {
    setPreselectedServiceId(service.id);
    setPreselectedOfficerId(undefined);
    setEditingShiftId(null);
    setEditingFacilityName(undefined);
    setEditingDateISO(undefined);
    setEditingTimeSlot(undefined);
    setActiveView('booking');
  };

  const handleRescheduleShift = (shift: ShiftBooking) => {
    setPreselectedServiceId(shift.serviceId);
    setPreselectedOfficerId(shift.officerId);
    setEditingShiftId(shift.id);
    setEditingFacilityName(shift.facilityName);
    setEditingDateISO(shift.dateISO);
    setEditingTimeSlot(shift.timeSlot);
    setActiveView('booking');
  };

  const handleConfirmBooking = (
    bookingData: Omit<ShiftBooking, 'id' | 'status'>,
    editId?: string | null,
  ) => {
    setState((prev) => {
      const nextShifts = editId
        ? prev.shifts.map((s) =>
            s.id === editId ? { ...s, ...bookingData, status: 'Planlandı' as const } : s,
          )
        : [
            {
              id: `shf-${Date.now()}`,
              status: 'Planlandı' as const,
              ...bookingData,
            },
            ...prev.shifts,
          ];

      const newNotification: NotificationItem = {
        id: `not-${Date.now()}`,
        title: editId ? 'Nöbet Güncellendi' : 'Yeni Nöbet Onaylandı',
        detail: `${bookingData.facilityName} · ${bookingData.officerName} (${bookingData.timeSlot})`,
        timeLabel: 'Şimdi',
        read: false,
        kind: 'shift',
      };

      return {
        ...prev,
        shifts: nextShifts,
        notifications: [newNotification, ...prev.notifications],
      };
    });
    setEditingShiftId(null);
    setEditingFacilityName(undefined);
  };

  const handleCancelShift = (shiftId: string) => {
    setState((prev) => ({
      ...prev,
      shifts: prev.shifts.filter((s) => s.id !== shiftId),
    }));
  };

  const handleMarkZoneChecked = (zoneId: string) => {
    const nowTime = new Intl.DateTimeFormat('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    setState((prev) => ({
      ...prev,
      zones: prev.zones.map((z) =>
        z.id === zoneId
          ? {
              ...z,
              status: 'Güvenli',
              completedCheckpoints: z.checkpointCount,
              lastChecked: nowTime,
            }
          : z,
      ),
    }));
  };

  const handleResolveIncident = (incidentId: string) => {
    setState((prev) => {
      const target = prev.incidents.find((i) => i.id === incidentId);
      const updatedIncidents = prev.incidents.map((inc) =>
        inc.id === incidentId ? { ...inc, resolved: true } : inc,
      );

      const updatedZones = target
        ? prev.zones.map((z) =>
            z.id === target.zoneId &&
            !updatedIncidents.some((i) => i.zoneId === z.id && !i.resolved)
              ? {
                  ...z,
                  status: 'Güvenli' as const,
                  completedCheckpoints: z.checkpointCount,
                }
              : z,
          )
        : prev.zones;

      return {
        ...prev,
        incidents: updatedIncidents,
        zones: updatedZones,
      };
    });
  };

  const handleDispatchEmergency = (payload: {
    title: string;
    zoneId: string;
    severity: IncidentSeverity;
    description: string;
  }) => {
    const zone = state.zones.find((z) => z.id === payload.zoneId);
    const zoneName = zone ? zone.name : 'Genel Saha';

    setState((prev) => ({
      ...prev,
      incidents: [
        {
          id: `inc-${Date.now()}`,
          title: payload.title,
          zoneId: payload.zoneId,
          zoneName,
          severity: payload.severity,
          reportedAt: 'Şimdi',
          resolved: false,
          description: payload.description,
        },
        ...prev.incidents,
      ],
      zones: prev.zones.map((z) =>
        z.id === payload.zoneId ? { ...z, status: 'Uyarı' } : z,
      ),
      notifications: [
        {
          id: `not-${Date.now()}`,
          title: `Acil Durum: ${payload.title}`,
          detail: `${zoneName} · Önem: ${payload.severity}`,
          timeLabel: 'Şimdi',
          read: false,
          kind: 'alert',
        },
        ...prev.notifications,
      ],
    }));

    setEmergencyModalOpen(false);
    setActiveView('inspection');
  };

  const handleToggleReminders = () => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        remindersEnabled: !prev.profile.remindersEnabled,
      },
    }));
  };

  const handleUpdatePhone = (phone: string) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, phone },
    }));
  };

  const handleResetDemoData = () => {
    setState({
      started: true,
      shifts: INITIAL_SHIFTS,
      zones: INITIAL_ZONES,
      incidents: INITIAL_INCIDENTS,
      notifications: INITIAL_NOTIFICATIONS,
      profile: INITIAL_PROFILE,
    });
  };

  if (!supabase) {
    return <div className="min-h-screen flex items-center justify-center p-6 bg-[#F4F8F7]"><div className="max-w-lg rounded-3xl bg-white p-8 shadow-xl"><h1 className="text-xl font-bold text-[#102325]">Supabase yapılandırması gerekli</h1><p className="mt-3 text-sm text-[#52696C]">GitHub deposundaki .env.example dosyasını kopyalayın, Supabase Project URL ve publishable/anon anahtarını yerel ortam değişkenlerine ekleyin. service_role anahtarını kesinlikle kullanmayın.</p></div></div>;
  }
  if (!authReady) return <div className="min-h-screen flex items-center justify-center text-sm text-[#52696C]">Oturum kontrol ediliyor…</div>;
  if (!authSession) return <AuthGate onError={setAuthError} externalError={authError} />;
  if (membershipLoading) return <div className="min-h-screen flex items-center justify-center text-sm text-[#52696C]">Kuruluşlar yükleniyor…</div>;
  if (!selectedOrganization) return <OrganizationGate memberships={memberships} userId={authSession.user.id} onSelect={setSelectedOrganization} onMembershipsChange={setMemberships} onError={setAuthError} externalError={authError} onSignOut={handleSignOut} />;
  return <div className="min-h-screen flex items-center justify-center p-6 bg-[#F4F8F7]"><div className="max-w-xl rounded-3xl bg-white p-8 shadow-xl"><div className="text-xs font-semibold text-[#149B9B]">KALKAN ÖZEL GÜVENLİK</div><h1 className="mt-3 text-2xl font-bold text-[#102325]">{selectedOrganization.name}</h1><p className="mt-3 text-sm leading-relaxed text-[#52696C]">Kuruluş oturumu açıldı. Personel, vardiya, denetim ve acil durum ekranları henüz kuruluş bazlı Supabase verilerine taşınmadı. Veri karışmasını önlemek için eski demo ekranları bu aşamada kilitli tutuluyor.</p><div className="mt-5 flex flex-wrap gap-3"><button onClick={() => { setSelectedOrganization(null); }} className="rounded-full bg-[#149B9B] px-5 py-3 text-sm font-semibold text-white">Kuruluş değiştir</button><button onClick={handleSignOut} className="rounded-full border border-[#D8E7E5] px-5 py-3 text-sm font-semibold text-[#324B4E]">Güvenli çıkış</button></div><p className="mt-4 text-xs text-[#7A8D90]">Sonraki aşama: seçili kuruluşun verilerini Supabase'e bağlamak.</p></div></div>;

  if (activeView === 'welcome') {
    return (
      <WelcomeScreen
        onStart={handleStartApp}
        defaultEmail={state.profile.email}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-20 lg:pb-10">
      {/* Desktop Top Bar (3-zone contract: Wordmark — 4 concise links — 1 Primary CTA) */}
      <header className="hidden lg:flex sticky top-0 z-30 bg-[#F4F8F7]/85 backdrop-blur-md border-b border-[#DCEBE9]">
        <div className="w-full max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveView('home')}
            className="text-lg font-bold tracking-tight text-[#102325] hover:text-[#149B9B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Kalkan Güvenlik
          </button>

          <nav
            aria-label="Ana menü"
            className="flex items-center gap-7 text-sm font-semibold"
          >
            {(
              [
                { id: 'home', label: 'Ana Sayfa' },
                { id: 'services', label: 'Hizmetler' },
                { id: 'booking', label: 'Nöbetler' },
                { id: 'inspection', label: 'Denetim' },
                { id: 'profile', label: 'Profil' },
              ] as const
            ).map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#149B9B] border-[#149B9B]'
                      : 'text-[#4F686B] border-transparent hover:text-[#102325]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setEmergencyModalOpen(true)}
            className="min-h-[40px] px-5 rounded-full bg-[#149B9B] hover:bg-[#0F8282] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            Acil Müdahale
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-6">
        {activeView === 'home' && (
          <HomeDashboard
            profile={state.profile}
            nextShift={nextShift}
            shifts={state.shifts}
            incidents={state.incidents}
            scoreSummary={scoreSummary}
            notifications={state.notifications}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onNavigate={setActiveView}
            onRescheduleNextShift={handleRescheduleShift}
            onOpenOfficersModal={() => setOfficersModalOpen(true)}
            onOpenEmergencyModal={() => setEmergencyModalOpen(true)}
            onOpenNotificationsModal={() => setNotificationsModalOpen(true)}
            onOpenQrVerifyModal={() => setQrModalOpen(true)}
          />
        )}

        {activeView === 'services' && (
          <ServicesView
            services={SECURITY_SERVICES}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectServiceToBook={handleSelectServiceToBook}
            onBack={() => setActiveView('home')}
          />
        )}

        {activeView === 'booking' && (
          <BookingView
            services={SECURITY_SERVICES}
            officers={SECURITY_OFFICERS}
            shifts={state.shifts}
            initialServiceId={preselectedServiceId}
            initialOfficerId={preselectedOfficerId}
            initialDateISO={editingDateISO}
            initialTimeSlot={editingTimeSlot}
            initialFacilityName={editingFacilityName}
            editingShiftId={editingShiftId}
            onConfirmBooking={handleConfirmBooking}
            onCancelShift={handleCancelShift}
            onBack={() => setActiveView('home')}
          />
        )}

        {activeView === 'inspection' && (
          <InspectionView
            zones={state.zones}
            incidents={state.incidents}
            history={INSPECTION_HISTORY}
            scoreSummary={scoreSummary}
            onMarkZoneChecked={handleMarkZoneChecked}
            onResolveIncident={handleResolveIncident}
            onBack={() => setActiveView('home')}
          />
        )}

        {activeView === 'profile' && (
          <ProfileView
            profile={state.profile}
            shifts={state.shifts}
            incidents={state.incidents}
            onToggleReminders={handleToggleReminders}
            onUpdatePhone={handleUpdatePhone}
            onNavigate={setActiveView}
            onResetDemoData={handleResetDemoData}
            onBack={() => setActiveView('home')}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Thumb Navigation Bar (64px <= 15% cap on 844px) */}
      <nav
        aria-label="Mobil gezinme çubuğu"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E1EEEC] pb-safe"
      >
        <div className="grid grid-cols-4 h-16 max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => setActiveView('home')}
            className={`flex flex-col items-center justify-center gap-1 cursor-pointer ${
              activeView === 'home' ? 'text-[#149B9B]' : 'text-[#6D8588]'
            }`}
          >
            <Home className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] font-semibold leading-none">
              Ana Sayfa
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('booking')}
            className={`flex flex-col items-center justify-center gap-1 cursor-pointer ${
              activeView === 'booking' ? 'text-[#149B9B]' : 'text-[#6D8588]'
            }`}
          >
            <CalendarCheck className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] font-semibold leading-none">
              Nöbetler
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('inspection')}
            className={`flex flex-col items-center justify-center gap-1 cursor-pointer ${
              activeView === 'inspection' ? 'text-[#149B9B]' : 'text-[#6D8588]'
            }`}
          >
            <ClipboardCheck className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] font-semibold leading-none">
              Denetim
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('profile')}
            className={`flex flex-col items-center justify-center gap-1 cursor-pointer ${
              activeView === 'profile' ? 'text-[#149B9B]' : 'text-[#6D8588]'
            }`}
          >
            <User className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] font-semibold leading-none">
              Profil
            </span>
          </button>
        </div>
      </nav>

      {/* Interactive Modals */}
      {officersModalOpen && (
        <OfficersModal
          officers={SECURITY_OFFICERS}
          onClose={() => setOfficersModalOpen(false)}
          onAssignOfficer={(officerId) => {
            setOfficersModalOpen(false);
            setPreselectedOfficerId(officerId);
            setEditingShiftId(null);
            setActiveView('booking');
          }}
        />
      )}

      {emergencyModalOpen && (
        <EmergencyModal
          zones={state.zones}
          onClose={() => setEmergencyModalOpen(false)}
          onDispatchEmergency={handleDispatchEmergency}
        />
      )}

      {notificationsModalOpen && (
        <NotificationsModal
          notifications={state.notifications}
          onMarkAllRead={() =>
            setState((prev) => ({
              ...prev,
              notifications: prev.notifications.map((n) => ({
                ...n,
                read: true,
              })),
            }))
          }
          onClose={() => setNotificationsModalOpen(false)}
        />
      )}

      {qrModalOpen && (
        <QrVerifyModal
          officers={SECURITY_OFFICERS}
          onClose={() => setQrModalOpen(false)}
        />
      )}
    </div>
  );
}
