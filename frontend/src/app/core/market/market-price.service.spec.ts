import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MarketPrice, MarketPriceService } from './market-price.service';

describe('MarketPriceService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
  });

  it('requests official prices with the selected commodity and location', () => {
    const service = TestBed.inject(MarketPriceService);
    const http = TestBed.inject(HttpTestingController);
    let result: unknown;

    service.search('Potato', 'Gujarat', 'Banaskantha', '').subscribe(value => result = value);
    const request = http.expectOne(request => request.url === 'http://localhost:8080/api/market/prices');
    expect(request.request.params.get('commodity')).toBe('Potato');
    expect(request.request.params.get('state')).toBe('Gujarat');
    expect(request.request.params.get('district')).toBe('Banaskantha');
    expect(request.request.params.has('market')).toBeFalse();
    request.flush([]);

    expect(result).toEqual([]);
    http.verify();
  });

  it('maps api.dharun.dev fallback data and sorts by highest modal price first when backend is offline', () => {
    const service = TestBed.inject(MarketPriceService);
    const http = TestBed.inject(HttpTestingController);
    let result: MarketPrice[] = [];

    service.search('Potato', 'Gujarat', '', '').subscribe(value => result = value);

    const backendReq = http.expectOne(req => req.url === 'http://localhost:8080/api/market/prices');
    backendReq.error(new ProgressEvent('error'), { status: 0, statusText: 'Unknown Error' });

    const directReq = http.expectOne(req => req.url === 'https://api.dharun.dev/v1/mandi');
    expect(directReq.request.params.get('commodity')).toBe('Potato');
    expect(directReq.request.params.get('state')).toBe('Gujarat');
    directReq.flush({
      data: [
        {
          date: '2026-11-29',
          state: 'Gujarat',
          district: 'Rajkot',
          market: 'Gondal APMC',
          commodity: 'Potato',
          variety: 'Local',
          min_price: 600,
          max_price: 1250,
          modal_price: 925
        },
        {
          date: '2026-11-29',
          state: 'Gujarat',
          district: 'Navsari',
          market: 'Navsari APMC',
          commodity: 'Potato',
          variety: 'Potato',
          min_price: 700,
          max_price: 1900,
          modal_price: 1300
        }
      ]
    });

    expect(result.length).toBe(2);
    expect(result[0].market).toBe('Navsari APMC');
    expect(result[0].modalPrice).toBe(1300);
    expect(result[0].arrivalDate).toBe('2026-11-29');
    expect(result[1].market).toBe('Gondal APMC');
    http.verify();
  });
});
