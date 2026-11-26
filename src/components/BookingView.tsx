import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Star,
  Trash2,
} from 'lucide-react';
import type {
  SecurityOfficer,
  SecurityService,
  ShiftBooking,
} from '../types/security';
import {
  formatTurkishDateLabel,
  getCalendarDays,
  validateShiftBooking,
} from '../utils/securityLogic';
import { AVAILABLE_TIME_SLOTS } from '../data/seedData';

interface BookingViewProps {
  services: SecurityService[];
  officers: SecurityOfficer[];
  shifts: ShiftBooking[];
  initialServiceId?: string;
  initialOfficerId?: string;
  initialDateISO?: string;
  initialTimeSlot?: string;
  initialFacilityName?: string;
  editingShiftId?: string | null;
  onConfirmBooking: (booking: Omit<ShiftBooking, 'id' | 'status'>, editShiftId?: string | null) => void;
  onCancelShift: (shiftId: string) => void;
  onBack: () => void;
}

const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const MONTH_NAMES = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

export function BookingView({
  services,
  officers,
  shifts,
  initialServiceId,
  initialOfficerId,
  initialDateISO,
  initialTimeSlot,
  initialFacilityName,
  editingShiftId,
  onConfirmBooking,
  onCancelShift,
  onBack,
}: BookingViewProps) {
  const [subTab, setSubTab] = useState<'plan' | 'list'>('plan');
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(10); // November 2026

  const [selectedDateISO, setSelectedDateISO] = useState(
    initialDateISO || '2026-11-28',
  );
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(
    initialTimeSlot || '10:30',
  );
  const [selectedServiceId, setSelectedServiceId] = useState(
    initialServiceId || services[0]?.id || '',
  );
  const [selectedOfficerId, setSelectedOfficerId] = useState(
    initialOfficerId || officers[0]?.id || '',
  );
  const [facilityName, setFacilityName] = useState(
    initialFacilityName || 'Levent Finans Plaza',
  );
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedToast, setConfirmedToast] = useState('');

  const calendarCells = useMemo(
    () => getCalendarDays(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateShiftBooking({
      facilityName,
      dateISO: selectedDateISO,
      timeSlot: selectedTimeSlot,
      officerId: selectedOfficerId,
      serviceId: selectedServiceId,
    });

    if (!result.valid) {
      setErrors(result.errors as Record<string, string>);
      return;
    }

    const service = services.find((s) => s.id === selectedServiceId);
    const officer = officers.find((o) => o.id === selectedOfficerId);
    if (!service || !officer) {
      return;
    }

    setErrors({});
    onConfirmBooking(
      {
        serviceId: service.id,
        serviceTitle: service.title,
        officerId: officer.id,
        officerName: officer.name,
        officerRole: officer.role,
        facilityName: facilityName.trim(),
        dateISO: selectedDateISO,
        timeSlot: selectedTimeSlot,
        notes: notes.trim() || undefined,
      },
      editingShiftId,
    );

    setConfirmedToast(
      `${facilityName.trim()} için ${formatTurkishDateLabel(selectedDateISO)} · ${selectedTimeSlot} görevi onaylandı.`,
    );
    setSubTab('list');
  };

  return (
    <div className="space-y-6">
      {/* Header matching Screen 4 */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Ana sayfaya dön"
            className="w-11 h-11 rounded-full bg-white border border-[#E1EEEC] text-[#102325] hover:border-[#149B9B] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#102325] tracking-tight">
              {editingShiftId ? 'Nöbeti Yeniden Planla' : 'Nöbet ve Keşif Planla'}
            </h1>
            <p className="text-xs text-[#5B6E70]">
              Tarih, saat ve sorumlu güvenlik amiri seçimi
            </p>
          </div>
        </div>

        {/* Sub-view Switcher: Plan vs Scheduled List */}
        <div className="inline-flex items-center p-1 rounded-full bg-white border border-[#E1EEEC]">
          <button
            type="button"
            onClick={() => setSubTab('plan')}
            className={`min-h-[38px] px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'plan'
                ? 'bg-[#149B9B] text-white'
                : 'text-[#4B6669] hover:text-[#102325]'
            }`}
          >
            Yeni Planla
          </button>
          <button
            type="button"
            onClick={() => setSubTab('list')}
            className={`min-h-[38px] px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
              subTab === 'list'
                ? 'bg-[#149B9B] text-white'
                : 'text-[#4B6669] hover:text-[#102325]'
            }`}
          >
            Nöbetlerim ({shifts.length})
          </button>
        </div>
      </div>

      {confirmedToast && (
        <div
          role="status"
          className="rounded-2xl bg-[#E6F5F4] border border-[#BDE4E1] px-4 py-3 flex items-center gap-3 text-sm text-[#0D5B5B]"
        >
          <CheckCircle2 className="w-5 h-5 text-[#149B9B] shrink-0" aria-hidden="true" />
          <span className="font-medium">{confirmedToast}</span>
        </div>
      )}

      {subTab === 'plan' ? (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Left Column: Calendar & Time Slots */}
          <div className="lg:col-span-6 space-y-5">
            {/* Monthly Calendar Card matching Screen 4 */}
            <section className="rounded-3xl bg-white border border-[#E1EEEC] p-5 shadow-[0_10px_28px_rgba(16,35,37,0.04)]">
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Önceki ay"
                  className="w-10 h-10 rounded-full hover:bg-[#F0F6F5] text-[#284245] flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <h2 className="text-base font-bold text-[#102325]">
                  {MONTH_NAMES[viewMonth]} {viewYear}
                </h2>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Sonraki ay"
                  className="w-10 h-10 rounded-full hover:bg-[#F0F6F5] text-[#284245] flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center mb-2">
                {WEEKDAYS.map((day) => (
                  <span
                    key={day}
                    className="text-xs font-medium text-[#6A8184] py-1"
                  >
                    {day}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {calendarCells.map((cell) => {
                  const isSelected = cell.dateISO === selectedDateISO;
                  return (
                    <button
                      key={cell.dateISO}
                      type="button"
                      onClick={() => setSelectedDateISO(cell.dateISO)}
                      aria-label={formatTurkishDateLabel(cell.dateISO)}
                      aria-pressed={isSelected}
                      className={`h-10 rounded-full text-sm font-medium tabular-nums flex items-center justify-center transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#149B9B] text-white font-bold shadow-sm'
                          : cell.inCurrentMonth
                            ? 'text-[#102325] hover:bg-[#EAF6F5]'
                            : 'text-[#B2C4C6] hover:bg-[#F4F8F7]'
                      }`}
                    >
                      {cell.dayNumber}
                    </button>
                  );
                })}
              </div>
              {errors.dateISO && (
                <p className="mt-2 text-xs text-[#C54B22]">{errors.dateISO}</p>
              )}
            </section>

            {/* Available Time Grid matching Screen 4 */}
            <section className="rounded-3xl bg-white border border-[#E1EEEC] p-5 shadow-[0_10px_28px_rgba(16,35,37,0.04)]">
              <h2 className="text-sm font-bold text-[#102325] mb-3">
                Müsait Vardiya / Keşif Saati
              </h2>
              <div className="grid grid-cols-3 gap-2.5">
                {AVAILABLE_TIME_SLOTS.map((slot) => {
                  const active = selectedTimeSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedTimeSlot(slot)}
                      aria-pressed={active}
                      className={`min-h-[44px] rounded-2xl text-xs sm:text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#149B9B] text-white shadow-sm'
                          : 'bg-[#F3F7F6] text-[#284245] hover:bg-[#E4F1F0]'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
              {errors.timeSlot && (
                <p className="mt-2 text-xs text-[#C54B22]">{errors.timeSlot}</p>
              )}
            </section>
          </div>

          {/* Right Column: Facility, Service, Officer & Confirm CTA */}
          <div className="lg:col-span-6 space-y-5">
            <section className="rounded-3xl bg-white border border-[#E1EEEC] p-5 shadow-[0_10px_28px_rgba(16,35,37,0.04)] space-y-4">
              <div>
                <label
                  htmlFor="booking-facility"
                  className="block text-xs font-semibold text-[#3C5558] mb-1.5"
                >
                  Tesis / Nokta Adı
                </label>
                <input
                  id="booking-facility"
                  type="text"
                  value={facilityName}
                  onChange={(e) => setFacilityName(e.target.value)}
                  placeholder="Örn: Merkez Plaza — Ana Nizamiye"
                  className="w-full min-h-[46px] px-4 rounded-2xl bg-[#F4F8F7] border border-[#DCEAE8] text-sm text-[#102325] focus:outline-none focus:border-[#149B9B]"
                />
                {errors.facilityName && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#C54B22]">
                    {errors.facilityName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-service"
                  className="block text-xs font-semibold text-[#3C5558] mb-1.5"
                >
                  Güvenlik Hizmeti
                </label>
                <select
                  id="booking-service"
                  value={selectedServiceId}
                  onChange={(e) => setSelectedServiceId(e.target.value)}
                  className="w-full min-h-[46px] px-4 rounded-2xl bg-[#F4F8F7] border border-[#DCEAE8] text-sm text-[#102325] focus:outline-none focus:border-[#149B9B]"
                >
                  {services.map((srv) => (
                    <option key={srv.id} value={srv.id}>
                      {srv.title} ({srv.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="block text-xs font-semibold text-[#3C5558] mb-1.5"
                >
                  Görev Notu (İsteğe Bağlı)
                </label>
                <input
                  id="booking-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Örn: Ziyaretçi kart okuyucu kontrolü"
                  className="w-full min-h-[46px] px-4 rounded-2xl bg-[#F4F8F7] border border-[#DCEAE8] text-sm text-[#102325] focus:outline-none focus:border-[#149B9B]"
                />
              </div>
            </section>

            {/* Officer Selector Card matching Screen 4 */}
            <section className="rounded-3xl bg-white border border-[#E1EEEC] p-5 shadow-[0_10px_28px_rgba(16,35,37,0.04)]">
              <h2 className="text-sm font-bold text-[#102325] mb-3">
                Sorumlu Güvenlik Amiri
              </h2>
              <div className="space-y-2.5">
                {officers.map((officer) => {
                  const selected = officer.id === selectedOfficerId;
                  return (
                    <button
                      key={officer.id}
                      type="button"
                      onClick={() => setSelectedOfficerId(officer.id)}
                      aria-pressed={selected}
                      className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#EAF6F5] border-[#149B9B]'
                          : 'bg-[#F8FBFA] border-[#E5F0EE] hover:border-[#B6DFDD]'
                      }`}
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
                          <p className="mt-0.5 text-xs text-[#3C5558] inline-flex items-center gap-1 tabular-nums">
                            <Star
                              className="w-3.5 h-3.5 fill-[#E59A2E] text-[#E59A2E]"
                              aria-hidden="true"
                            />
                            <span className="font-semibold">{officer.rating.toFixed(1)}</span>
                            <span className="text-[#6E8487]">
                              ({officer.reviewCount} değerlendirme)
                            </span>
                          </p>
                        </div>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 ${
                          selected ? 'text-[#149B9B]' : 'text-[#92A7AA]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
              {errors.officerId && (
                <p className="mt-2 text-xs text-[#C54B22]">{errors.officerId}</p>
              )}
            </section>

            <button
              type="submit"
              className="w-full min-h-[52px] px-6 rounded-full bg-[#149B9B] hover:bg-[#0F8282] active:scale-[0.99] text-white font-semibold text-base shadow-[0_12px_28px_rgba(20,155,155,0.28)] transition-all cursor-pointer"
            >
              {editingShiftId ? 'Değişiklikleri Onayla' : 'Görevi Onayla'}
            </button>
          </div>
        </form>
      ) : (
        /* Active / Scheduled Shifts List */
        <section className="rounded-3xl bg-white border border-[#E1EEEC] p-5 shadow-[0_10px_28px_rgba(16,35,37,0.04)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#102325]">
              Kayıtlı Nöbet ve Keşif Takvimi
            </h2>
            <button
              type="button"
              onClick={() => setSubTab('plan')}
              className="min-h-[40px] px-4 rounded-full bg-[#149B9B] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              + Yeni Planla
            </button>
          </div>

          {shifts.length === 0 ? (
            <p className="text-sm text-[#5B6E70] py-6 text-center">
              Planlanmış nöbet bulunmuyor. Yeni planla sekmesinden oluşturabilirsiniz.
            </p>
          ) : (
            <div className="divide-y divide-[#EEF4F3]" data-testid="scheduled-shifts-list">
              {shifts.map((shift) => (
                <div
                  key={shift.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[#149B9B] font-semibold">
                      <span>{shift.status}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatTurkishDateLabel(shift.dateISO)} · {shift.timeSlot}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-bold text-[#102325]">
                      {shift.facilityName}
                    </h3>
                    <p className="text-xs text-[#556E71] mt-0.5">
                      {shift.serviceTitle} · {shift.officerName} ({shift.officerRole})
                    </p>
                    {shift.notes && (
                      <p className="text-xs text-[#6F8689] mt-1">{shift.notes}</p>
                    )}
                  </div>

                  {shift.status !== 'Tamamlandı' && (
                    <button
                      type="button"
                      onClick={() => onCancelShift(shift.id)}
                      aria-label={`${shift.facilityName} nöbetini iptal et`}
                      className="min-h-[40px] px-3.5 rounded-full border border-[#F0D5CB] text-[#B84A24] hover:bg-[#FCEEE8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-center whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Kaldır</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
