import React from 'react';
import {
  ArrowRight,
  Bell,
  CalendarPlus,
  QrCode,
  Search,
  Shield,
  Siren,
  UserSearch,
} from 'lucide-react';
import type {
  AppView,
  NotificationItem,
  SecurityIncident,
  ShiftBooking,
  UserProfile,
} from '../types/security';
import { formatTurkishDateLabel, type SecurityScoreSummary } from '../utils/securityLogic';
import { HeroShieldEmblem } from './SecurityIllustrations';

interface HomeDashboardProps {
  profile: UserProfile;
  nextShift: ShiftBooking | undefined;
  shifts: ShiftBooking[];
  incidents: SecurityIncident[];
  scoreSummary: SecurityScoreSummary;
  notifications: NotificationItem[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onNavigate: (view: AppView) => void;
  onRescheduleNextShift: (shift: ShiftBooking) => void;
  onOpenOfficersModal: () => void;
  onOpenEmergencyModal: () => void;
  onOpenNotificationsModal: () => void;
  onOpenQrVerifyModal: () => void;
}

export function HomeDashboard({
  profile,
  nextShift,
  shifts,
  incidents,
  scoreSummary,
  notifications,
  searchQuery,
  onSearchChange,
  onNavigate,
  onRescheduleNextShift,
  onOpenOfficersModal,
  onOpenEmergencyModal,
  onOpenNotificationsModal,
  onOpenQrVerifyModal,
}: HomeDashboardProps) {
  const unreadCount = notifications.filter((n) => !n.read).length;
  const openIncidents = incidents.filter((inc) => !inc.resolved);
  const firstName = profile.fullName.split(' ')[0] || profile.fullName;

  // SVG circular progress ring calculation
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (scoreSummary.score / 100) * circumference;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onNavigate('services');
    }
  };

  return (
    <div className="space-y-6">
      {/* Greeting Header Row */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#556E71]">Günaydın,</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#102325] tracking-tight">
            {firstName}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenNotificationsModal}
            aria-label={`Bildirimler (${unreadCount} okunmamış)`}
            className="relative w-11 h-11 rounded-full bg-white border border-[#E1EEEC] text-[#284245] hover:border-[#149B9B] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
          >
            <Bell className="w-5 h-5" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D96B38] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label="Profil ve hesap ayarlarına git"
            className="w-11 h-11 rounded-full bg-[#149B9B] text-white font-bold text-sm flex items-center justify-center shadow-sm hover:bg-[#0F8282] transition-colors cursor-pointer"
          >
            {profile.fullName
              .split(' ')
              .slice(0, 2)
              .map((p) => p[0])
              .join('')}
          </button>
        </div>
      </div>

      {/* Search + QR Verification Bar */}
      <form onSubmit={handleSearchSubmit} className="flex items-center gap-2.5">
        <div className="relative flex-1">
          <label htmlFor="home-search" className="sr-only">
            Hizmet, görevli veya devriye ara
          </label>
          <Search
            className="w-4 h-4 text-[#6D8588] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="home-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Hizmet, görevli veya devriye ara..."
            className="w-full min-h-[46px] pl-11 pr-4 rounded-2xl bg-white border border-[#E1EEEC] text-sm text-[#102325] placeholder:text-[#7D9396] shadow-xs focus:outline-none focus:border-[#149B9B]"
          />
        </div>
        <button
          type="button"
          onClick={onOpenQrVerifyModal}
          aria-label="5188 Kimlik ve QR Doğrula"
          className="w-12 h-[46px] rounded-2xl bg-white border border-[#E1EEEC] text-[#149B9B] hover:border-[#149B9B] flex items-center justify-center shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <QrCode className="w-5 h-5" aria-hidden="true" />
        </button>
      </form>

      {/* Main Responsive 2-Column Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left / Primary Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Featured Next Shift Hero Card (Teal Gradient matching Screen 2) */}
          <section
            aria-label="Sonraki Nöbetiniz"
            className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#2DB8B8] via-[#159999] to-[#0D7B7B] p-6 text-white shadow-[0_18px_38px_rgba(20,155,155,0.24)]"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <p className="text-xs font-medium text-white/85">
                  Sonraki Nöbetiniz
                </p>
                {nextShift ? (
                  <>
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight truncate">
                      {nextShift.officerName}
                    </h2>
                    <p className="text-sm text-white/90 truncate">
                      {nextShift.officerRole} · {nextShift.facilityName}
                    </p>
                    <p className="pt-2 text-xs font-medium text-white/95 tabular-nums">
                      {formatTurkishDateLabel(nextShift.dateISO)} · {nextShift.timeSlot}
                    </p>
                  </>
                ) : (
                  <>
                    <h2 className="text-xl font-bold">Planlı Nöbet Bulunmuyor</h2>
                    <p className="text-sm text-white/90">
                      Hemen yeni bir saha nöbeti veya keşif randevusu oluşturun.
                    </p>
                  </>
                )}

                <div className="pt-3 flex items-center gap-2">
                  {nextShift ? (
                    <button
                      type="button"
                      onClick={() => onRescheduleNextShift(nextShift)}
                      className="min-h-[44px] pl-4 pr-1.5 py-1.5 rounded-full bg-white text-[#102325] hover:bg-[#EFF8F7] text-xs font-semibold inline-flex items-center gap-2.5 shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Yeniden Planla</span>
                      <span className="w-7 h-7 rounded-full bg-[#149B9B] text-white flex items-center justify-center">
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigate('booking')}
                      className="min-h-[44px] pl-4 pr-1.5 py-1.5 rounded-full bg-white text-[#102325] hover:bg-[#EFF8F7] text-xs font-semibold inline-flex items-center gap-2.5 shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Nöbet Planla</span>
                      <span className="w-7 h-7 rounded-full bg-[#149B9B] text-white flex items-center justify-center">
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </button>
                  )}
                </div>
              </div>

              <div className="shrink-0 hidden sm:flex items-center justify-center">
                <HeroShieldEmblem compact />
              </div>
            </div>
          </section>

          {/* Quick Actions (4 tactile square tiles matching Screen 2) */}
          <section aria-label="Hızlı İşlemler">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-[#102325]">Hızlı İşlemler</h2>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="text-xs font-semibold text-[#149B9B] hover:text-[#0D7B7B] min-h-[36px] px-2 cursor-pointer whitespace-nowrap"
              >
                Tümünü Gör
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('booking')}
                className="group flex flex-col items-center justify-center gap-2 p-3 min-h-[88px] rounded-2xl bg-white border border-[#E1EEEC] hover:border-[#149B9B] shadow-xs transition-all cursor-pointer"
              >
                <span className="w-10 h-10 rounded-xl bg-[#EAF6F5] text-[#149B9B] group-hover:bg-[#149B9B] group-hover:text-white flex items-center justify-center transition-colors">
                  <CalendarPlus className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-[11px] sm:text-xs font-semibold text-[#1E3538] text-center leading-tight">
                  Nöbet Planla
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenOfficersModal}
                className="group flex flex-col items-center justify-center gap-2 p-3 min-h-[88px] rounded-2xl bg-white border border-[#E1EEEC] hover:border-[#149B9B] shadow-xs transition-all cursor-pointer"
              >
                <span className="w-10 h-10 rounded-xl bg-[#EAF6F5] text-[#149B9B] group-hover:bg-[#149B9B] group-hover:text-white flex items-center justify-center transition-colors">
                  <UserSearch className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-[11px] sm:text-xs font-semibold text-[#1E3538] text-center leading-tight">
                  Görevli Bul
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="group flex flex-col items-center justify-center gap-2 p-3 min-h-[88px] rounded-2xl bg-white border border-[#E1EEEC] hover:border-[#149B9B] shadow-xs transition-all cursor-pointer"
              >
                <span className="w-10 h-10 rounded-xl bg-[#EAF6F5] text-[#149B9B] group-hover:bg-[#149B9B] group-hover:text-white flex items-center justify-center transition-colors">
                  <Shield className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-[11px] sm:text-xs font-semibold text-[#1E3538] text-center leading-tight">
                  Hizmetler
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenEmergencyModal}
                className="group flex flex-col items-center justify-center gap-2 p-3 min-h-[88px] rounded-2xl bg-white border border-[#F3DDD4] hover:border-[#D96B38] shadow-xs transition-all cursor-pointer"
              >
                <span className="w-10 h-10 rounded-xl bg-[#FCEEE8] text-[#D96B38] group-hover:bg-[#D96B38] group-hover:text-white flex items-center justify-center transition-colors">
                  <Siren className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-[11px] sm:text-xs font-semibold text-[#1E3538] text-center leading-tight">
                  Acil Durum
                </span>
              </button>
            </div>
          </section>

          {/* Security Readiness Score Card matching Screen 2 */}
          <section
            aria-label="Tesis Güvenlik Skoru"
            className="rounded-3xl bg-white border border-[#E1EEEC] p-5 shadow-[0_10px_28px_rgba(16,35,37,0.04)]"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-[#102325]">
                Tesis Güvenlik Skoru
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('inspection')}
                className="text-xs font-semibold text-[#149B9B] hover:text-[#0D7B7B] cursor-pointer min-h-[36px] px-2"
              >
                Detaylı Denetim
              </button>
            </div>

            <div className="flex items-center gap-5">
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 88 88" aria-hidden="true">
                  <circle
                    cx="44"
                    cy="44"
                    r={radius}
                    fill="none"
                    stroke="#E5F1F0"
                    strokeWidth="8"
                  />
                  <circle
                    cx="44"
                    cy="44"
                    r={radius}
                    fill="none"
                    stroke={
                      scoreSummary.score < 60
                        ? '#D96B38'
                        : scoreSummary.score < 82
                          ? '#C68A1E'
                          : '#149B9B'
                    }
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <span
                  data-testid="home-security-score"
                  className="absolute text-xl font-bold text-[#102325] tabular-nums"
                >
                  %{scoreSummary.score}
                </span>
              </div>

              <div className="min-w-0">
                <p className="text-base font-bold text-[#102325]">
                  {scoreSummary.headlineLabel} — {scoreSummary.statusLabel}
                </p>
                <p className="mt-1 text-sm text-[#556E71] leading-relaxed">
                  {scoreSummary.summaryText}
                </p>
                <p className="mt-2 text-xs text-[#698083] tabular-nums">
                  Açık Kayıt: {scoreSummary.openIncidentsCount} · Risk: {scoreSummary.riskLevel}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Right / Secondary Workspace Column (fills desktop cleanly, stacks neatly on mobile) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Active & Planned Shifts List */}
          <section className="rounded-3xl bg-white border border-[#E1EEEC] p-5 shadow-[0_10px_28px_rgba(16,35,37,0.04)]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#102325]">
                Aktif ve Planlı Nöbetler
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('booking')}
                className="text-xs font-semibold text-[#149B9B] hover:text-[#0D7B7B] cursor-pointer min-h-[36px] px-2"
              >
                + Yeni Ekle
              </button>
            </div>

            {shifts.length === 0 ? (
              <p className="text-sm text-[#5B6E70] py-4">
                Henüz kayıtlı vardiya bulunmuyor.
              </p>
            ) : (
              <ul className="divide-y divide-[#EEF4F3]" data-testid="home-shifts-list">
                {shifts.slice(0, 4).map((shift) => (
                  <li key={shift.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#102325] truncate">
                          {shift.serviceTitle}
                        </p>
                        <p className="text-xs text-[#5B6E70] mt-0.5 truncate">
                          {shift.facilityName} · {shift.officerName}
                        </p>
                        <p className="text-xs text-[#708689] mt-1 tabular-nums">
                          {formatTurkishDateLabel(shift.dateISO)} · {shift.timeSlot}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#149B9B] shrink-0">
                        {shift.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Open Security Alerts / Incidents Summary */}
          <section className="rounded-3xl bg-white border border-[#E1EEEC] p-5 shadow-[0_10px_28px_rgba(16,35,37,0.04)]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-[#102325]">
                Açık Saha Kayıtları
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('inspection')}
                className="text-xs font-semibold text-[#149B9B] hover:text-[#0D7B7B] cursor-pointer min-h-[36px] px-2"
              >
                İncele
              </button>
            </div>

            {openIncidents.length === 0 ? (
              <p className="text-sm text-[#4F6B6E] py-2">
                Tüm saha bölgeleri temiz, açık güvenlik uyarısı yok.
              </p>
            ) : (
              <ul className="divide-y divide-[#EEF4F3]">
                {openIncidents.slice(0, 3).map((inc) => (
                  <li key={inc.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-semibold text-[#102325]">
                      {inc.title}
                    </p>
                    <p className="text-xs text-[#5B6E70] mt-0.5">
                      {inc.zoneName} · Önem: {inc.severity} · {inc.reportedAt}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
