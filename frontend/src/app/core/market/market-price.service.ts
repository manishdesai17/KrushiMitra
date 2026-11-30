import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { AppConfigService } from '../config/app-config.service';

export interface MarketPrice {
  state: string;
  district: string;
  market: string;
  commodity: string;
  variety: string;
  arrivalDate: string;
  minPrice: number | null;
  maxPrice: number | null;
  modalPrice: number | null;
  reportedPrice: number | null;
  priceUnit: string | null;
}

interface DharunMandiRecord {
  date?: string;
  state?: string;
  district?: string;
  market?: string;
  commodity?: string;
  variety?: string;
  grade?: string;
  min_price?: number | null;
  max_price?: number | null;
  modal_price?: number | null;
}

interface DharunMandiResponse {
  data?: DharunMandiRecord[];
}

const DHARUN_MANDI_ENDPOINT = 'https://api.dharun.dev/v1/mandi';

@Injectable({ providedIn: 'root' })
export class MarketPriceService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(AppConfigService).marketPricesUrl;

  search(commodity: string, state: string, district: string, market: string): Observable<MarketPrice[]> {
    let params = new HttpParams().set('commodity', commodity.trim());
    if (state.trim()) params = params.set('state', state.trim());
    if (district.trim()) params = params.set('district', district.trim());
    if (market.trim()) params = params.set('market', market.trim());

    return this.http.get<MarketPrice[]>(this.apiUrl, { params }).pipe(
      map(items => this.normalizeAndSort(items)),
      catchError((error: HttpErrorResponse) => {
        if (error.status !== 0 && error.status < 500 && error.status !== 404) {
          return throwError(() => error);
        }
        return this.fetchDirectlyFromMandiApi(commodity, state, district, market);
      })
    );
  }

  fetchLiveBoard(state = '', limit = 100): Observable<MarketPrice[]> {
    let params = new HttpParams().set('limit', String(limit));
    if (state.trim()) params = params.set('state', state.trim());

    return this.http.get<DharunMandiResponse>(DHARUN_MANDI_ENDPOINT, { params }).pipe(
      map(res => {
        const mapped: MarketPrice[] = (res.data ?? []).map(item => ({
          state: item.state ?? '',
          district: item.district ?? '',
          market: item.market ?? '',
          commodity: item.commodity ?? '',
          variety: item.variety || item.grade || '',
          arrivalDate: item.date ?? '',
          minPrice: item.min_price ?? null,
          maxPrice: item.max_price ?? null,
          modalPrice: item.modal_price ?? null,
          reportedPrice: item.modal_price ?? null,
          priceUnit: '₹ / quintal'
        }));
        return this.normalizeAndSort(mapped);
      })
    );
  }

  private fetchDirectlyFromMandiApi(
    commodity: string,
    state: string,
    district: string,
    market: string
  ): Observable<MarketPrice[]> {
    let params = new HttpParams()
      .set('commodity', commodity.trim())
      .set('limit', '100');
    if (state.trim()) params = params.set('state', state.trim());
    if (district.trim()) params = params.set('district', district.trim());
    if (market.trim()) params = params.set('market', market.trim());

    return this.http.get<DharunMandiResponse>(DHARUN_MANDI_ENDPOINT, { params }).pipe(
      map(res => {
        const mapped: MarketPrice[] = (res.data ?? []).map(item => ({
          state: item.state ?? '',
          district: item.district ?? '',
          market: item.market ?? '',
          commodity: item.commodity ?? commodity.trim(),
          variety: item.variety || item.grade || '',
          arrivalDate: item.date ?? '',
          minPrice: item.min_price ?? null,
          maxPrice: item.max_price ?? null,
          modalPrice: item.modal_price ?? null,
          reportedPrice: item.modal_price ?? null,
          priceUnit: '₹ / quintal'
        }));
        return this.normalizeAndSort(mapped);
      })
    );
  }

  private normalizeAndSort(items: MarketPrice[]): MarketPrice[] {
    return (items ?? [])
      .map(item => ({
        ...item,
        reportedPrice: item.reportedPrice ?? item.modalPrice ?? null,
        priceUnit: item.priceUnit ?? '₹ / quintal'
      }))
      .sort((a, b) => (b.modalPrice ?? b.reportedPrice ?? -1) - (a.modalPrice ?? a.reportedPrice ?? -1));
  }
}
