import { TestBed } from '@angular/core/testing';
import { TractorBookingService } from './tractor-booking.service';

describe('TractorBookingService', () => {
  let service: TractorBookingService;

  beforeEach(() => {
    localStorage.removeItem('km_tractors_v1');
    localStorage.removeItem('km_tractor_bookings_v1');
    TestBed.configureTestingModule({});
    service = TestBed.inject(TractorBookingService);
  });

  afterEach(() => {
    service.cleanupTimers();
    localStorage.removeItem('km_tractors_v1');
    localStorage.removeItem('km_tractor_bookings_v1');
  });

  it('loads seeded online tractors by default', () => {
    expect(service.onlineTractors().length).toBeGreaterThanOrEqual(4);
    expect(service.myTractors().length).toBe(0);
  });

  it('registers a user tractor and toggles its online duty status', () => {
    const created = service.registerTractor({
      ownerName: 'વિજયભાઈ પટેલ',
      phone: '9825099887',
      model: 'Kubota MU4501',
      hp: 45,
      plateNumber: 'gj-03-tr-5544',
      village: 'ઉપલેટા',
      taluka: 'ઉપલેટા',
      district: 'રાજકોટ',
      implements: ['rotavator', 'seed-drill'],
      ratePerHour: 850,
      ratePerAcre: 1050
    });

    expect(created.isUserOwned).toBeTrue();
    expect(created.plateNumber).toBe('GJ-03-TR-5544');
    expect(created.online).toBeTrue();
    expect(service.myTractors().length).toBe(1);

    service.toggleTractorOnline(created.id);
    expect(service.myTractors()[0].online).toBeFalse();
  });

  it('calculates fare estimates and runs full Rapido-style booking lifecycle', () => {
    const fare = service.calculateEstimate('rotavator', 2, 2);
    expect(fare).toBeGreaterThan(0);

    const booking = service.createBooking({
      farmerName: 'કિશનભાઈ',
      farmerPhone: '9876543210',
      farmName: 'વાડી નં. ૧',
      village: 'જેતપુર',
      implement: 'rotavator',
      hours: 2,
      acres: 2
    }, false);

    expect(booking.status).toBe('searching');
    expect(booking.pin.length).toBe(4);
    expect(service.activeBooking()?.id).toBe(booking.id);

    const tractor = service.onlineTractors()[0];
    service.acceptBooking(booking.id, tractor.id);
    expect(service.activeBooking()?.status).toBe('accepted');
    expect(service.activeBooking()?.driverName).toBe(tractor.ownerName);

    service.markArrived(booking.id);
    expect(service.activeBooking()?.status).toBe('arrived');
    expect(service.activeBooking()?.distanceKm).toBe(0);

    expect(service.startWork(booking.id, '0000')).toBeFalse();
    expect(service.startWork(booking.id, booking.pin)).toBeTrue();
    expect(service.activeBooking()?.status).toBe('in_progress');

    service.completeWork(booking.id);
    expect(service.activeBooking()).toBeNull();
    expect(service.historyBookings()[0].status).toBe('completed');

    service.rateBooking(booking.id, 5, 'સમયસર અને સરસ કામ');
    expect(service.historyBookings()[0].rating).toBe(5);
  });

  it('cancels an active searching booking', () => {
    const booking = service.createBooking({
      farmerName: 'મનસુખભાઈ',
      farmerPhone: '9898989898',
      farmName: 'દક્ષિણ ખેતર',
      village: 'ગોંડલ',
      implement: 'plough',
      hours: 1,
      acres: 1
    }, false);

    service.cancelBooking(booking.id);
    expect(service.activeBooking()).toBeNull();
    expect(service.historyBookings()[0].status).toBe('cancelled');
  });
});
