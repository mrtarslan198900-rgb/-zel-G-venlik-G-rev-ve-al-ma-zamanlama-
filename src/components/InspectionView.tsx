import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MoreHorizontal,
  ShieldCheck,
  X,
} from 'lucide-react';
import type {
  InspectionHistoryEntry,
  SecurityIncident,
  SecurityZone,
} from '../types/security';
import type { SecurityScoreSummary } from '../utils/securityLogic';
import { FacilityPerimeterVisual } from './SecurityIllustrations';

interface InspectionViewProps {
  zones: SecurityZone[];
  incidents: SecurityIncident[];
  history: InspectionHistoryEntry[];
  scoreSummary: SecurityScoreSummary;
  onMarkZoneChecked: (zoneId: string) => void;
  onResolveIncident: (incidentId: string) => void;
  onBack: () => void;
}

export function InspectionView({
  zones,
  incidents,
  history,
  scoreSummary,
  onMarkZoneChecked,
  onResolveIncident,
  onBack,
}: InspectionViewProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'analysis'>(
    'overview',
  );
  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    zones[2]?.id || zones[0]?.id || '',
  );
  const [reportModalOpen, setReportModalOpen] = useState(false);

  const selectedZone =
    zones.find((z) => z.id === selectedZoneId) || zones[0];

  const totalCheckpoints = zones.reduce((s, z) => s + z.checkpointCount, 0);
  const completedCheckpoints = zones.reduce(
    (s, z) => s + z.completedCheckpoints,
    0,
  );

  return (
    <div className="space-y-6">
      {/* Header matching Screen 5 */}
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
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#102325] tracking-tight">
              Tesis Güvenliği
            </h1>
            <p className="text-xs text-[#5B6E70]">
              Çevre Bölgeleri &amp; Devriye Denetim Merkezi
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setReportModalOpen(true)}
          aria-label="Tam denetim raporunu aç"
          className="w-11 h-11 rounded-full bg-white border border-[#E1EEEC] text-[#102325] hover:border-[#149B9B] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
        >
          <MoreHorizontal className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Top Segmented Tabs matching Screen 5 (Overview / History / Analysis) */}
      <div
        className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-[#E1EEEC]"
        role="tablist"
        aria-label="Denetim görünümleri"
      >
        {(
          [
            { key: 'overview', label: 'Genel Bakış' },
            { key: 'history', label: 'Geçmiş' },
            { key: 'analysis', label: 'Analiz' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.key)}
              className={`min-h-[40px] px-5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#149B9B] text-white shadow-xs'
                  : 'text-[#4B6669] hover:text-[#102325]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Centerpiece Circular Perimeter Visual Card */}
          <section className="lg:col-span-6 rounded-3xl bg-white border border-[#E1EEEC] p-6 shadow-[0_10px_28px_rgba(16,35,37,0.04)] flex flex-col items-center">
            <FacilityPerimeterVisual
              zones={zones}
              selectedZoneId={selectedZoneId}
              onSelectZone={setSelectedZoneId}
            />
            <p className="mt-3 text-xs text-[#5B6E70] text-center">
              Detay görmek ve devriye doğrulamak için haritadaki bölge koduna dokunun
            </p>

            {/* Quick Zone Selector Grid for Keyboard & Touch Accessibility */}
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2 w-full max-w-md">
              {zones.map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZoneId(zone.id)}
                  className={`min-h-[38px] px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
                    zone.id === selectedZoneId
                      ? 'bg-[#149B9B] text-white'
                      : 'bg-[#F3F7F6] text-[#355154] hover:bg-[#E1EEEC]'
                  }`}
                >
                  {zone.code} · {zone.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </section>

          {/* Right Column: Selected Zone + Overall Status + 3 Metrics + Report CTA */}
          <div className="lg:col-span-6 space-y-5">
            {selectedZone && (
              <section className="rounded-3xl bg-white border border-[#E1EEEC] p-5 shadow-[0_10px_28px_rgba(16,35,37,0.04)]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#5B6E70]">
                      Bölge {selectedZone.code} · Son Kontrol {selectedZone.lastChecked}
                    </p>
                    <h2 className="mt-0.5 text-lg font-bold text-[#102325]">
                      {selectedZone.name}
                    </h2>
                    <p className="mt-1 text-xs text-[#556E71] tabular-nums">
                      Sorumlu: {selectedZone.officerAssigned} · Devriye:{' '}
                      {selectedZone.completedCheckpoints}/{selectedZone.checkpointCount}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-bold shrink-0 ${
                      selectedZone.status === 'Uyarı'
                        ? 'text-[#C54B22]'
                        : selectedZone.status === 'Kontrol Bekliyor'
                          ? 'text-[#A67014]'
                          : 'text-[#149B9B]'
                    }`}
                  >
                    {selectedZone.status}
                  </span>
                </div>

                {selectedZone.status !== 'Güvenli' && (
                  <button
                    type="button"
                    onClick={() => onMarkZoneChecked(selectedZone.id)}
                    className="mt-4 min-h-[42px] px-4 rounded-full bg-[#EAF6F5] hover:bg-[#D8EEEC] text-[#0E6E6E] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Bölge Kontrolünü Tamamla</span>
                  </button>
                )}
              </section>
            )}

            {/* Overall Status Card matching Screen 5 */}
            <section className="rounded-3xl bg-white border border-[#E1EEEC] p-5 shadow-[0_10px_28px_rgba(16,35,37,0.04)] space-y-4">
              <div>
                <p className="text-xs font-medium text-[#5B6E70]">Genel Durum</p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <span className="text-xl font-bold text-[#102325]">
                    {scoreSummary.statusLabel}
                  </span>
                  <span
                    data-testid="inspection-score-value"
                    className="text-sm font-bold text-[#149B9B] tabular-nums"
                  >
                    %{scoreSummary.score}
                  </span>
                </div>
                <div className="mt-2.5 h-2.5 w-full rounded-full bg-[#E7F2F1] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#149B9B] transition-all duration-300"
                    style={{ width: `${scoreSummary.score}%` }}
                  />
                </div>
              </div>

              {/* 3-Column Metric Summary matching Screen 5 (Cavities / Plaque / Gum Health) */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="rounded-2xl bg-[#F5F9F8] p-3.5 text-center">
                  <p className="text-[11px] font-medium text-[#5B6E70]">
                    Açık İhlal
                  </p>
                  <p
                    data-testid="open-incidents-count"
                    className="mt-1 text-lg font-bold text-[#102325] tabular-nums"
                  >
                    {String(scoreSummary.openIncidentsCount).padStart(2, '0')}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F5F9F8] p-3.5 text-center">
                  <p className="text-[11px] font-medium text-[#5B6E70]">
                    Risk Seviyesi
                  </p>
                  <p className="mt-1 text-lg font-bold text-[#102325]">
                    {scoreSummary.riskLevel}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F5F9F8] p-3.5 text-center">
                  <p className="text-[11px] font-medium text-[#5B6E70]">
                    Çevre Hattı
                  </p>
                  <p className="mt-1 text-sm sm:text-base font-bold text-[#102325] truncate">
                    {scoreSummary.perimeterStatus}
                  </p>
                </div>
              </div>
            </section>

            {/* View Full Report CTA matching Screen 5 */}
            <button
              type="button"
              onClick={() => setReportModalOpen(true)}
              className="w-full min-h-[54px] pl-6 pr-2.5 py-2 rounded-full bg-[#149B9B] hover:bg-[#0F8282] text-white font-semibold text-base flex items-center justify-between shadow-[0_12px_28px_rgba(20,155,155,0.28)] transition-colors cursor-pointer"
            >
              <span>Tam Raporu Görüntüle</span>
              <span className="w-10 h-10 rounded-full bg-white text-[#149B9B] flex items-center justify-center">
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <section className="rounded-3xl bg-white border border-[#E1EEEC] p-5 sm:p-6 shadow-[0_10px_28px_rgba(16,35,37,0.04)]">
          <h2 className="text-base font-bold text-[#102325] mb-4">
            Geçmiş Saha Denetimleri
          </h2>
          <div className="divide-y divide-[#EEF4F3]">
            {history.map((entry) => (
              <div
                key={entry.id}
                className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-medium text-[#5B6E70]">
                    {entry.dateLabel} · Denetçi: {entry.inspector}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#102325]">
                    {entry.summary}
                  </p>
                  <p className="mt-0.5 text-xs text-[#698083] tabular-nums">
                    Tespit Edilen Bulgu: {entry.findingsCount}
                  </p>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <span className="text-lg font-bold text-[#149B9B] tabular-nums">
                    %{entry.score}
                  </span>
                  <p className="text-[11px] text-[#5B6E70]">Uyumluluk</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === 'analysis' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-3xl bg-white border border-[#E1EEEC] p-5 shadow-[0_10px_28px_rgba(16,35,37,0.04)] space-y-4">
            <h2 className="text-base font-bold text-[#102325]">
              Bölge Bazlı Devriye Tamamlama
            </h2>
            <div className="space-y-3">
              {zones.map((z) => {
                const pct = Math.round(
                  (z.completedCheckpoints / z.checkpointCount) * 100,
                );
                return (
                  <div key={z.id}>
                    <div className="flex items-center justify-between text-xs font-medium text-[#2E484B] mb-1">
                      <span>
                        {z.code} · {z.name}
                      </span>
                      <span className="tabular-nums font-semibold">
                        {z.completedCheckpoints}/{z.checkpointCount} (%{pct})
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#E9F3F2] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#149B9B]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-[#E1EEEC] p-5 shadow-[0_10px_28px_rgba(16,35,37,0.04)] space-y-3">
            <h2 className="text-base font-bold text-[#102325]">
              Operasyonel Özet
            </h2>
            <p className="text-sm text-[#556E71] leading-relaxed">
              Toplam {totalCheckpoints} NFC kontrol noktasının{' '}
              <strong className="text-[#102325] tabular-nums">
                {completedCheckpoints}
              </strong>{' '}
              tanesi aktif vardiya içinde doğrulandı.
            </p>
            <div className="pt-2 space-y-2 text-sm text-[#355154]">
              <p className="flex items-center justify-between border-b border-[#EEF4F3] pb-2">
                <span>Aktif Güvenlik Bölgesi</span>
                <span className="font-bold tabular-nums">{zones.length} Bölge</span>
              </p>
              <p className="flex items-center justify-between border-b border-[#EEF4F3] pb-2">
                <span>Çözülen Olay Oranı</span>
                <span className="font-bold tabular-nums">
                  {incidents.length > 0
                    ? `%${Math.round(
                        (incidents.filter((i) => i.resolved).length /
                          incidents.length) *
                          100,
                      )}`
                    : '%100'}
                </span>
              </p>
              <p className="flex items-center justify-between">
                <span>5188 Denetim Durumu</span>
                <span className="font-bold text-[#149B9B]">Güncel</span>
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Full Report Modal */}
      {reportModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="full-report-title"
        >
          <div className="w-full max-w-xl rounded-3xl bg-white border border-[#E1EEEC] p-6 shadow-2xl max-h-[85vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 id="full-report-title" className="text-lg font-bold text-[#102325]">
                  Tam Güvenlik Denetim Raporu
                </h2>
                <p className="text-xs text-[#5B6E70] tabular-nums">
                  Anlık Skor: %{scoreSummary.score} · Durum: {scoreSummary.statusLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                aria-label="Rapor penceresini kapat"
                className="w-10 h-10 rounded-full bg-[#F4F8F7] text-[#284245] hover:bg-[#E1EEEC] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#102325]">
                Açık ve Arşivlenen Olay Kayıtları
              </h3>
              {incidents.length === 0 ? (
                <p className="text-sm text-[#5B6E70]">Kayıtlı olay bulunmuyor.</p>
              ) : (
                <ul className="space-y-3">
                  {incidents.map((inc) => (
                    <li
                      key={inc.id}
                      className="rounded-2xl bg-[#F6FAFA] border border-[#E3EFED] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#5B6E70]">
                          {inc.zoneName} · {inc.reportedAt} · Önem: {inc.severity}
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-[#102325]">
                          {inc.title}
                        </p>
                        <p className="mt-1 text-xs text-[#556E71]">
                          {inc.description}
                        </p>
                      </div>

                      {inc.resolved ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#149B9B] shrink-0">
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          Çözüldü
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onResolveIncident(inc.id)}
                          className="min-h-[40px] px-4 rounded-full bg-[#149B9B] hover:bg-[#0F8282] text-white text-xs font-semibold shrink-0 cursor-pointer whitespace-nowrap"
                        >
                          Çözüldü İşaretle
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
