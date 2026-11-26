import type {
  SecurityIncident,
  SecurityOfficer,
  SecurityService,
  SecurityZone,
  ServiceCategory,
} from '../types/security';

export interface SecurityScoreSummary {
  score: number;
  statusLabel: 'Güvenli' | 'Dikkat' | 'Kritik';
  headlineLabel: string;
  summaryText: string;
  openIncidentsCount: number;
  riskLevel: 'Düşük' | 'Orta' | 'Yüksek';
  perimeterStatus: 'Sağlam' | 'Gözlemde' | 'Müdahale Gerekli';
}

export function normalizeTurkishText(value: string): string {
  return value.toLocaleLowerCase('tr-TR').trim();
}

export function formatTurkishCurrency(amount: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function filterServices(
  services: SecurityService[],
  query: string,
  category: ServiceCategory,
): SecurityService[] {
  const normalizedQuery = normalizeTurkishText(query);

  return services.filter((service) => {
    const matchesCategory = category === 'Tümü' || service.category === category;
    if (!matchesCategory) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = normalizeTurkishText(
      `${service.title} ${service.description} ${service.category}`,
    );
    return haystack.includes(normalizedQuery);
  });
}

export function filterOfficers(
  officers: SecurityOfficer[],
  query: string,
): SecurityOfficer[] {
  const normalizedQuery = normalizeTurkishText(query);
  if (!normalizedQuery) {
    return officers;
  }
  return officers.filter((officer) => {
    const haystack = normalizeTurkishText(
      `${officer.name} ${officer.role} ${officer.badgeNo} ${officer.specialty}`,
    );
    return haystack.includes(normalizedQuery);
  });
}

export function calculateSecurityScore(
  zones: SecurityZone[],
  incidents: SecurityIncident[],
): SecurityScoreSummary {
  const totalCheckpoints = zones.reduce((acc, z) => acc + z.checkpointCount, 0);
  const completedCheckpoints = zones.reduce(
    (acc, z) => acc + Math.min(z.completedCheckpoints, z.checkpointCount),
    0,
  );

  const checkpointRatio =
    totalCheckpoints > 0 ? completedCheckpoints / totalCheckpoints : 1;

  const warningZonesCount = zones.filter((z) => z.status === 'Uyarı').length;
  const pendingZonesCount = zones.filter(
    (z) => z.status === 'Kontrol Bekliyor',
  ).length;

  const openIncidents = incidents.filter((inc) => !inc.resolved);
  const incidentPenalty = openIncidents.reduce((sum, inc) => {
    if (inc.severity === 'Yüksek') return sum + 14;
    if (inc.severity === 'Orta') return sum + 7;
    return sum + 3;
  }, 0);

  const rawScore =
    checkpointRatio * 100 -
    warningZonesCount * 8 -
    pendingZonesCount * 3 -
    incidentPenalty;

  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  let statusLabel: SecurityScoreSummary['statusLabel'] = 'Güvenli';
  let headlineLabel = 'Harika';
  let summaryText =
    'Tesis devriyeleri ve çevre kontrol noktaları düzenli ilerliyor.';
  let riskLevel: SecurityScoreSummary['riskLevel'] = 'Düşük';
  let perimeterStatus: SecurityScoreSummary['perimeterStatus'] = 'Sağlam';

  if (score < 60) {
    statusLabel = 'Kritik';
    headlineLabel = 'Acil Müdahale';
    summaryText =
      'Açık güvenlik ihlalleri ve eksik devriye noktaları bulunuyor.';
    riskLevel = 'Yüksek';
    perimeterStatus = 'Müdahale Gerekli';
  } else if (score < 82) {
    statusLabel = 'Dikkat';
    headlineLabel = 'İyi';
    summaryText =
      'Kontrol bekleyen noktalar ve açık kayıtlar gözden geçirilmeli.';
    riskLevel = 'Orta';
    perimeterStatus = 'Gözlemde';
  }

  return {
    score,
    statusLabel,
    headlineLabel,
    summaryText,
    openIncidentsCount: openIncidents.length,
    riskLevel,
    perimeterStatus,
  };
}

export interface BookingValidationInput {
  facilityName: string;
  dateISO: string;
  timeSlot: string;
  officerId: string;
  serviceId: string;
}

export interface BookingValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof BookingValidationInput, string>>;
}

export function validateShiftBooking(
  input: BookingValidationInput,
): BookingValidationResult {
  const errors: BookingValidationResult['errors'] = {};

  if (!input.facilityName.trim() || input.facilityName.trim().length < 3) {
    errors.facilityName = 'Lütfen en az 3 karakterlik tesis veya nokta adı girin.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dateISO)) {
    errors.dateISO = 'Geçerli bir nöbet tarihi seçin.';
  }
  if (!input.timeSlot.trim()) {
    errors.timeSlot = 'Lütfen uygun bir vardiya saati seçin.';
  }
  if (!input.officerId.trim()) {
    errors.officerId = 'Sorumlu güvenlik amiri veya görevli seçin.';
  }
  if (!input.serviceId.trim()) {
    errors.serviceId = 'Güvenlik hizmeti seçimi zorunludur.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface CalendarCell {
  dateISO: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}

export function getCalendarDays(year: number, monthIndex: number): CalendarCell[] {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);

  // Monday-first index (0 = Pzt ... 6 = Paz)
  const startOffset = (firstDay.getDay() + 6) % 7;
  const totalDays = lastDay.getDate();

  const cells: CalendarCell[] = [];

  // Leading days from previous month
  const prevMonthLast = new Date(year, monthIndex, 0).getDate();
  for (let i = startOffset - 1; i >= 0; i -= 1) {
    const dayNum = prevMonthLast - i;
    const prevDate = new Date(year, monthIndex - 1, dayNum);
    cells.push({
      dateISO: toISODate(prevDate),
      dayNumber: dayNum,
      inCurrentMonth: false,
    });
  }

  // Current month days
  for (let d = 1; d <= totalDays; d += 1) {
    const curDate = new Date(year, monthIndex, d);
    cells.push({
      dateISO: toISODate(curDate),
      dayNumber: d,
      inCurrentMonth: true,
    });
  }

  // Trailing days to complete 5 or 6 full rows (35 or 42 cells)
  const targetCells = cells.length <= 35 ? 35 : 42;
  let nextDay = 1;
  while (cells.length < targetCells) {
    const nxtDate = new Date(year, monthIndex + 1, nextDay);
    cells.push({
      dateISO: toISODate(nxtDate),
      dayNumber: nextDay,
      inCurrentMonth: false,
    });
    nextDay += 1;
  }

  return cells;
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatTurkishDateLabel(dateISO: string): string {
  const parts = dateISO.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return dateISO;
  }
  const [y, m, d] = parts;
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}
