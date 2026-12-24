export type AppView =
  | 'welcome'
  | 'home'
  | 'services'
  | 'booking'
  | 'inspection'
  | 'profile'
  | 'library';

export type ServiceCategory = 'Tümü' | 'Fiziki' | 'Elektronik' | 'Danışmanlık';

export type ServiceVisualType =
  | 'guard'
  | 'vip'
  | 'cctv'
  | 'patrol'
  | 'xray'
  | 'audit';

export interface SecurityService {
  id: string;
  title: string;
  description: string;
  category: Exclude<ServiceCategory, 'Tümü'>;
  price: number;
  priceUnit: string;
  durationLabel: string;
  visual: ServiceVisualType;
}

export interface SecurityOfficer {
  id: string;
  name: string;
  role: string;
  badgeNo: string;
  rating: number;
  reviewCount: number;
  specialty: Exclude<ServiceCategory, 'Tümü'>;
  armedCertified: boolean;
  initials: string;
  avatarTone: string;
}

export type ShiftStatus = 'Planlandı' | 'Aktif' | 'Tamamlandı' | 'İptal';

export interface ShiftBooking {
  id: string;
  serviceId: string;
  serviceTitle: string;
  officerId: string;
  officerName: string;
  officerRole: string;
  facilityName: string;
  dateISO: string; // YYYY-MM-DD
  timeSlot: string;
  status: ShiftStatus;
  notes?: string;
}

export type ZoneStatus = 'Güvenli' | 'Kontrol Bekliyor' | 'Uyarı';

export interface SecurityZone {
  id: string;
  name: string;
  code: string;
  status: ZoneStatus;
  lastChecked: string;
  checkpointCount: number;
  completedCheckpoints: number;
  officerAssigned: string;
}

export type IncidentSeverity = 'Düşük' | 'Orta' | 'Yüksek';

export interface SecurityIncident {
  id: string;
  title: string;
  zoneId: string;
  zoneName: string;
  severity: IncidentSeverity;
  reportedAt: string;
  resolved: boolean;
  description: string;
}

export interface InspectionHistoryEntry {
  id: string;
  dateLabel: string;
  inspector: string;
  score: number;
  summary: string;
  findingsCount: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  read: boolean;
  kind: 'shift' | 'alert' | 'system';
}

export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  licenseNumber: string;
  insurancePolicy: string;
  paymentSummary: string;
  remindersEnabled: boolean;
}
