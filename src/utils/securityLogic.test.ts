import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSecurityScore,
  filterOfficers,
  filterServices,
  formatTurkishCurrency,
  getCalendarDays,
  validateShiftBooking,
} from './securityLogic';
import type {
  SecurityIncident,
  SecurityOfficer,
  SecurityService,
  SecurityZone,
} from '../types/security';

const mockServices: SecurityService[] = [
  {
    id: 's1',
    title: '7/24 Fiziki Güvenlik',
    description: 'Sertifikalı silahlı ve silahsız koruma personeli.',
    category: 'Fiziki',
    price: 48500,
    priceUnit: '/ ay',
    durationLabel: 'Kesintisiz Vardiya',
    visual: 'guard',
  },
  {
    id: 's2',
    title: 'CCTV ve Alarm İzleme',
    description: 'Merkezi kamera analitiği ve erken uyarı takibi.',
    category: 'Elektronik',
    price: 14900,
    priceUnit: '/ ay',
    durationLabel: '7/24 Merkez',
    visual: 'cctv',
  },
  {
    id: 's3',
    title: 'Risk Analizi ve Denetim',
    description: '5188 uyumlu kapsamlı güvenlik zaafiyet raporu.',
    category: 'Danışmanlık',
    price: 12000,
    priceUnit: 'Tek Sefer',
    durationLabel: '3 İş Günü',
    visual: 'audit',
  },
];

const mockOfficers: SecurityOfficer[] = [
  {
    id: 'o1',
    name: 'Kom. Emre Yılmaz',
    role: 'Baş Güvenlik Amiri',
    badgeNo: '5188-IST-4092',
    rating: 4.9,
    reviewCount: 320,
    specialty: 'Fiziki',
    armedCertified: true,
    initials: 'EY',
    avatarTone: 'bg-[#E1F3F2] text-[#0E6E6E]',
  },
  {
    id: 'o2',
    name: 'Selin Demirci',
    role: 'Elektronik Güvenlik Uzmanı',
    badgeNo: '5188-IST-8814',
    rating: 4.8,
    reviewCount: 214,
    specialty: 'Elektronik',
    armedCertified: false,
    initials: 'SD',
    avatarTone: 'bg-[#FBECE3] text-[#9A4C24]',
  },
];

test('filterServices supports Turkish case-insensitive search and category filtering', () => {
  assert.equal(filterServices(mockServices, '', 'Tümü').length, 3);
  assert.equal(filterServices(mockServices, '', 'Elektronik').length, 1);
  assert.equal(filterServices(mockServices, 'İzleme', 'Tümü')[0]?.id, 's2');
  assert.equal(filterServices(mockServices, 'silahsız', 'Fiziki')[0]?.id, 's1');
  assert.equal(filterServices(mockServices, 'cctv', 'Fiziki').length, 0);
});

test('filterOfficers matches by name, badge number, or specialty', () => {
  assert.equal(filterOfficers(mockOfficers, '4092').length, 1);
  assert.equal(filterOfficers(mockOfficers, 'selin')[0]?.id, 'o2');
  assert.equal(filterOfficers(mockOfficers, '').length, 2);
});

test('calculateSecurityScore computes score, risk level, and perimeter status accurately', () => {
  const zones: SecurityZone[] = [
    {
      id: 'z1',
      name: 'Ana Giriş',
      code: 'B1',
      status: 'Güvenli',
      lastChecked: '10:30',
      checkpointCount: 10,
      completedCheckpoints: 10,
      officerAssigned: 'Emre Yılmaz',
    },
    {
      id: 'z2',
      name: 'Otopark',
      code: 'B2',
      status: 'Uyarı',
      lastChecked: '10:15',
      checkpointCount: 10,
      completedCheckpoints: 9,
      officerAssigned: 'Selin Demirci',
    },
  ];

  const incidents: SecurityIncident[] = [
    {
      id: 'inc1',
      title: 'Bariyer sensör gecikmesi',
      zoneId: 'z2',
      zoneName: 'Otopark',
      severity: 'Orta',
      reportedAt: 'Bugün 09:40',
      resolved: false,
      description: 'Güney bariyerinde anlık algılama gecikmesi.',
    },
    {
      id: 'inc2',
      title: 'Çözülen kapı kilidi uyarısı',
      zoneId: 'z1',
      zoneName: 'Ana Giriş',
      severity: 'Yüksek',
      reportedAt: 'Dün',
      resolved: true,
      description: 'Teknisyen tarafından giderildi.',
    },
  ];

  const summary = calculateSecurityScore(zones, incidents);
  // checkpointRatio = 19/20 = 95, minus 8 (1 warning zone) - 7 (1 unresolved medium incident) = 80
  assert.equal(summary.score, 80);
  assert.equal(summary.statusLabel, 'Dikkat');
  assert.equal(summary.riskLevel, 'Orta');
  assert.equal(summary.openIncidentsCount, 1);

  // Resolving incident and clearing warning zone restores score to 95
  const cleanSummary = calculateSecurityScore(
    zones.map((z) => ({ ...z, status: 'Güvenli' })),
    incidents.map((inc) => ({ ...inc, resolved: true })),
  );
  assert.equal(cleanSummary.score, 95);
  assert.equal(cleanSummary.statusLabel, 'Güvenli');
  assert.equal(cleanSummary.riskLevel, 'Düşük');
});

test('validateShiftBooking rejects missing fields and accepts complete valid booking', () => {
  const invalid = validateShiftBooking({
    facilityName: 'AB',
    dateISO: 'invalid-date',
    timeSlot: '',
    officerId: '',
    serviceId: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.facilityName);
  assert.ok(invalid.errors.dateISO);
  assert.ok(invalid.errors.timeSlot);
  assert.ok(invalid.errors.officerId);

  const valid = validateShiftBooking({
    facilityName: 'Merkez İş Kulesi',
    dateISO: '2026-11-28',
    timeSlot: '10:30',
    officerId: 'o1',
    serviceId: 's1',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('getCalendarDays generates Monday-first calendar grid with full rows', () => {
  const cells = getCalendarDays(2026, 10); // November 2026
  assert.equal(cells.length % 7, 0);
  const novDays = cells.filter((c) => c.inCurrentMonth);
  assert.equal(novDays.length, 30);
  assert.equal(novDays[0]?.dateISO, '2026-11-01');
});

test('formatTurkishCurrency formats TRY cleanly without decimals', () => {
  const formatted = formatTurkishCurrency(48500);
  assert.ok(formatted.includes('48.500'));
});
