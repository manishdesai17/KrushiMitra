import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

interface OpenMeteoResponse {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    weather_code: number;
    wind_speed_10m: number;
  };
}

export interface CurrentWeather {
  temperature: number;
  feelsLike: number;
  humidity: number;
  weatherCode: number;
  windSpeed: number;
}

export interface DailyForecastDay {
  date: string;
  tempMax: number;
  tempMin: number;
  rainProbability: number;
  precipitationMm: number;
  weatherCode: number;
  sunrise?: string;
  sunset?: string;
}

export interface PlantWeatherDetail {
  locationLabel: string;
  localTime: string;
  temperature: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  rainProbability: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  cloudCover: number;
  weatherCode: number;
  sunrise: string;
  sunset: string;
  daily: DailyForecastDay[];
}

export interface WeatherForecast {
  current: CurrentWeather;
  daily: DailyForecastDay[];
}

interface OpenMeteoForecastResponse extends OpenMeteoResponse {
  current: OpenMeteoResponse['current'] & {
    cloud_cover?: number;
    wind_direction_10m?: number;
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    precipitation_sum: number[];
    weather_code: number[];
    sunrise?: string[];
    sunset?: string[];
  };
  utc_offset_seconds?: number;
}

interface OpenMeteoGeocodeResponse {
  results?: {
    name: string;
    admin1?: string;
    country?: string;
    latitude: number;
    longitude: number;
  }[];
}

@Injectable({ providedIn: 'root' })
export class WeatherService {
  private readonly http = inject(HttpClient);

  current(latitude: number, longitude: number): Observable<CurrentWeather> {
    return this.http.get<OpenMeteoResponse>('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: String(latitude),
        longitude: String(longitude),
        current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m',
        timezone: 'auto'
      }
    }).pipe(map(response => ({
      temperature: response.current.temperature_2m,
      feelsLike: response.current.apparent_temperature,
      humidity: response.current.relative_humidity_2m,
      weatherCode: response.current.weather_code,
      windSpeed: response.current.wind_speed_10m
    })));
  }

  forecast7Day(latitude: number, longitude: number): Observable<WeatherForecast> {
    return this.http.get<OpenMeteoForecastResponse>('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: String(latitude),
        longitude: String(longitude),
        current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum',
        forecast_days: '7',
        timezone: 'auto'
      }
    }).pipe(map(response => ({
      current: {
        temperature: response.current.temperature_2m,
        feelsLike: response.current.apparent_temperature,
        humidity: response.current.relative_humidity_2m,
        weatherCode: response.current.weather_code,
        windSpeed: response.current.wind_speed_10m
      },
      daily: response.daily.time.map((date, idx) => ({
        date,
        tempMax: response.daily.temperature_2m_max[idx] ?? 0,
        tempMin: response.daily.temperature_2m_min[idx] ?? 0,
        rainProbability: response.daily.precipitation_probability_max[idx] ?? 0,
        precipitationMm: response.daily.precipitation_sum[idx] ?? 0,
        weatherCode: response.daily.weather_code[idx] ?? 0
      }))
    })));
  }

  geocodeLocation(query: string): Observable<{ name: string; latitude: number; longitude: number } | null> {
    return this.http.get<OpenMeteoGeocodeResponse>('https://geocoding-api.open-meteo.com/v1/search', {
      params: {
        name: query.trim(),
        count: '1',
        language: 'en',
        format: 'json'
      }
    }).pipe(map(res => {
      const hit = res.results?.[0];
      return hit ? {
        name: [hit.name, hit.admin1].filter(Boolean).join(', '),
        latitude: hit.latitude,
        longitude: hit.longitude
      } : null;
    }));
  }

  plantWeather(latitude: number, longitude: number, locationLabel: string): Observable<PlantWeatherDetail> {
    return this.http.get<OpenMeteoForecastResponse>('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: String(latitude),
        longitude: String(longitude),
        current: 'temperature_2m,apparent_temperature,relative_humidity_2m,cloud_cover,weather_code,wind_speed_10m,wind_direction_10m',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,sunrise,sunset',
        forecast_days: '7',
        timezone: 'auto'
      }
    }).pipe(map(response => ({
      locationLabel,
      localTime: new Date().toLocaleString(),
      temperature: response.current.temperature_2m,
      feelsLike: response.current.apparent_temperature,
      tempMin: response.daily.temperature_2m_min[0] ?? response.current.temperature_2m,
      tempMax: response.daily.temperature_2m_max[0] ?? response.current.temperature_2m,
      rainProbability: response.daily.precipitation_probability_max[0] ?? 0,
      humidity: response.current.relative_humidity_2m,
      windSpeed: response.current.wind_speed_10m,
      windDirection: response.current.wind_direction_10m ?? 0,
      cloudCover: response.current.cloud_cover ?? 0,
      weatherCode: response.current.weather_code,
      sunrise: response.daily.sunrise?.[0]?.slice(11, 16) ?? '—',
      sunset: response.daily.sunset?.[0]?.slice(11, 16) ?? '—',
      daily: response.daily.time.map((date, idx) => ({
        date,
        tempMax: response.daily.temperature_2m_max[idx] ?? 0,
        tempMin: response.daily.temperature_2m_min[idx] ?? 0,
        rainProbability: response.daily.precipitation_probability_max[idx] ?? 0,
        precipitationMm: response.daily.precipitation_sum[idx] ?? 0,
        weatherCode: response.daily.weather_code[idx] ?? 0,
        sunrise: response.daily.sunrise?.[idx]?.slice(11, 16),
        sunset: response.daily.sunset?.[idx]?.slice(11, 16)
      }))
    })));
  }
}
