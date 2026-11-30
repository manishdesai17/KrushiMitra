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
}

export interface WeatherForecast {
  current: CurrentWeather;
  daily: DailyForecastDay[];
}

interface OpenMeteoForecastResponse extends OpenMeteoResponse {
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    precipitation_sum: number[];
    weather_code: number[];
  };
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
}
