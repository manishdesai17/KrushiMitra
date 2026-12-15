import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TractorBookingService, type TractorItem } from './tractor-booking.service';

describe('TractorBookingService', () => {
  let service: TractorBookingService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(TractorBookingService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('computes real Haversine distance only when coordinates are available', () => {
    expect(service.computeDistanceKm(null, 70.6, 21.7, 70.6)).toBeNull();
    const dist = service.computeDistanceKm(21.754, 70.623, 21.78, 70.65);
    expect(dist).not.toBeNull();
    expect(dist!).toBeGreaterThan(2);
    expect(dist!).toBeLessThan(6);
  });

  it('calculates transparent price breakdown from tractor, equipment, duration and distance', () => {
    const tractor: TractorItem = {
      tractorId: 1,
      ownerId: 10,
      ownerFarmerId: 100,
      tractorName: 'Mahindra 575 DI',
      brand: 'Mahindra',
      model: '575 DI',
      horsepower: 47,
      manufacturingYear: 2023,
      registrationNumber: 'GJ-03-TR-5751',
      description: null,
      available: true,
      baseHourlyRate: 500,
      minBookingHours: 1,
      extraHourlyCharge: 0,
      perKmCharge: 20,
      transportCharge: 100,
      operatorIncluded: true,
      fuelIncluded: true,
      rentalConditions: null,
      currentLocation: 'Jetpur',
      latitude: 21.754,
      longitude: 70.623,
      distanceKm: 4,
      ownerName: 'Ramesh Patel',
      ownerPhoto: null,
      ownerRating: 4.9,
      ownerTotalRatings: 12,
      ownerVillage: 'Jetpur',
      ownerTaluka: 'Jetpur',
      ownerDistrict: 'Rajkot',
      ownerAadhaarVerified: true,
      photos: [],
      equipments: [
        {
          equipmentId: 5,
          tractorId: 1,
          equipmentType: 'ROTAVATOR',
          equipmentName: 'Rotavator 6ft',
          photoUrl: null,
          description: null,
          rentalPrice: 300,
          comboHourlyRate: 800,
          pricingUnit: 'PER_HOUR',
          available: true
        }
      ]
    };

    const breakdown = service.calculatePriceBreakdown(tractor, [5], 2, 4);
    expect(breakdown.tractorPrice).toBe(1000);
    expect(breakdown.equipmentPrice).toBe(600);
    expect(breakdown.transportCharge).toBe(180);
    expect(breakdown.total).toBe(1780);
  });

  it('calls backend API to list tractors and create bookings', () => {
    service.loadAvailableTractors({ lat: 21.75, lng: 70.62, availableOnly: true, sortBy: 'nearest' }).subscribe();
    const listReq = http.expectOne(req => req.url.endsWith('/api/tractors') && req.params.get('sortBy') === 'nearest');
    expect(listReq.request.method).toBe('GET');
    listReq.flush([]);
    expect(service.availableTractors()).toEqual([]);
  });
});
