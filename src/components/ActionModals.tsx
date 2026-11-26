import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  QrCode,
  Search,
  ShieldCheck,
  Siren,
  Star,
  X,
} from 'lucide-react';
import type {
  IncidentSeverity,
  NotificationItem,
  SecurityOfficer,
  SecurityZone,
} from '../types/security';
import { filterOfficers } from '../utils/securityLogic';

interface OfficersModalProps {
  officers: SecurityOfficer[];
  onClose: () => void;
  onAssignOfficer: (officerId: string) => void;
}

export function OfficersModal({
  officers,
  onClose,
  onAssignOfficer,
}: OfficersModalProps) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(
    () => filterOfficers(officers, query),
    [officers, query],
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="officers-modal-title"
    >
      <div className="w-full max-w-lg rounded-3xl bg-white border border-[#E1EEEC] p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 id="officers-modal-title" className="text-lg font-bold text-[#102325]">
              Sertifikalı 5188 Görevlileri
            </h2>
            <p className="text-xs text-[#5B6E70]">
              Ad, uzmanlık veya sicil numarası ile arayın
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Görevli arama penceresini kapat"
            className="w-10 h-10 rounded-full bg-[#F4F8F7] text-[#284245] hover:bg-[#E1EEEC] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="relative">
          <label htmlFor="officer-search-input" className="sr-only">
            Görevli ara
          </label>
          <Search
            className="w-4 h-4 text-[#6D8588] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="officer-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Örn: Emre, 5188-IST veya Elektronik..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#F4F8F7] border border-[#D8E7E5] text-sm text-[#102325] focus:outline-none focus:border-[#149B9B]"
          />
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-[#5B6E70] py-4 text-center">
            Eşleşen görevli bulunamadı.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {filtered.map((officer) => (
              <li
                key={officer.id}
                className="rounded-2xl bg-[#F8FBFA] border border-[#E3EFED] p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-11 h-11 rounded-full font-bold text-sm flex items-center justify-center shrink-0 ${officer.avatarTone}`}
                  >
                    {officer.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#102325] truncate">
                      {officer.name}
                    </p>
                    <p className="text-xs text-[#556E71] truncate">
                      {officer.role} · {officer.badgeNo}
                    </p>
                    <p className="text-xs text-[#3C5558] inline-flex items-center gap-1 mt-0.5 tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-[#E59A2E] text-[#E59A2E]" aria-hidden="true" />
                      <span>{officer.rating.toFixed(1)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{officer.armedCertified ? 'Silahlı Yetkili' : 'Silahsız Yetkili'}</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onAssignOfficer(officer.id)}
                  className="min-h-[38px] px-3.5 rounded-full bg-[#149B9B] hover:bg-[#0F8282] text-white text-xs font-semibold shrink-0 cursor-pointer whitespace-nowrap"
                >
                  Görevlendir
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

interface EmergencyModalProps {
  zones: SecurityZone[];
  onClose: () => void;
  onDispatchEmergency: (payload: {
    title: string;
    zoneId: string;
    severity: IncidentSeverity;
    description: string;
  }) => void;
}

export function EmergencyModal({
  zones,
  onClose,
  onDispatchEmergency,
}: EmergencyModalProps) {
  const [zoneId, setZoneId] = useState(zones[0]?.id || '');
  const [category, setCategory] = useState('İzinsiz Giriş / İhlal');
  const [severity, setSeverity] = useState<IncidentSeverity>('Yüksek');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || description.trim().length < 5) {
      setError('Lütfen müdahale ekibi için kısa bir durum açıklaması girin.');
      return;
    }
    setError('');
    onDispatchEmergency({
      title: category,
      zoneId,
      severity,
      description: description.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-modal-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#F2DCD2] p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-2xl bg-[#FCEEE8] text-[#D96B38] flex items-center justify-center">
              <Siren className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="emergency-modal-title" className="text-lg font-bold text-[#102325]">
                Acil Müdahale Çağrısı
              </h2>
              <p className="text-xs text-[#5B6E70]">
                Komuta merkezi ve saha amirine anlık uyarı
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Acil durum penceresini kapat"
            className="w-10 h-10 rounded-full bg-[#F4F8F7] text-[#284245] hover:bg-[#E1EEEC] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label
              htmlFor="emergency-type"
              className="block text-xs font-semibold text-[#3C5558] mb-1"
            >
              Olay Türü
            </label>
            <select
              id="emergency-type"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F4F8F7] border border-[#D8E7E5] text-sm text-[#102325]"
            >
              <option value="İzinsiz Giriş / İhlal">İzinsiz Giriş / İhlal</option>
              <option value="Kamera / Alarm Kesintisi">Kamera / Alarm Kesintisi</option>
              <option value="Acil Takviye Personel">Acil Takviye Personel</option>
              <option value="Yangın / Teknik Tehlike">Yangın / Teknik Tehlike</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="emergency-zone"
              className="block text-xs font-semibold text-[#3C5558] mb-1"
            >
              Olay Bölgesi
            </label>
            <select
              id="emergency-zone"
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F4F8F7] border border-[#D8E7E5] text-sm text-[#102325]"
            >
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.code} · {z.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#3C5558] mb-1">
              Aciliyet Seviyesi
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['Düşük', 'Orta', 'Yüksek'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSeverity(lvl)}
                  className={`min-h-[40px] rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    severity === lvl
                      ? 'bg-[#D96B38] text-white'
                      : 'bg-[#F4F8F7] text-[#355154]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="emergency-desc"
              className="block text-xs font-semibold text-[#3C5558] mb-1"
            >
              Durum Açıklaması
            </label>
            <textarea
              id="emergency-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Örn: Kuzey kapısı çevresinde yetkisiz araç tespit edildi."
              className="w-full p-3.5 rounded-xl bg-[#F4F8F7] border border-[#D8E7E5] text-sm text-[#102325] focus:outline-none focus:border-[#D96B38]"
            />
            {error && (
              <p role="alert" className="mt-1 text-xs font-medium text-[#C54B22]">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-full bg-[#D96B38] hover:bg-[#BE5829] text-white font-semibold text-sm shadow-md transition-colors cursor-pointer"
          >
            Ekip Yönlendir ve Kayıt Aç
          </button>
        </form>
      </div>
    </div>
  );
}

interface NotificationsModalProps {
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onClose: () => void;
}

export function NotificationsModal({
  notifications,
  onMarkAllRead,
  onClose,
}: NotificationsModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-modal-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#E1EEEC] p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3">
          <h2 id="notifications-modal-title" className="text-lg font-bold text-[#102325]">
            Bildirimler
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-xs font-semibold text-[#149B9B] hover:text-[#0D7B7B] min-h-[36px] px-2 cursor-pointer"
            >
              Tümünü Okundu Yap
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Bildirimleri kapat"
              className="w-10 h-10 rounded-full bg-[#F4F8F7] text-[#284245] hover:bg-[#E1EEEC] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <ul className="space-y-2.5">
          {notifications.map((item) => (
            <li
              key={item.id}
              className={`rounded-2xl p-3.5 border ${
                item.read
                  ? 'bg-[#F8FBFA] border-[#E8F1F0]'
                  : 'bg-[#ECF8F7] border-[#BBE2DF]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#102325]">{item.title}</p>
                <span className="text-[11px] text-[#5B6E70] shrink-0">
                  {item.timeLabel}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#4F686B]">{item.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

interface QrVerifyModalProps {
  officers: SecurityOfficer[];
  onClose: () => void;
}

export function QrVerifyModal({ officers, onClose }: QrVerifyModalProps) {
  const [badgeInput, setBadgeInput] = useState('5188-IST-4092');
  const matched = officers.find(
    (o) => o.badgeNo.toLowerCase() === badgeInput.trim().toLowerCase(),
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-verify-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#E1EEEC] p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-2xl bg-[#EAF6F5] text-[#149B9B] flex items-center justify-center">
              <QrCode className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="qr-verify-title" className="text-lg font-bold text-[#102325]">
                5188 Kimlik Doğrulama
              </h2>
              <p className="text-xs text-[#5B6E70]">
                Görevli sicil numarası ile anlık yetki kontrolü
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kimlik doğrulama penceresini kapat"
            className="w-10 h-10 rounded-full bg-[#F4F8F7] text-[#284245] hover:bg-[#E1EEEC] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div>
          <label
            htmlFor="badge-verify-input"
            className="block text-xs font-semibold text-[#3C5558] mb-1.5"
          >
            5188 Sicil / Kart Numarası
          </label>
          <input
            id="badge-verify-input"
            type="text"
            value={badgeInput}
            onChange={(e) => setBadgeInput(e.target.value)}
            placeholder="5188-IST-4092"
            className="w-full min-h-[44px] px-4 rounded-xl bg-[#F4F8F7] border border-[#D8E7E5] text-sm font-mono text-[#102325] focus:outline-none focus:border-[#149B9B]"
          />
        </div>

        {matched ? (
          <div className="rounded-2xl bg-[#EAF6F5] border border-[#BEE3E0] p-4 flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#149B9B] shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-[#102325]">{matched.name}</p>
              <p className="text-xs text-[#3F6366]">
                {matched.role} · {matched.armedCertified ? 'Silahlı' : 'Silahsız'} Kart
                Geçerli
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#FBF4F0] border border-[#F0D5CB] p-4 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#C54B22] shrink-0" aria-hidden="true" />
            <p className="text-xs text-[#8C3B1E]">
              Bu sicil numarasıyla eşleşen aktif personel bulunamadı. Örnek: 5188-IST-4092
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
