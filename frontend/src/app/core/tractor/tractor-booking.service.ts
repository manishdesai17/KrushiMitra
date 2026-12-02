import { Injectable, computed, signal } from '@angular/core';

export type TractorImplementType =
  | 'rotavator'
  | 'plough'
  | 'seed-drill'
  | 'trolley'
  | 'harvester'
  | 'sprayer';

export type TractorBookingStatus =
  | 'searching'
  | 'accepted'
  | 'arrived'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface ImplementOption {
  type: TractorImplementType;
  gu: string;
  hi: string;
  en: string;
  icon: string;
  defaultRatePerHour: number;
  defaultRatePerAcre: number;
}

export const TRACTOR_IMPLEMENTS: ImplementOption[] = [
  { type: 'rotavator', gu: 'રોટાવેટર', hi: 'रोटावेटर', en: 'Rotavator', icon: '⚙️', defaultRatePerHour: 850, defaultRatePerAcre: 1100 },
  { type: 'plough', gu: 'હળ / કલ્ટિવેટર', hi: 'हल / कल्टीवेटर', en: 'Plough / Cultivator', icon: '🚜', defaultRatePerHour: 700, defaultRatePerAcre: 900 },
  { type: 'seed-drill', gu: 'વાવણીયો (સીડ ડ્રિલ)', hi: 'सीड ड्रिल (बुवाई)', en: 'Seed Drill', icon: '🌱', defaultRatePerHour: 750, defaultRatePerAcre: 950 },
  { type: 'trolley', gu: 'ટ્રોલી (માલ વહન)', hi: 'ट्रॉली (ढुलाई)', en: 'Trolley Transport', icon: '🛞', defaultRatePerHour: 650, defaultRatePerAcre: 650 },
  { type: 'harvester', gu: 'હાર્વેસ્ટર / થ્રેશર', hi: 'हार्वेस्टर / थ्रेशर', en: 'Harvester / Thresher', icon: '🌾', defaultRatePerHour: 1400, defaultRatePerAcre: 1800 },
  { type: 'sprayer', gu: 'સ્પ્રેયર પંપ', hi: 'स्प्रेयर पंप', en: 'Boom Sprayer', icon: '💧', defaultRatePerHour: 600, defaultRatePerAcre: 500 }
];

export interface TractorListing {
  id: string;
  ownerName: string;
  phone: string;
  model: string;
  hp: number;
  plateNumber: string;
  village: string;
  taluka: string;
  district: string;
  implements: TractorImplementType[];
  ratePerHour: number;
  ratePerAcre: number;
  rating: number;
  totalTrips: number;
  online: boolean;
  mapX: number;
  mapY: number;
  distanceKm: number;
  etaMinutes: number;
  isUserOwned: boolean;
}

export interface TractorBooking {
  id: string;
  farmerName: string;
  farmerPhone: string;
  farmName: string;
  village: string;
  implement: TractorImplementType;
  hours: number;
  acres: number;
  estimatedFare: number;
  status: TractorBookingStatus;
  pin: string;
  createdAt: string;
  scheduledFor: string;
  tractorId: string | null;
  tractorModel: string;
  driverName: string;
  driverPhone: string;
  plateNumber: string;
  driverRating: number;
  etaMinutes: number;
  distanceKm: number;
  driverX: number;
  driverY: number;
  pickupX: number;
  pickupY: number;
  rating: number | null;
  feedback: string;
}

export interface RegisterTractorInput {
  ownerName: string;
  phone: string;
  model: string;
  hp: number;
  plateNumber: string;
  village: string;
  taluka: string;
  district: string;
  implements: TractorImplementType[];
  ratePerHour: number;
  ratePerAcre: number;
}

export interface CreateBookingInput {
  farmerName: string;
  farmerPhone: string;
  farmName: string;
  village: string;
  implement: TractorImplementType;
  hours: number;
  acres: number;
  scheduledFor?: string;
  preferredTractorId?: string | null;
}

const TRACTORS_STORAGE_KEY = 'km_tractors_v1';
const BOOKINGS_STORAGE_KEY = 'km_tractor_bookings_v1';

const SEED_TRACTORS: TractorListing[] = [
  {
    id: 'tr-seed-1',
    ownerName: 'રમેશભાઈ પટેલ',
    phone: '9825011223',
    model: 'Mahindra 575 DI XP Plus',
    hp: 47,
    plateNumber: 'GJ-03-TR-4521',
    village: 'જેતપુર',
    taluka: 'જેતપુર',
    district: 'રાજકોટ',
    implements: ['rotavator', 'plough', 'seed-drill', 'trolley'],
    ratePerHour: 800,
    ratePerAcre: 1050,
    rating: 4.9,
    totalTrips: 142,
    online: true,
    mapX: 22,
    mapY: 28,
    distanceKm: 1.8,
    etaMinutes: 6,
    isUserOwned: false
  },
  {
    id: 'tr-seed-2',
    ownerName: 'મહેશભાઈ આહીર',
    phone: '9879044556',
    model: 'John Deere 5050D',
    hp: 50,
    plateNumber: 'GJ-11-TR-7890',
    village: 'ગોંડલ રોડ',
    taluka: 'ગોંડલ',
    district: 'રાજકોટ',
    implements: ['rotavator', 'harvester', 'plough'],
    ratePerHour: 900,
    ratePerAcre: 1150,
    rating: 4.8,
    totalTrips: 98,
    online: true,
    mapX: 76,
    mapY: 24,
    distanceKm: 2.6,
    etaMinutes: 9,
    isUserOwned: false
  },
  {
    id: 'tr-seed-3',
    ownerName: 'કાળુભાઈ ચૌધરી',
    phone: '9909933445',
    model: 'Swaraj 744 FE',
    hp: 48,
    plateNumber: 'GJ-02-TR-3108',
    village: 'પાટણવાવ',
    taluka: 'ધોરાજી',
    district: 'રાજકોટ',
    implements: ['plough', 'seed-drill', 'sprayer', 'trolley'],
    ratePerHour: 720,
    ratePerAcre: 920,
    rating: 4.7,
    totalTrips: 76,
    online: true,
    mapX: 80,
    mapY: 74,
    distanceKm: 3.4,
    etaMinutes: 12,
    isUserOwned: false
  },
  {
    id: 'tr-seed-4',
    ownerName: 'હરેશભાઈ જાડેજા',
    phone: '9724055667',
    model: 'Sonalika DI 750 III',
    hp: 55,
    plateNumber: 'GJ-10-TR-9012',
    village: 'કાલાવડ',
    taluka: 'કાલાવડ',
    district: 'જામનગર',
    implements: ['harvester', 'rotavator', 'trolley'],
    ratePerHour: 950,
    ratePerAcre: 1250,
    rating: 4.9,
    totalTrips: 210,
    online: true,
    mapX: 18,
    mapY: 76,
    distanceKm: 4.1,
    etaMinutes: 14,
    isUserOwned: false
  }
];

@Injectable({ providedIn: 'root' })
export class TractorBookingService {
  private trackingTimer: ReturnType<typeof setInterval> | null = null;
  private autoAcceptTimer: ReturnType<typeof setTimeout> | null = null;

  readonly tractors = signal<TractorListing[]>(this.loadTractors());
  readonly bookings = signal<TractorBooking[]>(this.loadBookings());

  readonly onlineTractors = computed(() =>
    this.tractors().filter(t => t.online)
  );

  readonly myTractors = computed(() =>
    this.tractors().filter(t => t.isUserOwned)
  );

  readonly activeBooking = computed(() =>
    this.bookings().find(b =>
      b.status === 'searching' ||
      b.status === 'accepted' ||
      b.status === 'arrived' ||
      b.status === 'in_progress'
    ) ?? null
  );

  readonly pendingRequests = computed(() =>
    this.bookings().filter(b => b.status === 'searching')
  );

  readonly historyBookings = computed(() =>
    this.bookings().filter(b => b.status === 'completed' || b.status === 'cancelled')
  );

  readonly ownerEarningsToday = computed(() =>
    this.bookings()
      .filter(b => b.status === 'completed')
      .reduce((sum, b) => sum + b.estimatedFare, 0)
  );

  constructor() {
    const active = this.activeBooking();
    if (active && active.status === 'accepted') {
      this.startLiveTracking(active.id);
    }
  }

  getImplementMeta(type: TractorImplementType): ImplementOption {
    return TRACTOR_IMPLEMENTS.find(item => item.type === type) ?? TRACTOR_IMPLEMENTS[0];
  }

  calculateEstimate(implement: TractorImplementType, hours: number, acres: number, tractor?: TractorListing | null): number {
    const meta = this.getImplementMeta(implement);
    const hourlyRate = tractor?.ratePerHour ?? meta.defaultRatePerHour;
    const safeHours = Math.max(1, hours);
    const acreBonus = acres > 1 ? Math.round((acres - 1) * 120) : 0;
    return Math.round(safeHours * hourlyRate + acreBonus);
  }

  registerTractor(input: RegisterTractorInput): TractorListing {
    const cleanImpls: TractorImplementType[] = input.implements.length > 0 ? input.implements : ['rotavator', 'plough'];
    const created: TractorListing = {
      id: `tr-user-${Date.now()}`,
      ownerName: input.ownerName.trim(),
      phone: input.phone.trim(),
      model: input.model.trim(),
      hp: Math.max(20, Math.min(120, Number(input.hp) || 45)),
      plateNumber: input.plateNumber.trim().toUpperCase(),
      village: input.village.trim(),
      taluka: input.taluka.trim(),
      district: input.district.trim(),
      implements: cleanImpls,
      ratePerHour: Math.max(300, Number(input.ratePerHour) || 800),
      ratePerAcre: Math.max(300, Number(input.ratePerAcre) || 1000),
      rating: 5.0,
      totalTrips: 0,
      online: true,
      mapX: 30 + Math.round(Math.random() * 40),
      mapY: 25 + Math.round(Math.random() * 50),
      distanceKm: 1.2,
      etaMinutes: 4,
      isUserOwned: true
    };
    const updated = [created, ...this.tractors()];
    this.tractors.set(updated);
    this.saveTractors(updated);
    return created;
  }

  toggleTractorOnline(tractorId: string): void {
    const updated = this.tractors().map(t =>
      t.id === tractorId ? { ...t, online: !t.online } : t
    );
    this.tractors.set(updated);
    this.saveTractors(updated);
  }

  deleteTractor(tractorId: string): void {
    const updated = this.tractors().filter(t => t.id !== tractorId);
    this.tractors.set(updated);
    this.saveTractors(updated);
  }

  createBooking(input: CreateBookingInput, autoSimulateAccept = true): TractorBooking {
    const preferred = input.preferredTractorId
      ? this.tractors().find(t => t.id === input.preferredTractorId) ?? null
      : null;
    const fare = this.calculateEstimate(input.implement, input.hours, input.acres, preferred);
    const pin = String(1000 + Math.floor(Math.random() * 9000));
    const booking: TractorBooking = {
      id: `bk-${Date.now()}`,
      farmerName: input.farmerName.trim() || 'ખેડૂત મિત્ર',
      farmerPhone: input.farmerPhone.trim() || '9800000000',
      farmName: input.farmName.trim() || 'મારું ખેતર',
      village: input.village.trim() || 'ગામ',
      implement: input.implement,
      hours: Math.max(1, input.hours),
      acres: Math.max(0.5, input.acres),
      estimatedFare: fare,
      status: 'searching',
      pin,
      createdAt: new Date().toISOString(),
      scheduledFor: input.scheduledFor || 'now',
      tractorId: preferred?.id ?? null,
      tractorModel: preferred?.model ?? '',
      driverName: preferred?.ownerName ?? '',
      driverPhone: preferred?.phone ?? '',
      plateNumber: preferred?.plateNumber ?? '',
      driverRating: preferred?.rating ?? 4.8,
      etaMinutes: preferred?.etaMinutes ?? 7,
      distanceKm: preferred?.distanceKm ?? 2.2,
      driverX: preferred?.mapX ?? 22,
      driverY: preferred?.mapY ?? 28,
      pickupX: 52,
      pickupY: 52,
      rating: null,
      feedback: ''
    };

    const updated = [booking, ...this.bookings()];
    this.bookings.set(updated);
    this.saveBookings(updated);

    if (autoSimulateAccept) {
      this.clearAutoAccept();
      this.autoAcceptTimer = setTimeout(() => {
        const current = this.bookings().find(b => b.id === booking.id);
        if (current && current.status === 'searching') {
          const candidate = this.findBestMatchTractor(input.implement, input.preferredTractorId);
          if (candidate) {
            this.acceptBooking(booking.id, candidate.id);
          }
        }
      }, 3200);
    }

    return booking;
  }

  acceptBooking(bookingId: string, tractorId?: string): void {
    this.clearAutoAccept();
    const targetBooking = this.bookings().find(b => b.id === bookingId);
    if (!targetBooking) return;

    const tractor =
      (tractorId ? this.tractors().find(t => t.id === tractorId) : null) ??
      this.findBestMatchTractor(targetBooking.implement, targetBooking.tractorId) ??
      this.tractors()[0];

    if (!tractor) return;

    this.patchBooking(bookingId, {
      status: 'accepted',
      tractorId: tractor.id,
      tractorModel: `${tractor.model} (${tractor.hp} HP)`,
      driverName: tractor.ownerName,
      driverPhone: tractor.phone,
      plateNumber: tractor.plateNumber,
      driverRating: tractor.rating,
      etaMinutes: Math.max(2, tractor.etaMinutes),
      distanceKm: tractor.distanceKm,
      driverX: tractor.mapX,
      driverY: tractor.mapY
    });

    this.startLiveTracking(bookingId);
  }

  markArrived(bookingId: string): void {
    this.clearTracking();
    const target = this.bookings().find(b => b.id === bookingId);
    if (!target) return;
    this.patchBooking(bookingId, {
      status: 'arrived',
      driverX: target.pickupX,
      driverY: target.pickupY,
      distanceKm: 0,
      etaMinutes: 0
    });
  }

  startWork(bookingId: string, pinInput: string): boolean {
    const target = this.bookings().find(b => b.id === bookingId);
    if (!target) return false;
    if (pinInput.trim() !== target.pin) {
      return false;
    }
    this.clearTracking();
    this.patchBooking(bookingId, { status: 'in_progress' });
    return true;
  }

  completeWork(bookingId: string): void {
    this.clearTracking();
    const target = this.bookings().find(b => b.id === bookingId);
    if (!target) return;
    this.patchBooking(bookingId, { status: 'completed' });
    if (target.tractorId) {
      const updatedTractors = this.tractors().map(t =>
        t.id === target.tractorId ? { ...t, totalTrips: t.totalTrips + 1 } : t
      );
      this.tractors.set(updatedTractors);
      this.saveTractors(updatedTractors);
    }
  }

  cancelBooking(bookingId: string): void {
    this.clearAutoAccept();
    this.clearTracking();
    this.patchBooking(bookingId, { status: 'cancelled' });
  }

  rateBooking(bookingId: string, rating: number, feedback = ''): void {
    const safeRating = Math.max(1, Math.min(5, Math.round(rating)));
    this.patchBooking(bookingId, { rating: safeRating, feedback: feedback.trim() });
  }

  cleanupTimers(): void {
    this.clearAutoAccept();
    this.clearTracking();
  }

  private findBestMatchTractor(implement: TractorImplementType, preferredId?: string | null): TractorListing | null {
    const online = this.onlineTractors();
    if (preferredId) {
      const match = online.find(t => t.id === preferredId);
      if (match) return match;
    }
    const capable = online.filter(t => t.implements.includes(implement));
    const pool = capable.length > 0 ? capable : online;
    if (pool.length === 0) return null;
    return [...pool].sort((a, b) => a.distanceKm - b.distanceKm)[0];
  }

  private startLiveTracking(bookingId: string): void {
    this.clearTracking();
    this.trackingTimer = setInterval(() => {
      const current = this.bookings().find(b => b.id === bookingId);
      if (!current || current.status !== 'accepted') {
        this.clearTracking();
        return;
      }

      const dx = current.pickupX - current.driverX;
      const dy = current.pickupY - current.driverY;
      const dist = Math.hypot(dx, dy);

      if (dist <= 2.5) {
        this.markArrived(bookingId);
        return;
      }

      const step = 0.22;
      const nextX = Number((current.driverX + dx * step).toFixed(1));
      const nextY = Number((current.driverY + dy * step).toFixed(1));
      const nextKm = Number(Math.max(0.1, current.distanceKm * (1 - step)).toFixed(1));
      const nextEta = Math.max(1, Math.ceil(nextKm * 3));

      this.patchBooking(bookingId, {
        driverX: nextX,
        driverY: nextY,
        distanceKm: nextKm,
        etaMinutes: nextEta
      });
    }, 1400);
  }

  private patchBooking(bookingId: string, patch: Partial<TractorBooking>): void {
    const updated = this.bookings().map(b =>
      b.id === bookingId ? { ...b, ...patch } : b
    );
    this.bookings.set(updated);
    this.saveBookings(updated);
  }

  private clearTracking(): void {
    if (this.trackingTimer !== null) {
      clearInterval(this.trackingTimer);
      this.trackingTimer = null;
    }
  }

  private clearAutoAccept(): void {
    if (this.autoAcceptTimer !== null) {
      clearTimeout(this.autoAcceptTimer);
      this.autoAcceptTimer = null;
    }
  }

  private loadTractors(): TractorListing[] {
    try {
      const raw = localStorage.getItem(TRACTORS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TractorListing[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage parse error and return defaults
    }
    return [...SEED_TRACTORS];
  }

  private saveTractors(list: TractorListing[]): void {
    try {
      localStorage.setItem(TRACTORS_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota error
    }
  }

  private loadBookings(): TractorBooking[] {
    try {
      const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TractorBooking[];
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage parse error
    }
    return [];
  }

  private saveBookings(list: TractorBooking[]): void {
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota error
    }
  }
}
