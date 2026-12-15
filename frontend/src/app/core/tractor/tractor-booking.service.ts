import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, of, tap } from 'rxjs';
import { AppConfigService } from '../config/app-config.service';

export type EquipmentType =
  | 'TROLLEY'
  | 'CULTIVATOR'
  | 'ROTAVATOR'
  | 'PLOUGH'
  | 'SEED_DRILL'
  | 'THRESHER'
  | 'HARROW'
  | 'KALTI'
  | 'SPRAYER'
  | 'OTHER';

export type PricingUnit = 'PER_HOUR' | 'PER_DAY' | 'PER_ACRE' | 'PER_KM';

export type BookingStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export interface EquipmentTypeMeta {
  type: EquipmentType;
  gu: string;
  hi: string;
  en: string;
  icon: string;
}

export const EQUIPMENT_TYPES: EquipmentTypeMeta[] = [
  { type: 'TROLLEY', gu: 'ટ્રોલી', hi: 'ट्रॉली', en: 'Trolley', icon: '🛞' },
  { type: 'CULTIVATOR', gu: 'કલ્ટીવેટર', hi: 'कल्टीवेटर', en: 'Cultivator', icon: '🚜' },
  { type: 'ROTAVATOR', gu: 'રોટાવેટર', hi: 'रोटावेटर', en: 'Rotavator', icon: '⚙️' },
  { type: 'PLOUGH', gu: 'હળ', hi: 'हल', en: 'Plough', icon: '🪵' },
  { type: 'SEED_DRILL', gu: 'સીડ ડ્રિલ', hi: 'सीड ड्रिल', en: 'Seed Drill', icon: '🌱' },
  { type: 'THRESHER', gu: 'થ્રેશર', hi: 'थ्रेशर', en: 'Thresher', icon: '🌾' },
  { type: 'HARROW', gu: 'હેરો', hi: 'हैरो', en: 'Harrow', icon: '🪓' },
  { type: 'KALTI', gu: 'કલ્ટી', hi: 'कल्टी', en: 'Kalti', icon: '🔧' },
  { type: 'SPRAYER', gu: 'સ્પ્રેયર', hi: 'स्प्रेयर', en: 'Sprayer', icon: '💧' },
  { type: 'OTHER', gu: 'અન્ય સાધન', hi: 'अन्य उपकरण', en: 'Other Equipment', icon: '🧰' }
];

export const TRACTOR_BRANDS = [
  'Mahindra',
  'Swaraj',
  'Sonalika',
  'John Deere',
  'Massey Ferguson',
  'New Holland',
  'Kubota',
  'Eicher',
  'Farmtrac',
  'Powertrac',
  'Other'
];

export interface OwnerProfile {
  ownerId: number;
  farmerId: number;
  fullName: string;
  profilePhoto: string | null;
  mobileNumber: string;
  village: string;
  taluka: string | null;
  district: string | null;
  fullAddress: string | null;
  currentLocation: string | null;
  latitude: number | null;
  longitude: number | null;
  aadhaarVerified: boolean;
  averageRating: number;
  totalRatings: number;
}

export interface OwnerProfileRequest {
  fullName: string;
  profilePhoto: string | null;
  mobileNumber: string;
  village: string;
  taluka: string;
  district: string;
  fullAddress: string;
  currentLocation: string;
  latitude: number | null;
  longitude: number | null;
  aadhaarVerified: boolean;
}

export interface TractorEquipment {
  equipmentId: number;
  tractorId: number;
  equipmentType: EquipmentType;
  equipmentName: string;
  photoUrl: string | null;
  description: string | null;
  rentalPrice: number;
  comboHourlyRate: number | null;
  pricingUnit: PricingUnit;
  available: boolean;
}

export interface TractorEquipmentRequest {
  equipmentType: EquipmentType;
  equipmentName: string;
  photoUrl: string | null;
  description: string;
  rentalPrice: number;
  comboHourlyRate: number | null;
  pricingUnit: PricingUnit;
  available: boolean;
}

export interface TractorItem {
  tractorId: number;
  ownerId: number;
  ownerFarmerId: number;
  tractorName: string;
  brand: string;
  model: string;
  horsepower: number;
  manufacturingYear: number | null;
  registrationNumber: string;
  description: string | null;
  available: boolean;
  baseHourlyRate: number;
  minBookingHours: number;
  extraHourlyCharge: number;
  perKmCharge: number;
  transportCharge: number;
  operatorIncluded: boolean;
  fuelIncluded: boolean;
  rentalConditions: string | null;
  currentLocation: string | null;
  latitude: number | null;
  longitude: number | null;
  distanceKm: number | null;
  ownerName: string;
  ownerPhoto: string | null;
  ownerRating: number;
  ownerTotalRatings: number;
  ownerVillage: string;
  ownerTaluka: string | null;
  ownerDistrict: string | null;
  ownerAadhaarVerified: boolean;
  photos: string[];
  equipments: TractorEquipment[];
}

export interface TractorRequest {
  tractorName: string;
  brand: string;
  model: string;
  horsepower: number;
  manufacturingYear: number | null;
  registrationNumber: string;
  description: string;
  available: boolean;
  baseHourlyRate: number;
  minBookingHours: number;
  extraHourlyCharge: number;
  perKmCharge: number;
  transportCharge: number;
  operatorIncluded: boolean;
  fuelIncluded: boolean;
  rentalConditions: string;
  currentLocation: string;
  latitude: number | null;
  longitude: number | null;
  photos: string[];
}

export interface TractorBooking {
  bookingId: number;
  tractorId: number;
  tractorName: string;
  tractorBrand: string;
  tractorModel: string;
  tractorPhoto: string | null;
  ownerId: number;
  ownerFarmerId: number | null;
  ownerName: string;
  ownerMobileNumber: string | null;
  customerFarmerId: number;
  customerName: string;
  customerMobileNumber: string | null;
  bookingDate: string;
  startTime: string;
  durationValue: number;
  durationUnit: PricingUnit;
  farmLocation: string;
  customerLat: number | null;
  customerLng: number | null;
  tractorLat: number | null;
  tractorLng: number | null;
  distanceKm: number;
  tractorPriceSnapshot: number;
  equipmentPriceSnapshot: number;
  transportChargeSnapshot: number;
  totalEstimatedAmount: number;
  status: BookingStatus;
  notes: string | null;
  cancellationReason: string | null;
  createdAt: string;
  equipments: {
    equipmentId: number;
    equipmentName: string;
    equipmentType: EquipmentType;
    pricingUnit: PricingUnit;
    unitPrice: number;
  }[];
  statusHistory: {
    status: BookingStatus;
    note: string | null;
    createdAt: string;
  }[];
  reviewRating: number | null;
  reviewText: string | null;
}

export interface CreateBookingRequest {
  tractorId: number;
  equipmentIds: number[];
  bookingDate: string;
  startTime: string;
  durationValue: number;
  durationUnit: PricingUnit;
  farmLocation: string;
  customerLat: number | null;
  customerLng: number | null;
  notes: string;
}

export interface TractorNotification {
  notificationId: number;
  recipientFarmerId: number;
  bookingId: number | null;
  title: string;
  message: string;
  notificationType: string;
  read: boolean;
  createdAt: string;
}

export interface OwnerDashboardSummary {
  totalTractors: number;
  totalEquipments: number;
  availableTractors: number;
  unavailableTractors: number;
  pendingRequests: number;
  acceptedBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalRentalEarnings: number;
}

export interface TractorListFilters {
  lat?: number | null;
  lng?: number | null;
  brand?: string;
  minHp?: number | null;
  equipmentType?: string;
  availableOnly?: boolean;
  sortBy?: 'nearest' | 'lowest_price' | 'rating';
}

@Injectable({ providedIn: 'root' })
export class TractorBookingService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(AppConfigService);
  private readonly baseUrl = this.config.tractorsUrl;

  readonly ownerProfile = signal<OwnerProfile | null>(null);
  readonly ownerSummary = signal<OwnerDashboardSummary>({
    totalTractors: 0,
    totalEquipments: 0,
    availableTractors: 0,
    unavailableTractors: 0,
    pendingRequests: 0,
    acceptedBookings: 0,
    completedBookings: 0,
    cancelledBookings: 0,
    totalRentalEarnings: 0
  });
  readonly myTractors = signal<TractorItem[]>([]);
  readonly availableTractors = signal<TractorItem[]>([]);
  readonly customerBookings = signal<TractorBooking[]>([]);
  readonly ownerBookings = signal<TractorBooking[]>([]);
  readonly notifications = signal<TractorNotification[]>([]);
  readonly loading = signal(false);

  // Compatibility aliases for Dashboard summary card & navbar badge
  readonly onlineTractors = computed(() => this.availableTractors().filter(t => t.available));
  readonly activeBooking = computed(() =>
    this.customerBookings().find(b =>
      b.status === 'PENDING' || b.status === 'ACCEPTED' || b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS'
    ) ?? null
  );
  readonly unreadNotificationsCount = computed(() =>
    this.notifications().filter(n => !n.read).length
  );

  computeDistanceKm(lat1: number | null, lon1: number | null, lat2: number | null, lon2: number | null): number | null {
    if (lat1 === null || lon1 === null || lat2 === null || lon2 === null) return null;
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 10) / 10;
  }

  calculatePriceBreakdown(
    tractor: TractorItem,
    selectedEquipmentIds: number[],
    durationValue: number,
    distanceKm: number | null
  ): { tractorPrice: number; equipmentPrice: number; transportCharge: number; total: number } {
    const effectiveDuration = Math.max(tractor.minBookingHours || 1, Number(durationValue) || 1);
    const tractorPrice = Math.round(tractor.baseHourlyRate * effectiveDuration);
    const selectedEquipments = tractor.equipments.filter(e => selectedEquipmentIds.includes(e.equipmentId));
    const equipmentPrice = Math.round(
      selectedEquipments.reduce((sum, eq) => sum + eq.rentalPrice * effectiveDuration, 0)
    );
    const dist = distanceKm ?? 0;
    const transportCharge = Math.round((tractor.transportCharge || 0) + (tractor.perKmCharge || 0) * dist);
    return {
      tractorPrice,
      equipmentPrice,
      transportCharge,
      total: tractorPrice + equipmentPrice + transportCharge
    };
  }

  loadOwnerProfile(): Observable<OwnerProfile | null> {
    return this.http.get<OwnerProfile | null>(`${this.baseUrl}/owner/profile`).pipe(
      tap(profile => this.ownerProfile.set(profile ?? null)),
      catchError(() => of(null))
    );
  }

  saveOwnerProfile(req: OwnerProfileRequest): Observable<OwnerProfile> {
    return this.http.put<OwnerProfile>(`${this.baseUrl}/owner/profile`, req).pipe(
      tap(profile => this.ownerProfile.set(profile))
    );
  }

  loadOwnerSummary(): Observable<OwnerDashboardSummary> {
    return this.http.get<OwnerDashboardSummary>(`${this.baseUrl}/owner/dashboard`).pipe(
      tap(summary => this.ownerSummary.set(summary)),
      catchError(() => of(this.ownerSummary()))
    );
  }

  loadMyTractors(): Observable<TractorItem[]> {
    return this.http.get<TractorItem[]>(`${this.baseUrl}/owner/my-tractors`).pipe(
      tap(list => this.myTractors.set(list)),
      catchError(() => of([]))
    );
  }

  createTractor(req: TractorRequest): Observable<TractorItem> {
    return this.http.post<TractorItem>(this.baseUrl, req).pipe(
      tap(created => {
        this.myTractors.update(list => [created, ...list]);
        this.availableTractors.update(list => [created, ...list]);
      })
    );
  }

  updateTractor(tractorId: number, req: TractorRequest): Observable<TractorItem> {
    return this.http.put<TractorItem>(`${this.baseUrl}/${tractorId}`, req).pipe(
      tap(updated => {
        this.myTractors.update(list => list.map(t => (t.tractorId === tractorId ? updated : t)));
        this.availableTractors.update(list => list.map(t => (t.tractorId === tractorId ? updated : t)));
      })
    );
  }

  toggleTractorAvailability(tractorId: number): Observable<TractorItem> {
    return this.http.put<TractorItem>(`${this.baseUrl}/${tractorId}/availability`, {}).pipe(
      tap(updated => {
        this.myTractors.update(list => list.map(t => (t.tractorId === tractorId ? updated : t)));
        this.availableTractors.update(list => list.map(t => (t.tractorId === tractorId ? updated : t)));
      })
    );
  }

  deleteTractor(tractorId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${tractorId}`).pipe(
      tap(() => {
        this.myTractors.update(list => list.filter(t => t.tractorId !== tractorId));
        this.availableTractors.update(list => list.filter(t => t.tractorId !== tractorId));
      })
    );
  }

  addEquipment(tractorId: number, req: TractorEquipmentRequest): Observable<TractorEquipment> {
    return this.http.post<TractorEquipment>(`${this.baseUrl}/${tractorId}/equipment`, req).pipe(
      tap(eq => {
        this.myTractors.update(list =>
          list.map(t => (t.tractorId === tractorId ? { ...t, equipments: [...t.equipments, eq] } : t))
        );
      })
    );
  }

  updateEquipment(equipmentId: number, req: TractorEquipmentRequest): Observable<TractorEquipment> {
    return this.http.put<TractorEquipment>(`${this.baseUrl}/equipment/${equipmentId}`, req).pipe(
      tap(eq => {
        this.myTractors.update(list =>
          list.map(t =>
            t.tractorId === eq.tractorId
              ? { ...t, equipments: t.equipments.map(item => (item.equipmentId === equipmentId ? eq : item)) }
              : t
          )
        );
      })
    );
  }

  deleteEquipment(tractorId: number, equipmentId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/equipment/${equipmentId}`).pipe(
      tap(() => {
        this.myTractors.update(list =>
          list.map(t =>
            t.tractorId === tractorId
              ? { ...t, equipments: t.equipments.filter(e => e.equipmentId !== equipmentId) }
              : t
          )
        );
      })
    );
  }

  loadAvailableTractors(filters: TractorListFilters = {}): Observable<TractorItem[]> {
    this.loading.set(true);
    let params = new HttpParams();
    if (filters.lat !== undefined && filters.lat !== null) params = params.set('lat', filters.lat);
    if (filters.lng !== undefined && filters.lng !== null) params = params.set('lng', filters.lng);
    if (filters.brand) params = params.set('brand', filters.brand);
    if (filters.minHp) params = params.set('minHp', filters.minHp);
    if (filters.equipmentType) params = params.set('equipmentType', filters.equipmentType);
    if (filters.availableOnly !== undefined) params = params.set('availableOnly', filters.availableOnly);
    if (filters.sortBy) params = params.set('sortBy', filters.sortBy);

    return this.http.get<TractorItem[]>(this.baseUrl, { params }).pipe(
      tap(list => {
        this.availableTractors.set(list);
        this.loading.set(false);
      }),
      catchError(() => {
        this.loading.set(false);
        return of([]);
      })
    );
  }

  getTractorDetails(tractorId: number, lat?: number | null, lng?: number | null): Observable<TractorItem> {
    let params = new HttpParams();
    if (lat !== undefined && lat !== null) params = params.set('lat', lat);
    if (lng !== undefined && lng !== null) params = params.set('lng', lng);
    return this.http.get<TractorItem>(`${this.baseUrl}/${tractorId}`, { params });
  }

  createBooking(req: CreateBookingRequest): Observable<TractorBooking> {
    return this.http.post<TractorBooking>(`${this.baseUrl}/bookings`, req).pipe(
      tap(booking => this.customerBookings.update(list => [booking, ...list]))
    );
  }

  loadCustomerBookings(): Observable<TractorBooking[]> {
    return this.http.get<TractorBooking[]>(`${this.baseUrl}/bookings/customer`).pipe(
      tap(list => this.customerBookings.set(list)),
      catchError(() => of([]))
    );
  }

  loadOwnerBookings(): Observable<TractorBooking[]> {
    return this.http.get<TractorBooking[]>(`${this.baseUrl}/bookings/owner`).pipe(
      tap(list => this.ownerBookings.set(list)),
      catchError(() => of([]))
    );
  }

  updateBookingStatus(bookingId: number, status: BookingStatus, note = ''): Observable<TractorBooking> {
    return this.http.put<TractorBooking>(`${this.baseUrl}/bookings/${bookingId}/status`, { status, note }).pipe(
      tap(updated => {
        this.customerBookings.update(list => list.map(b => (b.bookingId === bookingId ? updated : b)));
        this.ownerBookings.update(list => list.map(b => (b.bookingId === bookingId ? updated : b)));
      })
    );
  }

  addReview(bookingId: number, rating: number, reviewText: string): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/bookings/${bookingId}/review`, { rating, reviewText }).pipe(
      tap(() => {
        this.customerBookings.update(list =>
          list.map(b => (b.bookingId === bookingId ? { ...b, reviewRating: rating, reviewText } : b))
        );
      })
    );
  }

  loadNotifications(): Observable<TractorNotification[]> {
    return this.http.get<TractorNotification[]>(`${this.baseUrl}/notifications`).pipe(
      tap(list => this.notifications.set(list)),
      catchError(() => of([]))
    );
  }

  markNotificationRead(notificationId: number): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/notifications/${notificationId}/read`, {}).pipe(
      tap(() => {
        this.notifications.update(list =>
          list.map(n => (n.notificationId === notificationId ? { ...n, read: true } : n))
        );
      })
    );
  }
}
