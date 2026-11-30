import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { LanguageCode, LanguageService } from '../i18n/language.service';
import { FarmerDataStorageService } from '../storage/farmer-data-storage.service';
import type { PlantWeatherDetail } from '../weather/weather.service';
import type {
  PlantNotificationItem,
  PlantNotificationPrefs,
  PlantRecord
} from './plant-journey.data';

type BuildNotifFn = (
  plant: PlantRecord,
  lang: LanguageCode,
  weather: PlantWeatherDetail | null,
  readIds: string[],
  dateStr: string
) => PlantNotificationItem;

const DEFAULT_PREFS: PlantNotificationPrefs = {
  irrigation: true,
  pestInspection: true,
  fertilizer: true,
  weather: true,
  market: true
};

@Injectable({ providedIn: 'root' })
export class PlantJourneyService {
  private readonly storage = inject(FarmerDataStorageService);
  private readonly language = inject(LanguageService);
  private readonly auth = inject(AuthService);

  readonly plants = signal<PlantRecord[]>([]);
  readonly selectedPlantId = signal<number | null>(null);
  readonly readNotificationIds = signal<string[]>([]);
  readonly notificationPrefs = signal<PlantNotificationPrefs>({ ...DEFAULT_PREFS });
  readonly weatherByPlantId = signal<Record<number, PlantWeatherDetail | null>>({});
  readonly addRequest = signal<{ open: boolean; farmName?: string }>({ open: false });
  private readonly notifBuilder = signal<BuildNotifFn | null>(null);

  readonly selectedPlant = computed(() =>
    this.plants().find(p => p.id === this.selectedPlantId()) ?? null
  );

  readonly dailyNotifications = computed<PlantNotificationItem[]>(() => {
    const buildNotif = this.notifBuilder();
    const list = this.plants();
    if (!buildNotif || list.length === 0) return [];
    const lang = this.language.language();
    const readIds = this.readNotificationIds();
    const prefs = this.notificationPrefs();
    const weatherMap = this.weatherByPlantId();
    const today = this.todayString();

    return list
      .filter(p => !!p.sowingDate)
      .map(plant => buildNotif(plant, lang, weatherMap[plant.id] ?? null, readIds, today))
      .filter(item => {
        if (item.category === 'irrigation' && !prefs.irrigation) return false;
        if (item.category === 'pest' && !prefs.pestInspection) return false;
        if (item.category === 'fertilizer' && !prefs.fertilizer) return false;
        if (item.category === 'weather' && !prefs.weather) return false;
        return true;
      });
  });

  readonly unreadCount = computed(() =>
    this.dailyNotifications().filter(item => !item.read).length
  );

  loadForCurrentFarmer(): void {
    if (!this.auth.isAuthenticated()) {
      this.clear();
      return;
    }
    this.plants.set(this.storage.read<PlantRecord[]>('km-plants', []));
    this.readNotificationIds.set(this.storage.read<string[]>('km-plant-read-notifs', []));
    this.notificationPrefs.set(this.storage.read<PlantNotificationPrefs>('km-plant-notif-prefs', { ...DEFAULT_PREFS }));
    if (this.plants().length > 0) this.ensureNotifBuilder();
  }

  clear(): void {
    this.plants.set([]);
    this.selectedPlantId.set(null);
    this.readNotificationIds.set([]);
    this.weatherByPlantId.set({});
    this.addRequest.set({ open: false });
  }

  requestAddPlant(farmName?: string): void {
    this.selectedPlantId.set(null);
    this.addRequest.set({ open: true, farmName });
  }

  clearAddRequest(): void {
    this.addRequest.set({ open: false });
  }

  savePlant(record: Omit<PlantRecord, 'id'>, editId: number | null = null): PlantRecord {
    const id = editId ?? Date.now();
    const plant: PlantRecord = { ...record, id };
    this.plants.update(list =>
      list.some(item => item.id === id)
        ? list.map(item => item.id === id ? plant : item)
        : [plant, ...list]
    );
    this.persistPlants();
    this.ensureNotifBuilder();
    return plant;
  }

  private ensureNotifBuilder(): void {
    if (this.notifBuilder()) return;
    void import('./plant-notifications').then(mod => {
      this.notifBuilder.set(mod.buildPlantDailyNotification);
    });
  }

  updatePlant(id: number, updater: (plant: PlantRecord) => PlantRecord): void {
    this.plants.update(list => list.map(item => item.id === id ? updater(item) : item));
    this.persistPlants();
  }

  deletePlant(id: number): void {
    this.plants.update(list => list.filter(item => item.id !== id));
    if (this.selectedPlantId() === id) this.selectedPlantId.set(null);
    this.persistPlants();
  }

  setPlantWeather(plantId: number, weather: PlantWeatherDetail | null): void {
    this.weatherByPlantId.update(map => ({ ...map, [plantId]: weather }));
  }

  markNotificationRead(notificationId: string): void {
    if (this.readNotificationIds().includes(notificationId)) return;
    this.readNotificationIds.update(ids => [notificationId, ...ids].slice(0, 200));
    this.storage.write('km-plant-read-notifs', this.readNotificationIds());
  }

  updatePrefs(prefs: PlantNotificationPrefs): void {
    this.notificationPrefs.set({ ...prefs });
    this.storage.write('km-plant-notif-prefs', prefs);
  }

  todayString(date = new Date()): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  private persistPlants(): void {
    this.storage.write('km-plants', this.plants());
  }
}
