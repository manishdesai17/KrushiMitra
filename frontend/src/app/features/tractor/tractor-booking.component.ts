import { Component, computed, inject, input, OnInit, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LucideArrowLeft,
  LucideBell,
  LucideCheck,
  LucideClock,
  LucideMapPin,
  LucideNavigation,
  LucidePencil,
  LucidePhone,
  LucidePlus,
  LucideSearch,
  LucideShieldCheck,
  LucideStar,
  LucideTrash,
  LucideX
} from '@lucide/angular';
import { LanguageService } from '../../core/i18n/language.service';
import {
  BookingStatus,
  EQUIPMENT_TYPES,
  EquipmentType,
  PricingUnit,
  TRACTOR_BRANDS,
  TractorBooking,
  TractorBookingService,
  TractorEquipment,
  TractorItem
} from '../../core/tractor/tractor-booking.service';

interface FarmSummary {
  id: number;
  name: string;
  village: string;
  area: number;
  unit: string;
}

type RentalView = 'hub' | 'book' | 'details' | 'my-bookings' | 'owner' | 'notifications';

@Component({
  selector: 'app-tractor-booking',
  imports: [
    FormsModule,
    LucideArrowLeft,
    LucideBell,
    LucideCheck,
    LucideClock,
    LucideMapPin,
    LucideNavigation,
    LucidePencil,
    LucidePhone,
    LucidePlus,
    LucideSearch,
    LucideShieldCheck,
    LucideStar,
    LucideTrash,
    LucideX
  ],
  templateUrl: './tractor-booking.component.html',
  styleUrl: './tractor-booking.component.css'
})
export class TractorBookingComponent implements OnInit {
  private readonly language = inject(LanguageService);
  protected readonly rentalService = inject(TractorBookingService);

  readonly farmerName = input<string>('');
  readonly farmerPhone = input<string>('');
  readonly farmerVillage = input<string>('');
  readonly farmerTaluka = input<string>('');
  readonly farmerDistrict = input<string>('');
  readonly existingFarms = input<FarmSummary[]>([]);
  readonly backHome = output<void>();

  protected readonly view = signal<RentalView>('hub');
  protected readonly equipmentTypes = EQUIPMENT_TYPES;
  protected readonly brands = TRACTOR_BRANDS;
  protected readonly toast = signal('');
  protected readonly errorMsg = signal('');

  // GPS Location state (real geolocation only)
  protected readonly gpsLoading = signal(false);
  protected readonly customerLat = signal<number | null>(null);
  protected readonly customerLng = signal<number | null>(null);

  // Customer filters
  protected readonly filterBrand = signal('');
  protected readonly filterMinHp = signal<number | null>(null);
  protected readonly filterEquipment = signal('');
  protected readonly filterAvailableOnly = signal(true);
  protected readonly sortBy = signal<'nearest' | 'lowest_price' | 'rating'>('nearest');

  // Selected tractor details & booking draft
  protected readonly selectedTractor = signal<TractorItem | null>(null);
  protected readonly selectedEquipmentIds = signal<number[]>([]);
  protected bookingDate = '';
  protected bookingStartTime = '08:00';
  protected readonly bookingDuration = signal<number>(2);
  protected readonly bookingUnit = signal<PricingUnit>('PER_HOUR');
  protected bookingFarmLocation = '';
  protected bookingNotes = '';
  protected readonly bookingSubmitting = signal(false);
  protected readonly lastConfirmedBooking = signal<TractorBooking | null>(null);

  // My bookings filter & review draft
  protected readonly myBookingFilter = signal<'ALL' | 'PENDING' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'>('ALL');
  protected readonly reviewRating = signal<number>(5);
  protected reviewText = '';
  protected readonly activeReviewBookingId = signal<number | null>(null);

  // Owner Profile Form
  protected ownerFullName = '';
  protected ownerPhoto: string | null = null;
  protected ownerMobile = '';
  protected ownerVillage = '';
  protected ownerTaluka = '';
  protected ownerDistrict = '';
  protected ownerFullAddress = '';
  protected ownerCurrentLocation = '';
  protected ownerLat: number | null = null;
  protected ownerLng: number | null = null;
  protected ownerAadhaarVerified = false;
  protected readonly ownerSection = signal<'dashboard' | 'profile' | 'tractor-form' | 'requests'>('dashboard');

  // Add/Edit Tractor Form
  protected editingTractorId = signal<number | null>(null);
  protected trName = '';
  protected trBrand = 'Mahindra';
  protected trModel = '';
  protected trHp = 45;
  protected trYear = new Date().getFullYear();
  protected trRegNumber = '';
  protected trDescription = '';
  protected trAvailable = true;
  protected trBaseRate = 500;
  protected trMinHours = 1;
  protected trExtraHourCharge = 0;
  protected trPerKmCharge = 0;
  protected trTransportCharge = 0;
  protected trOperatorIncluded = true;
  protected trFuelIncluded = true;
  protected trConditions = '';
  protected trLocation = '';
  protected trPhotos: string[] = [];

  // Add/Edit Equipment Form
  protected equipmentModalTractorId = signal<number | null>(null);
  protected editingEquipmentId = signal<number | null>(null);
  protected eqType: EquipmentType = 'ROTAVATOR';
  protected eqName = '';
  protected eqPhoto: string | null = null;
  protected eqDescription = '';
  protected eqPrice = 300;
  protected eqComboPrice: number | null = null;
  protected eqUnit: PricingUnit = 'PER_HOUR';
  protected eqAvailable = true;

  protected readonly priceBreakdown = computed(() => {
    const tr = this.selectedTractor();
    if (!tr) return { tractorPrice: 0, equipmentPrice: 0, transportCharge: 0, total: 0 };
    const dist = this.rentalService.computeDistanceKm(
      this.customerLat(),
      this.customerLng(),
      tr.latitude,
      tr.longitude
    ) ?? tr.distanceKm;
    return this.rentalService.calculatePriceBreakdown(
      tr,
      this.selectedEquipmentIds(),
      this.bookingDuration(),
      dist
    );
  });

  protected readonly filteredCustomerBookings = computed(() => {
    const filter = this.myBookingFilter();
    const list = this.rentalService.customerBookings();
    if (filter === 'ALL') return list;
    if (filter === 'PENDING') return list.filter(b => b.status === 'PENDING');
    if (filter === 'ACTIVE') return list.filter(b => b.status === 'ACCEPTED' || b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS');
    if (filter === 'COMPLETED') return list.filter(b => b.status === 'COMPLETED');
    return list.filter(b => b.status === 'CANCELLED' || b.status === 'REJECTED');
  });

  ngOnInit(): void {
    const tomorrow = new Date(Date.now() + 86400000);
    this.bookingDate = tomorrow.toISOString().slice(0, 10);
    this.bookingFarmLocation =
      this.existingFarms()[0]?.name
        ? `${this.existingFarms()[0].name} (${this.existingFarms()[0].village})`
        : [this.farmerVillage(), this.farmerDistrict()].filter(Boolean).join(', ');

    this.ownerFullName = this.farmerName();
    this.ownerMobile = this.farmerPhone();
    this.ownerVillage = this.farmerVillage();
    this.ownerTaluka = this.farmerTaluka();
    this.ownerDistrict = this.farmerDistrict();
    this.ownerCurrentLocation = [this.farmerVillage(), this.farmerDistrict()].filter(Boolean).join(', ');

    this.refreshAllData();
  }

  protected txt(gu: string, hi: string, en: string): string {
    const l = this.language.language();
    return l === 'hi' ? hi : l === 'en' ? en : gu;
  }

  protected equipmentLabel(type: string): string {
    const meta = EQUIPMENT_TYPES.find(e => e.type === type);
    return meta ? `${meta.icon} ${this.txt(meta.gu, meta.hi, meta.en)}` : type;
  }

  protected unitLabel(unit: PricingUnit | string): string {
    if (unit === 'PER_DAY') return this.txt('પ્રતિ દિવસ', 'प्रति दिन', 'Per Day');
    if (unit === 'PER_ACRE') return this.txt('પ્રતિ એકર', 'प्रति एकड़', 'Per Acre');
    if (unit === 'PER_KM') return this.txt('પ્રતિ કિ.મી.', 'प्रति किमी', 'Per KM');
    return this.txt('પ્રતિ કલાક', 'प्रति घंटा', 'Per Hour');
  }

  protected openBookDashboard(): void {
    this.view.set('book');
    this.lastConfirmedBooking.set(null);
    this.loadTractors();
  }

  protected openOwnerDashboard(): void {
    this.view.set('owner');
    this.rentalService.loadOwnerProfile().subscribe(profile => {
      if (profile) {
        this.ownerFullName = profile.fullName;
        this.ownerPhoto = profile.profilePhoto;
        this.ownerMobile = profile.mobileNumber;
        this.ownerVillage = profile.village;
        this.ownerTaluka = profile.taluka ?? '';
        this.ownerDistrict = profile.district ?? '';
        this.ownerFullAddress = profile.fullAddress ?? '';
        this.ownerCurrentLocation = profile.currentLocation ?? '';
        this.ownerLat = profile.latitude;
        this.ownerLng = profile.longitude;
        this.ownerAadhaarVerified = profile.aadhaarVerified;
      }
    });
    this.rentalService.loadOwnerSummary().subscribe();
    this.rentalService.loadMyTractors().subscribe();
    this.rentalService.loadOwnerBookings().subscribe();
  }

  protected openMyBookings(): void {
    this.view.set('my-bookings');
    this.rentalService.loadCustomerBookings().subscribe();
  }

  protected openNotifications(): void {
    this.view.set('notifications');
    this.rentalService.loadNotifications().subscribe();
  }

  protected refreshAllData(): void {
    this.loadTractors();
    this.rentalService.loadCustomerBookings().subscribe();
    this.rentalService.loadNotifications().subscribe();
  }

  protected loadTractors(): void {
    this.rentalService.loadAvailableTractors({
      lat: this.customerLat(),
      lng: this.customerLng(),
      brand: this.filterBrand() || undefined,
      minHp: this.filterMinHp(),
      equipmentType: this.filterEquipment() || undefined,
      availableOnly: this.filterAvailableOnly(),
      sortBy: this.sortBy()
    }).subscribe();
  }

  protected detectGpsLocation(target: 'customer' | 'owner'): void {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      this.showError(this.txt('તમારા બ્રાઉઝરમાં GPS ઉપલબ્ધ નથી. ગામ/સ્થળ જાતે લખો.', 'ब्राउज़र में GPS उपलब्ध नहीं है।', 'GPS is not available in this browser.'));
      return;
    }
    this.gpsLoading.set(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        this.gpsLoading.set(false);
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        if (target === 'customer') {
          this.customerLat.set(lat);
          this.customerLng.set(lng);
          if (!this.bookingFarmLocation.trim()) {
            this.bookingFarmLocation = `GPS (${lat}, ${lng})`;
          }
          this.loadTractors();
        } else {
          this.ownerLat = lat;
          this.ownerLng = lng;
          if (!this.ownerCurrentLocation.trim()) {
            this.ownerCurrentLocation = `GPS (${lat}, ${lng})`;
          }
        }
        this.showToast(this.txt('સાચું GPS લોકેશન મળી ગયું!', 'सटीक GPS लोकेशन मिल गया!', 'GPS location captured!'));
      },
      () => {
        this.gpsLoading.set(false);
        this.showError(this.txt('GPS પરવાનગી મળી નથી. કૃપા કરીને ગામ/શહેર જાતે પસંદ કરો.', 'GPS अनुमति नहीं मिली। कृपया गाँव मैन्युअल दर्ज करें।', 'Location permission denied. Please enter village/location manually.'));
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  protected openTractorDetails(tractor: TractorItem): void {
    this.selectedTractor.set(tractor);
    this.selectedEquipmentIds.set([]);
    this.bookingDuration.set(tractor.minBookingHours || 1);
    this.bookingUnit.set('PER_HOUR');
    this.lastConfirmedBooking.set(null);
    this.view.set('details');
  }

  protected toggleEquipmentSelection(equipmentId: number): void {
    const current = this.selectedEquipmentIds();
    if (current.includes(equipmentId)) {
      this.selectedEquipmentIds.set(current.filter(id => id !== equipmentId));
    } else {
      this.selectedEquipmentIds.set([...current, equipmentId]);
    }
  }

  protected confirmBooking(): void {
    const tr = this.selectedTractor();
    if (!tr || !this.bookingFarmLocation.trim() || !this.bookingDate) {
      this.showError(this.txt('કૃપા કરીને તારીખ અને ખેતરનું સરનામું દાખલ કરો.', 'कृपया तारीख और खेत का पता दर्ज करें।', 'Please enter booking date and farm location.'));
      return;
    }
    this.bookingSubmitting.set(true);
    this.rentalService.createBooking({
      tractorId: tr.tractorId,
      equipmentIds: this.selectedEquipmentIds(),
      bookingDate: this.bookingDate,
      startTime: this.bookingStartTime,
      durationValue: this.bookingDuration(),
      durationUnit: this.bookingUnit(),
      farmLocation: this.bookingFarmLocation.trim(),
      customerLat: this.customerLat(),
      customerLng: this.customerLng(),
      notes: this.bookingNotes.trim()
    }).subscribe({
      next: booking => {
        this.bookingSubmitting.set(false);
        this.lastConfirmedBooking.set(booking);
        this.showToast(this.txt('બુકિંગ વિનંતી ટ્રેક્ટર માલિકને મોકલાઈ!', 'बुकिंग अनुरोध ट्रैक्टर मालिक को भेजा गया!', 'Booking request sent to tractor owner!'));
      },
      error: err => {
        this.bookingSubmitting.set(false);
        this.showError(err?.error?.message || this.txt('બુકિંગ કરવામાં ભૂલ આવી. સમય સ્લોટ તપાસો.', 'बुकिंग करने में त्रुटि। समय स्लॉट जांचें।', 'Could not create booking. Please check time slot.'));
      }
    });
  }

  protected changeBookingStatus(bookingId: number, status: BookingStatus, note = ''): void {
    this.rentalService.updateBookingStatus(bookingId, status, note).subscribe({
      next: () => {
        this.rentalService.loadOwnerSummary().subscribe();
        this.showToast(this.txt(`બુકિંગ સ્ટેટસ અપડેટ થયું: ${status}`, `बुकिंग स्टेटस अपडेट: ${status}`, `Booking updated: ${status}`));
      },
      error: err => {
        this.showError(err?.error?.message || this.txt('સ્ટેટસ બદલી શકાયું નહીં.', 'स्टेटस अपडेट नहीं हो सका।', 'Could not update booking status.'));
      }
    });
  }

  protected submitReview(bookingId: number): void {
    this.rentalService.addReview(bookingId, this.reviewRating(), this.reviewText).subscribe({
      next: () => {
        this.activeReviewBookingId.set(null);
        this.reviewText = '';
        this.reviewRating.set(5);
        this.showToast(this.txt('તમારા રેટિંગ બદલ આભાર!', 'आपकी रेटिंग के लिए धन्यवाद!', 'Thank you for your review!'));
      },
      error: err => {
        this.showError(err?.error?.message || this.txt('રેટિંગ સબમિટ થઈ શક્યું નહીં.', 'रेटिंग सबमिट नहीं हो सकी।', 'Could not submit review.'));
      }
    });
  }

  protected saveOwnerProfile(): void {
    if (!this.ownerFullName.trim() || !this.ownerMobile.trim() || !this.ownerVillage.trim()) {
      this.showError(this.txt('નામ, મોબાઇલ અને ગામ ફરજિયાત છે.', 'नाम, मोबाइल और गाँव आवश्यक हैं।', 'Name, mobile and village are required.'));
      return;
    }
    this.rentalService.saveOwnerProfile({
      fullName: this.ownerFullName.trim(),
      profilePhoto: this.ownerPhoto,
      mobileNumber: this.ownerMobile.trim(),
      village: this.ownerVillage.trim(),
      taluka: this.ownerTaluka.trim(),
      district: this.ownerDistrict.trim(),
      fullAddress: this.ownerFullAddress.trim(),
      currentLocation: this.ownerCurrentLocation.trim() || this.ownerVillage.trim(),
      latitude: this.ownerLat,
      longitude: this.ownerLng,
      aadhaarVerified: this.ownerAadhaarVerified
    }).subscribe({
      next: () => {
        this.showToast(this.txt('માલિક પ્રોફાઇલ સેવ થઈ ગઈ!', 'मालिक प्रोफ़ाइल सहेजी गई!', 'Owner profile saved!'));
        this.ownerSection.set('dashboard');
      },
      error: err => {
        this.showError(err?.error?.message || this.txt('પ્રોફાઇલ સેવ થઈ શકી નહીં.', 'प्रोफ़ाइल सहेजी नहीं जा सकी।', 'Failed to save owner profile.'));
      }
    });
  }

  protected startNewTractor(): void {
    this.editingTractorId.set(null);
    this.trName = '';
    this.trBrand = 'Mahindra';
    this.trModel = '';
    this.trHp = 45;
    this.trYear = new Date().getFullYear();
    this.trRegNumber = '';
    this.trDescription = '';
    this.trAvailable = true;
    this.trBaseRate = 500;
    this.trMinHours = 1;
    this.trExtraHourCharge = 0;
    this.trPerKmCharge = 0;
    this.trTransportCharge = 0;
    this.trOperatorIncluded = true;
    this.trFuelIncluded = true;
    this.trConditions = '';
    this.trLocation = this.ownerCurrentLocation || this.ownerVillage;
    this.trPhotos = [];
    this.ownerSection.set('tractor-form');
  }

  protected editTractor(tr: TractorItem): void {
    this.editingTractorId.set(tr.tractorId);
    this.trName = tr.tractorName;
    this.trBrand = tr.brand;
    this.trModel = tr.model;
    this.trHp = tr.horsepower;
    this.trYear = tr.manufacturingYear ?? new Date().getFullYear();
    this.trRegNumber = tr.registrationNumber;
    this.trDescription = tr.description ?? '';
    this.trAvailable = tr.available;
    this.trBaseRate = tr.baseHourlyRate;
    this.trMinHours = tr.minBookingHours;
    this.trExtraHourCharge = tr.extraHourlyCharge;
    this.trPerKmCharge = tr.perKmCharge;
    this.trTransportCharge = tr.transportCharge;
    this.trOperatorIncluded = tr.operatorIncluded;
    this.trFuelIncluded = tr.fuelIncluded;
    this.trConditions = tr.rentalConditions ?? '';
    this.trLocation = tr.currentLocation ?? '';
    this.trPhotos = [...tr.photos];
    this.ownerSection.set('tractor-form');
  }

  protected saveTractor(): void {
    if (!this.trName.trim() || !this.trModel.trim() || !this.trRegNumber.trim()) {
      this.showError(this.txt('ટ્રેક્ટર નામ, મોડેલ અને નંબર પ્લેટ ફરજિયાત છે.', 'ट्रैक्टर नाम, मॉडल और नंबर आवश्यक हैं।', 'Tractor name, model and registration number are required.'));
      return;
    }
    const payload = {
      tractorName: this.trName.trim(),
      brand: this.trBrand,
      model: this.trModel.trim(),
      horsepower: Number(this.trHp) || 45,
      manufacturingYear: Number(this.trYear) || null,
      registrationNumber: this.trRegNumber.trim().toUpperCase(),
      description: this.trDescription.trim(),
      available: this.trAvailable,
      baseHourlyRate: Number(this.trBaseRate) || 500,
      minBookingHours: Number(this.trMinHours) || 1,
      extraHourlyCharge: Number(this.trExtraHourCharge) || 0,
      perKmCharge: Number(this.trPerKmCharge) || 0,
      transportCharge: Number(this.trTransportCharge) || 0,
      operatorIncluded: this.trOperatorIncluded,
      fuelIncluded: this.trFuelIncluded,
      rentalConditions: this.trConditions.trim(),
      currentLocation: this.trLocation.trim(),
      latitude: this.ownerLat,
      longitude: this.ownerLng,
      photos: this.trPhotos
    };
    const editId = this.editingTractorId();
    const obs = editId
      ? this.rentalService.updateTractor(editId, payload)
      : this.rentalService.createTractor(payload);

    obs.subscribe({
      next: () => {
        this.rentalService.loadOwnerSummary().subscribe();
        this.ownerSection.set('dashboard');
        this.showToast(this.txt('ટ્રેક્ટર સફળતાપૂર્વક સેવ થયું!', 'ट्रैक्टर सफलतापूर्वक सहेजा गया!', 'Tractor saved successfully!'));
      },
      error: err => {
        this.showError(err?.error?.message || this.txt('ટ્રેક્ટર સેવ કરવામાં ભૂલ આવી.', 'ट्रैक्टर सहेजने में त्रुटि।', 'Failed to save tractor.'));
      }
    });
  }

  protected openEquipmentForm(tractorId: number, eq?: TractorEquipment): void {
    this.equipmentModalTractorId.set(tractorId);
    if (eq) {
      this.editingEquipmentId.set(eq.equipmentId);
      this.eqType = eq.equipmentType;
      this.eqName = eq.equipmentName;
      this.eqPhoto = eq.photoUrl;
      this.eqDescription = eq.description ?? '';
      this.eqPrice = eq.rentalPrice;
      this.eqComboPrice = eq.comboHourlyRate;
      this.eqUnit = eq.pricingUnit;
      this.eqAvailable = eq.available;
    } else {
      this.editingEquipmentId.set(null);
      this.eqType = 'ROTAVATOR';
      this.eqName = '';
      this.eqPhoto = null;
      this.eqDescription = '';
      this.eqPrice = 300;
      this.eqComboPrice = null;
      this.eqUnit = 'PER_HOUR';
      this.eqAvailable = true;
    }
  }

  protected saveEquipment(): void {
    const tractorId = this.equipmentModalTractorId();
    if (!tractorId || !this.eqName.trim()) {
      this.showError(this.txt('સાધનનું નામ દાખલ કરો.', 'उपकरण का नाम दर्ज करें।', 'Please enter equipment name.'));
      return;
    }
    const payload = {
      equipmentType: this.eqType,
      equipmentName: this.eqName.trim(),
      photoUrl: this.eqPhoto,
      description: this.eqDescription.trim(),
      rentalPrice: Number(this.eqPrice) || 0,
      comboHourlyRate: this.eqComboPrice !== null ? Number(this.eqComboPrice) : null,
      pricingUnit: this.eqUnit,
      available: this.eqAvailable
    };
    const editEqId = this.editingEquipmentId();
    const obs = editEqId
      ? this.rentalService.updateEquipment(editEqId, payload)
      : this.rentalService.addEquipment(tractorId, payload);

    obs.subscribe({
      next: () => {
        this.equipmentModalTractorId.set(null);
        this.rentalService.loadOwnerSummary().subscribe();
        this.showToast(this.txt('સાધન સેવ થઈ ગયું!', 'उपकरण सहेजा गया!', 'Equipment saved!'));
      },
      error: err => {
        this.showError(err?.error?.message || this.txt('સાધન સેવ થઈ શક્યું નહીં.', 'उपकरण सहेजा नहीं जा सका।', 'Failed to save equipment.'));
      }
    });
  }

  protected onFilesPicked(event: Event, target: 'ownerPhoto' | 'tractorPhotos' | 'equipmentPhoto'): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    if (files.length === 0) return;

    for (const file of files.slice(0, 4)) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        if (!result) return;
        if (target === 'ownerPhoto') this.ownerPhoto = result;
        else if (target === 'equipmentPhoto') this.eqPhoto = result;
        else this.trPhotos = [...this.trPhotos, result];
      };
      reader.readAsDataURL(file);
    }
    input.value = '';
  }

  protected googleMapsLink(lat: number | null, lng: number | null, fallbackQuery = ''): string {
    if (lat !== null && lng !== null) {
      return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallbackQuery || 'Gujarat')}`;
  }

  protected googleMapsRouteLink(b: TractorBooking): string {
    const origin = b.tractorLat !== null && b.tractorLng !== null ? `${b.tractorLat},${b.tractorLng}` : '';
    const dest = b.customerLat !== null && b.customerLng !== null ? `${b.customerLat},${b.customerLng}` : b.farmLocation;
    if (origin) {
      return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(dest)}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(dest)}`;
  }

  private showToast(msg: string): void {
    this.errorMsg.set('');
    this.toast.set(msg);
    setTimeout(() => this.toast.set(''), 4000);
  }

  private showError(msg: string): void {
    this.toast.set('');
    this.errorMsg.set(msg);
  }
}
