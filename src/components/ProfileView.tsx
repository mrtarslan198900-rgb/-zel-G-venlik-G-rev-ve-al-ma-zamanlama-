import React, { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  CreditCard,
  FileText,
  HelpCircle,
  History,
  Settings,
  Shield,
  X,
} from 'lucide-react';
import type {
  AppView,
  SecurityIncident,
  ShiftBooking,
  UserProfile,
} from '../types/security';
import { formatTurkishDateLabel } from '../utils/securityLogic';

interface ProfileViewProps {
  profile: UserProfile;
  shifts: ShiftBooking[];
  incidents: SecurityIncident[];
  onToggleReminders: () => void;
  onUpdatePhone: (phone: string) => void;
  onNavigate: (view: AppView) => void;
  onResetDemoData: () => void;
  onBack: () => void;
}

type ActiveModalType =
  | null
  | 'logs'
  | 'license'
  | 'payment'
  | 'history'
  | 'faq'
  | 'settings';

export function ProfileView({
  profile,
  shifts,
  incidents,
  onToggleReminders,
  onUpdatePhone,
  onNavigate,
  onResetDemoData,
  onBack,
}: ProfileViewProps) {
  const [modal, setModal] = useState<ActiveModalType>(null);
  const [phoneInput, setPhoneInput] = useState(profile.phone);

  const initials = profile.fullName
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneInput.trim()) {
      onUpdatePhone(phoneInput.trim());
    }
    setModal(null);
  };

  return (
    <div className="space-y-6">
      {/* Header matching Screen 6 */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Ana sayfaya dön"
            className="w-11 h-11 rounded-full bg-white border border-[#E1EEEC] text-[#102325] hover:border-[#149B9B] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-[#102325] tracking-tight">
            Profilim
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setPhoneInput(profile.phone);
            setModal('settings');
          }}
          aria-label="Hesap ayarlarını düzenle"
          className="w-11 h-11 rounded-full bg-white border border-[#E1EEEC] text-[#102325] hover:border-[#149B9B] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
        >
          <Settings className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Profile Identity Card */}
        <section className="lg:col-span-5 rounded-3xl bg-white border border-[#E1EEEC] p-5 sm:p-6 shadow-[0_10px_28px_rgba(16,35,37,0.04)]">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#23B3B3] to-[#0E7C7C] text-white font-bold text-xl flex items-center justify-center shrink-0 shadow-sm">
              {initials}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-[#102325] truncate">
                {profile.fullName}
              </h2>
              <p className="text-xs text-[#556E71] truncate">{profile.email}</p>
              <p className="text-xs text-[#556E71] mt-0.5 tabular-nums">
                {profile.phone}
              </p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#EFF5F4] space-y-1.5 text-xs text-[#556E71]">
            <p className="font-semibold text-[#102325]">{profile.companyName}</p>
            <p className="tabular-nums">Yetki Belge No: {profile.licenseNumber}</p>
          </div>
        </section>

        {/* Settings & Records List matching Screen 6 */}
        <section className="lg:col-span-7 rounded-3xl bg-white border border-[#E1EEEC] p-2 sm:p-3 shadow-[0_10px_28px_rgba(16,35,37,0.04)] divide-y divide-[#F0F6F5]">
          <button
            type="button"
            onClick={() => setModal('logs')}
            className="w-full min-h-[58px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F7FBFB] rounded-2xl transition-colors text-left cursor-pointer"
          >
            <span className="flex items-center gap-3.5">
              <span className="w-9 h-9 rounded-xl bg-[#EAF6F5] text-[#149B9B] flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-[#102325]">
                Güvenlik Kayıtları
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#7D9396]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setModal('license')}
            className="w-full min-h-[58px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F7FBFB] rounded-2xl transition-colors text-left cursor-pointer"
          >
            <span className="flex items-center gap-3.5">
              <span className="w-9 h-9 rounded-xl bg-[#EAF6F5] text-[#149B9B] flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-[#102325]">
                5188 Lisans &amp; Sigorta Bilgileri
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#7D9396]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setModal('payment')}
            className="w-full min-h-[58px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F7FBFB] rounded-2xl transition-colors text-left cursor-pointer"
          >
            <span className="flex items-center gap-3.5">
              <span className="w-9 h-9 rounded-xl bg-[#EAF6F5] text-[#149B9B] flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-[#102325]">
                Faturalandırma &amp; Ödeme
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#7D9396]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setModal('history')}
            className="w-full min-h-[58px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F7FBFB] rounded-2xl transition-colors text-left cursor-pointer"
          >
            <span className="flex items-center gap-3.5">
              <span className="w-9 h-9 rounded-xl bg-[#EAF6F5] text-[#149B9B] flex items-center justify-center shrink-0">
                <History className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-[#102325]">
                Nöbet &amp; Görev Geçmişi
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#7D9396]" aria-hidden="true" />
          </button>

          {/* Working Reminders Toggle Switch matching Screen 6 */}
          <div className="min-h-[58px] px-4 py-3 flex items-center justify-between gap-3">
            <span className="flex items-center gap-3.5">
              <span className="w-9 h-9 rounded-xl bg-[#EAF6F5] text-[#149B9B] flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-[#102325]">
                Nöbet Hatırlatıcıları
              </span>
            </span>

            <button
              type="button"
              role="switch"
              aria-checked={profile.remindersEnabled}
              aria-label="Nöbet hatırlatıcılarını aç veya kapat"
              onClick={onToggleReminders}
              className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
                profile.remindersEnabled ? 'bg-[#149B9B]' : 'bg-[#CBDAD8]'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                  profile.remindersEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setModal('faq')}
            className="w-full min-h-[58px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F7FBFB] rounded-2xl transition-colors text-left cursor-pointer"
          >
            <span className="flex items-center gap-3.5">
              <span className="w-9 h-9 rounded-xl bg-[#EAF6F5] text-[#149B9B] flex items-center justify-center shrink-0">
                <HelpCircle className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-[#102325]">
                SSS &amp; 7/24 Destek
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#7D9396]" aria-hidden="true" />
          </button>
        </section>
      </div>

      {/* Modal for Profile Rows */}
      {modal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-modal-title"
        >
          <div className="w-full max-w-lg rounded-3xl bg-white border border-[#E1EEEC] p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-3">
              <h2 id="profile-modal-title" className="text-lg font-bold text-[#102325]">
                {modal === 'logs' && 'Güvenlik Kayıtları'}
                {modal === 'license' && '5188 Lisans & Sigorta Bilgileri'}
                {modal === 'payment' && 'Faturalandırma & Ödeme'}
                {modal === 'history' && 'Nöbet & Görev Geçmişi'}
                {modal === 'faq' && 'SSS & 7/24 Destek'}
                {modal === 'settings' && 'Hesap Ayarları'}
              </h2>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label="Pencereyi kapat"
                className="w-10 h-10 rounded-full bg-[#F4F8F7] text-[#284245] hover:bg-[#E1EEEC] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {modal === 'logs' && (
              <div className="space-y-3">
                <p className="text-sm text-[#556E71]">
                  Toplam {incidents.length} saha kaydı arşivlenmiştir.
                </p>
                {incidents.map((inc) => (
                  <div
                    key={inc.id}
                    className="rounded-2xl bg-[#F6FAFA] border border-[#E3EFED] p-3.5"
                  >
                    <p className="text-xs text-[#5B6E70]">
                      {inc.zoneName} · {inc.reportedAt}
                    </p>
                    <p className="text-sm font-bold text-[#102325] mt-0.5">
                      {inc.title}
                    </p>
                    <p className="text-xs text-[#149B9B] font-semibold mt-1">
                      Durum: {inc.resolved ? 'Çözüldü' : 'Açık'}
                    </p>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setModal(null);
                    onNavigate('inspection');
                  }}
                  className="w-full min-h-[44px] rounded-full bg-[#149B9B] text-white text-sm font-semibold cursor-pointer"
                >
                  Tesis Denetimine Git
                </button>
              </div>
            )}

            {modal === 'license' && (
              <div className="space-y-3 text-sm text-[#355154]">
                <div className="rounded-2xl bg-[#F6FAFA] border border-[#E3EFED] p-4 space-y-1.5">
                  <p className="text-xs text-[#5B6E70]">Kurum Unvanı</p>
                  <p className="font-bold text-[#102325]">{profile.companyName}</p>
                </div>
                <div className="rounded-2xl bg-[#F6FAFA] border border-[#E3EFED] p-4 space-y-1.5">
                  <p className="text-xs text-[#5B6E70]">5188 Faaliyet İzin Belgesi</p>
                  <p className="font-bold text-[#102325] tabular-nums">
                    {profile.licenseNumber}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F6FAFA] border border-[#E3EFED] p-4 space-y-1.5">
                  <p className="text-xs text-[#5B6E70]">Mali Sorumluluk Sigortası</p>
                  <p className="font-bold text-[#102325]">
                    {profile.insurancePolicy}
                  </p>
                </div>
              </div>
            )}

            {modal === 'payment' && (
              <div className="space-y-3 text-sm text-[#355154]">
                <div className="rounded-2xl bg-[#F6FAFA] border border-[#E3EFED] p-4 space-y-1">
                  <p className="text-xs text-[#5B6E70]">Kayıtlı Ödeme Yöntemi</p>
                  <p className="font-bold text-[#102325]">{profile.paymentSummary}</p>
                </div>
                <p className="text-xs text-[#5B6E70]">
                  Aylık koruma ve izleme faturaları her ayın 1. iş gününde otomatik olarak
                  kesilir.
                </p>
              </div>
            )}

            {modal === 'history' && (
              <div className="space-y-2.5">
                {shifts.map((shift) => (
                  <div
                    key={shift.id}
                    className="rounded-2xl bg-[#F6FAFA] border border-[#E3EFED] p-3.5"
                  >
                    <p className="text-xs font-semibold text-[#149B9B] tabular-nums">
                      {formatTurkishDateLabel(shift.dateISO)} · {shift.timeSlot} ·{' '}
                      {shift.status}
                    </p>
                    <p className="text-sm font-bold text-[#102325] mt-0.5">
                      {shift.facilityName}
                    </p>
                    <p className="text-xs text-[#556E71]">
                      {shift.serviceTitle} · {shift.officerName}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {modal === 'faq' && (
              <div className="space-y-3 text-sm text-[#355154]">
                <div className="rounded-2xl bg-[#F6FAFA] p-4">
                  <p className="font-bold text-[#102325]">
                    5188 kimlik doğrulaması nasıl yapılır?
                  </p>
                  <p className="mt-1 text-xs text-[#556E71] leading-relaxed">
                    Ana sayfadaki QR simgesine dokunarak personelin sicil numarasını anlık
                    sorgulayabilirsiniz.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F6FAFA] p-4">
                  <p className="font-bold text-[#102325]">
                    Acil durum bildirimi nereye ulaşır?
                  </p>
                  <p className="mt-1 text-xs text-[#556E71] leading-relaxed">
                    Bildirim anında 7/24 Komuta Merkezine ve görevli saha amirine iletilir,
                    tesis denetim kaydına işlenir.
                  </p>
                </div>
                <p className="text-xs font-semibold text-[#149B9B] tabular-nums">
                  7/24 Komuta Hattı: 444 51 88
                </p>
              </div>
            )}

            {modal === 'settings' && (
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div>
                  <label
                    htmlFor="profile-phone-input"
                    className="block text-xs font-semibold text-[#3C5558] mb-1.5"
                  >
                    İletişim Telefonu
                  </label>
                  <input
                    id="profile-phone-input"
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#F4F8F7] border border-[#D8E7E5] text-sm text-[#102325] focus:outline-none focus:border-[#149B9B]"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemoData();
                      setModal(null);
                    }}
                    className="min-h-[42px] px-4 rounded-full border border-[#E1EEEC] text-xs font-semibold text-[#556E71] hover:bg-[#F4F8F7] cursor-pointer"
                  >
                    Demo Verilerini Sıfırla
                  </button>
                  <button
                    type="submit"
                    className="min-h-[42px] px-6 rounded-full bg-[#149B9B] text-white text-sm font-semibold cursor-pointer"
                  >
                    Kaydet
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
