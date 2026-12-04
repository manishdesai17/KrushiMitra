import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import {
  LucideArrowLeft,
  LucideArrowUpRight,
  LucideBell,
  LucideCheck,
  LucideDownload,
  LucidePause,
  LucidePencil,
  LucidePlay,
  LucidePlus,
  LucideSearch,
  LucideSprout,
  LucideSquare,
  LucideTrash,
  LucideVolume2,
  LucideX
} from '@lucide/angular';
import { AssistantService } from '../../core/assistant/assistant.service';
import { SpeechService } from '../../core/assistant/speech.service';
import { AuthService } from '../../core/auth/auth.service';
import { cropDateForDay } from '../../core/crops/crop-lifecycle';
import { LanguageService } from '../../core/i18n/language.service';
import { CROP_DIRECTORY_100, type CropDirectoryItem } from '../../core/data/crop-catalog-100.data';
import { MarketPrice, MarketPriceService } from '../../core/market/market-price.service';
import {
  buildAutoCalendarEvents,
  buildPlantDailyTasks,
  computePlantAgeDays,
  computePlantStages,
  findPlantTemplate,
  PLANT_TEMPLATES,
  type ComputedPlantStage,
  type PlantCalendarEvent,
  type PlantCategory,
  type PlantHealthStatus,
  type PlantNotificationPrefs,
  type PlantRecord
} from '../../core/plants/plant-journey.data';
import {
  buildPlantWeatherAlerts,
  getStageInstructionDetail,
  type PlantWeatherAlert,
  type StageInstructionDetail
} from '../../core/plants/plant-stage-instructions';
import { PlantJourneyService } from '../../core/plants/plant-journey.service';
import { WeatherService, type PlantWeatherDetail } from '../../core/weather/weather.service';
import { CropGrowthIllustrationComponent } from '../crops/crop-growth-illustration.component';

type PlantTab = 'overview' | 'journey' | 'today' | 'voice' | 'weather' | 'health' | 'calendar' | 'history';

export interface ExistingFarmOption {
  name: string;
  village: string;
  area: number;
  unit: 'એકર' | 'હેક્ટર';
  soil: string;
  irrigation: string;
}

@Component({
  selector: 'app-my-plants',
  imports: [
    FormsModule,
    CropGrowthIllustrationComponent,
    LucideArrowLeft,
    LucideArrowUpRight,
    LucideBell,
    LucideCheck,
    LucideDownload,
    LucidePause,
    LucidePencil,
    LucidePlay,
    LucidePlus,
    LucideSearch,
    LucideSprout,
    LucideSquare,
    LucideTrash,
    LucideVolume2,
    LucideX
  ],
  templateUrl: './my-plants.component.html',
  styleUrl: './my-plants.component.css'
})
export class MyPlantsComponent {
  protected readonly plantService = inject(PlantJourneyService);
  protected readonly language = inject(LanguageService);
  private readonly auth = inject(AuthService);
  private readonly weatherService = inject(WeatherService);
  private readonly marketService = inject(MarketPriceService);
  private readonly assistant = inject(AssistantService);
  protected readonly speech = inject(SpeechService);

  readonly existingFarms = input<ExistingFarmOption[]>([]);
  readonly backHome = output<void>();

  protected readonly templates = PLANT_TEMPLATES;
  protected readonly all100Crops = CROP_DIRECTORY_100;
  protected readonly cropQuickSearch = signal('');
  protected readonly cropDropdownOpen = signal(false);
  protected readonly filtered100Crops = computed(() => {
    const q = this.cropQuickSearch().trim().toLowerCase();
    if (!q) return this.all100Crops;
    return this.all100Crops.filter(c => `${c.id} ${c.nameGu} ${c.nameHi} ${c.nameEn}`.toLowerCase().includes(q));
  });
  protected readonly searchText = signal('');
  protected readonly categoryFilter = signal<PlantCategory | 'all'>('all');
  protected readonly dialogOpen = signal(false);
  protected readonly editPlantId = signal<number | null>(null);
  protected readonly activeTab = signal<PlantTab>('overview');
  protected readonly calendarFilter = signal<'all' | 'upcoming' | 'completed'>('all');
  protected readonly prefsOpen = signal(false);
  protected readonly selectedStageId = signal<string | null>(null);
  protected readonly savedBanner = signal('');

  // Weather state per selected plant
  protected readonly weatherLoading = signal(false);
  protected readonly weatherError = signal('');
  protected readonly currentPlantWeather = computed<PlantWeatherDetail | null>(() => {
    const plant = this.plantService.selectedPlant();
    return plant ? (this.plantService.weatherByPlantId()[plant.id] ?? null) : null;
  });

  // Market state for selected plant (sorted descending by modal price)
  protected readonly marketLoading = signal(false);
  protected readonly marketError = signal('');
  protected readonly marketRawPrices = signal<MarketPrice[]>([]);
  protected readonly marketFilterText = signal('');
  protected readonly marketDistrictFilter = signal('');
  protected readonly marketTransportCost = signal(0);
  protected readonly sortedMarketPrices = computed(() => {
    const text = this.marketFilterText().trim().toLocaleLowerCase();
    const district = this.marketDistrictFilter().trim().toLocaleLowerCase();
    return this.marketRawPrices()
      .filter(p =>
        (!text || `${p.market} ${p.commodity} ${p.variety}`.toLocaleLowerCase().includes(text))
        && (!district || `${p.district} ${p.state}`.toLocaleLowerCase().includes(district))
      )
      .sort((a, b) => (b.modalPrice ?? b.reportedPrice ?? 0) - (a.modalPrice ?? a.reportedPrice ?? 0));
  });

  // Photo progress & comparison state
  protected readonly photoNoteDraft = signal('');
  protected readonly photoStageDraft = signal('');
  protected readonly photoPreviewDraft = signal<string | null>(null);
  protected readonly photoAiLoading = signal(false);
  protected readonly photoAiMessage = signal('');
  protected readonly comparePrevPhotoId = signal<number | null>(null);
  protected readonly compareCurrPhotoId = signal<number | null>(null);

  // Disease monitor state
  protected readonly diseaseSymptoms = signal('');
  protected readonly diseasePhotoPreview = signal<string | null>(null);
  protected readonly diseasePhotoFile = signal<File | null>(null);
  protected readonly diseaseLoading = signal(false);
  protected readonly diseaseLatestNote = signal('');

  // Custom calendar event draft
  protected calendarEventDraft = { id: 0, date: this.plantService.todayString(), title: '' };
  protected editingCalendarId = signal<number | null>(null);

  // Add/edit plant draft
  protected draft = this.emptyPlantDraft();

  protected readonly filteredPlants = computed(() => {
    const query = this.searchText().trim().toLocaleLowerCase();
    const category = this.categoryFilter();
    return this.plantService.plants().filter(plant =>
      (category === 'all' || plant.category === category)
      && (!query || `${plant.name} ${plant.cropKey} ${plant.farmName} ${plant.village}`.toLocaleLowerCase().includes(query))
    );
  });

  protected readonly selectedPlantStages = computed<ComputedPlantStage[]>(() => {
    const plant = this.plantService.selectedPlant();
    return plant ? computePlantStages(plant) : [];
  });

  protected readonly currentPlantStage = computed<ComputedPlantStage | null>(() => {
    const stages = this.selectedPlantStages();
    return stages.find(s => s.status === 'current') ?? stages[stages.length - 1] ?? null;
  });

  protected readonly nextPlantStage = computed<ComputedPlantStage | null>(() => {
    const stages = this.selectedPlantStages();
    const curr = this.currentPlantStage();
    if (!curr) return null;
    const idx = stages.findIndex(s => s.id === curr.id);
    return idx >= 0 && idx + 1 < stages.length ? stages[idx + 1] : null;
  });

  protected readonly selectedStageDetail = computed<StageInstructionDetail | null>(() => {
    const plant = this.plantService.selectedPlant();
    const stages = this.selectedPlantStages();
    if (!plant || stages.length === 0) return null;
    const stageId = this.selectedStageId();
    const target = stageId ? (stages.find(s => s.id === stageId) ?? this.currentPlantStage()) : this.currentPlantStage();
    if (!target) return null;
    const idx = stages.findIndex(s => s.id === target.id);
    const next = idx >= 0 && idx + 1 < stages.length ? stages[idx + 1] : null;
    return getStageInstructionDetail(plant, target, next, this.language.language());
  });

  protected readonly weatherAlerts = computed<PlantWeatherAlert[]>(() => {
    const plant = this.plantService.selectedPlant();
    if (!plant) return [];
    return buildPlantWeatherAlerts(plant, this.currentPlantWeather(), this.language.language());
  });

  protected readonly activityHistoryEntries = computed(() => {
    const plant = this.plantService.selectedPlant();
    if (!plant?.completedTaskKeys) return [];
    return Object.entries(plant.completedTaskKeys)
      .filter(([, keys]) => keys.length > 0)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([date, keys]) => ({ date, count: keys.length, keys }));
  });

  protected readonly selectedPlantAge = computed(() => {
    const plant = this.plantService.selectedPlant();
    return plant ? computePlantAgeDays(plant.sowingDate) : 0;
  });

  protected readonly selectedPlantProgress = computed(() => {
    const plant = this.plantService.selectedPlant();
    if (!plant) return 0;
    const total = Math.max(1, plant.cycleDays || 90);
    return Math.min(100, Math.round((this.selectedPlantAge() / total) * 100));
  });

  protected plantRealPhoto(plant: PlantRecord): string {
    if (plant.photoUrl && plant.photoUrl.startsWith('data:')) {
      return plant.photoUrl;
    }
    const keyNorm = (plant.cropKey || '').toLowerCase();
    const nameNorm = (plant.name || '').toLowerCase();
    const match = this.all100Crops.find(c =>
      c.key.toLowerCase() === keyNorm ||
      c.nameEn.toLowerCase() === nameNorm ||
      c.nameGu === plant.name ||
      c.nameHi === plant.name
    );
    return match?.image || plant.photoUrl || '/assets/images/crop-wheat.jpg';
  }

  protected readonly selectedPlantTasks = computed(() => {
    const plant = this.plantService.selectedPlant();
    if (!plant) return [];
    const today = this.plantService.todayString();
    const completed = plant.completedTaskKeys?.[today] ?? [];
    return buildPlantDailyTasks(plant, this.language.language(), this.currentPlantWeather(), completed);
  });

  protected readonly taskStats = computed(() => {
    const tasks = this.selectedPlantTasks();
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pending, pct };
  });

  protected readonly combinedCalendarEvents = computed<PlantCalendarEvent[]>(() => {
    const plant = this.plantService.selectedPlant();
    if (!plant) return [];
    const autoEvents = buildAutoCalendarEvents(plant, this.language.language());
    const customEvents = plant.calendarEvents ?? [];
    const all = [...autoEvents, ...customEvents].sort((a, b) => a.date.localeCompare(b.date));
    const filter = this.calendarFilter();
    if (filter === 'completed') return all.filter(e => e.completed);
    if (filter === 'upcoming') return all.filter(e => !e.completed);
    return all;
  });

  constructor() {
    effect(() => {
      const req = this.plantService.addRequest();
      if (req.open) {
        this.plantService.clearAddRequest();
        this.openAddPlant();
        if (req.farmName) {
          this.draft.farmName = req.farmName;
          this.onFarmPicked(req.farmName);
        }
      }
    });
    effect(() => {
      const plant = this.plantService.selectedPlant();
      if (!plant) return;
      // Refresh market prices and location weather when opening a plant dashboard
      this.loadPlantMarketPrices(plant);
      if (!this.plantService.weatherByPlantId()[plant.id]) {
        this.loadPlantWeather(plant);
      }
      const photos = plant.photos ?? [];
      if (photos.length >= 2) {
        this.comparePrevPhotoId.set(photos[photos.length - 2].id);
        this.compareCurrPhotoId.set(photos[photos.length - 1].id);
      } else if (photos.length === 1) {
        this.comparePrevPhotoId.set(photos[0].id);
        this.compareCurrPhotoId.set(photos[0].id);
      }
    });
  }

  protected txt(gu: string, hi: string, en: string): string {
    const lang = this.language.language();
    return lang === 'hi' ? hi : lang === 'en' ? en : gu;
  }

  protected computeAge(plant: PlantRecord): number {
    return computePlantAgeDays(plant.sowingDate);
  }

  protected loc(value: { gu: string; hi: string; en: string }): string {
    return value[this.language.language()];
  }

  protected openAddPlant(plant?: PlantRecord): void {
    this.editPlantId.set(plant?.id ?? null);
    if (plant) {
      this.draft = {
        cropKey: plant.cropKey,
        name: plant.name,
        photoUrl: plant.photoUrl,
        category: plant.category,
        farmName: plant.farmName,
        landArea: plant.landArea,
        areaUnit: plant.areaUnit,
        sowingDate: plant.sowingDate,
        plantingMethod: plant.plantingMethod,
        soilType: plant.soilType,
        irrigationType: plant.irrigationType,
        village: plant.village,
        district: plant.district,
        state: plant.state,
        farmDetails: plant.farmDetails ?? '',
        expectedHarvestDate: plant.expectedHarvestDate,
        cycleDays: plant.cycleDays
      };
    } else {
      this.draft = this.emptyPlantDraft();
    }
    this.dialogOpen.set(true);
  }

  protected closeCropDropdownSoon(): void {
    setTimeout(() => this.cropDropdownOpen.set(false), 180);
  }

  protected on100CropSearchInput(value: string): void {
    this.cropQuickSearch.set(value);
    this.cropDropdownOpen.set(true);
  }

  protected pick100Crop(found: CropDirectoryItem): void {
    this.cropDropdownOpen.set(false);
    this.cropQuickSearch.set(this.txt(found.nameGu, found.nameHi, found.nameEn));
    const tpl = findPlantTemplate(found.key || found.nameEn);
    this.draft.cropKey = tpl.key;
    this.draft.name = this.txt(found.nameGu, found.nameHi, found.nameEn);
    this.draft.photoUrl = found.image;
    this.draft.category = found.category === 'cereal' ? 'cereal'
      : found.category === 'oilseed' ? 'oilseed'
      : found.category === 'vegetable' ? 'vegetable'
      : found.category === 'spice' ? 'spice'
      : found.category === 'fruit' ? 'fruit'
      : found.key === 'cotton' ? 'fiber' : 'other';
    this.draft.cycleDays = tpl.defaultCycleDays;
    this.recalculateHarvestDate();
  }

  protected onTemplateSelect(cropKey: string): void {
    const tpl = findPlantTemplate(cropKey);
    this.draft.cropKey = tpl.key;
    if (!this.editPlantId()) {
      this.draft.name = this.loc(tpl.name);
      this.draft.photoUrl = tpl.photoUrl;
      this.draft.category = tpl.category;
      this.draft.cycleDays = tpl.defaultCycleDays;
      this.recalculateHarvestDate();
    }
  }

  protected onFarmPicked(farmName: string): void {
    const found = this.existingFarms().find(f => f.name === farmName);
    if (!found) return;
    if (found.village) this.draft.village = found.village;
    if (found.area > 0) {
      this.draft.landArea = found.area;
      this.draft.areaUnit = found.unit;
    }
    if (found.soil) this.draft.soilType = found.soil;
    if (found.irrigation) this.draft.irrigationType = found.irrigation;
  }

  protected recalculateHarvestDate(): void {
    if (!this.draft.sowingDate) return;
    const days = Math.max(15, Number(this.draft.cycleDays) || 90);
    this.draft.expectedHarvestDate = cropDateForDay(this.draft.sowingDate, days);
  }

  protected onPlantPhotoPicked(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || file.size > 5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      this.draft.photoUrl = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  protected savePlant(form: NgForm): void {
    if (form.invalid) return;
    const tpl = findPlantTemplate(this.draft.cropKey || this.draft.name);
    const existing = this.editPlantId()
      ? this.plantService.plants().find(p => p.id === this.editPlantId())
      : undefined;

    const cycleDays = Math.max(15, Number(this.draft.cycleDays) || tpl.defaultCycleDays);
    const expectedHarvestDate = this.draft.expectedHarvestDate
      || cropDateForDay(this.draft.sowingDate, cycleDays);

    const photoUrl = this.draft.photoUrl || tpl.photoUrl;
    const initialPhotos = existing?.photos?.length
      ? existing.photos
      : [{
          id: Date.now(),
          date: this.draft.sowingDate,
          stageLabel: this.txt('વાવણી / શરૂઆત', 'बुवाई / शुरुआत', 'Initial Sowing'),
          note: this.txt('પ્રારંભિક નોંધણી ફોટો', 'प्रारंभिक पंजीकरण फोटो', 'Initial planting photo'),
          imageDataUrl: photoUrl
        }];

    const saved = this.plantService.savePlant({
      cropKey: tpl.key,
      name: this.draft.name.trim(),
      photoUrl,
      category: this.draft.category,
      farmName: this.draft.farmName.trim(),
      landArea: Number(this.draft.landArea) || 1,
      areaUnit: this.draft.areaUnit,
      sowingDate: this.draft.sowingDate,
      plantingMethod: this.draft.plantingMethod,
      soilType: this.draft.soilType,
      irrigationType: this.draft.irrigationType,
      village: this.draft.village,
      district: this.draft.district,
      state: this.draft.state || 'Gujarat',
      farmDetails: this.draft.farmDetails.trim(),
      expectedHarvestDate,
      cycleDays,
      healthStatus: existing?.healthStatus ?? 'healthy',
      photos: initialPhotos,
      completedTaskKeys: existing?.completedTaskKeys ?? {},
      calendarEvents: existing?.calendarEvents ?? [],
      diseaseHistory: existing?.diseaseHistory ?? []
    }, this.editPlantId());

    this.dialogOpen.set(false);
    this.openPlantDashboard(saved);
    this.savedBanner.set(this.txt(
      `✅ "${saved.name}" પાક ઉમેરાઈ ગયો! (ખેતર: ${saved.farmName || '—'}, વાવણી: ${saved.sowingDate})`,
      `✅ "${saved.name}" फसल जुड़ गई! (खेत: ${saved.farmName || '—'}, बुवाई: ${saved.sowingDate})`,
      `✅ "${saved.name}" saved! (Farm: ${saved.farmName || '—'}, Sown: ${saved.sowingDate})`
    ));
  }

  protected openPlantDashboard(plant: PlantRecord): void {
    this.speech.stopSpeaking();
    this.plantService.selectedPlantId.set(plant.id);
    this.selectedStageId.set(null);
    this.activeTab.set('overview');
    this.photoAiMessage.set('');
    this.diseaseLatestNote.set('');
  }

  protected closePlantDashboard(): void {
    this.speech.stopSpeaking();
    this.plantService.selectedPlantId.set(null);
  }

  protected deletePlant(plant: PlantRecord): void {
    const msg = this.txt(
      `શું તમે ખરેખર "${plant.name}" ને દૂર કરવા માગો છો? આ ક્રિયા પૂર્વવત્ કરી શકાતી નથી.`,
      `क्या आप "${plant.name}" को हटाना चाहते हैं? यह क्रिया पूर्ववत् नहीं की जा सकती।`,
      `Remove "${plant.name}"? This cannot be undone.`
    );
    if (!confirm(msg)) return;
    if (this.plantService.selectedPlantId() === plant.id) {
      this.closePlantDashboard();
    }
    this.plantService.deletePlant(plant.id);
  }

  protected updateHealthStatus(plant: PlantRecord, status: PlantHealthStatus): void {
    this.plantService.updatePlant(plant.id, item => ({ ...item, healthStatus: status }));
  }

  protected toggleDailyTask(plant: PlantRecord, taskKey: string): void {
    const today = this.plantService.todayString();
    this.plantService.updatePlant(plant.id, item => {
      const current = item.completedTaskKeys?.[today] ?? [];
      const next = current.includes(taskKey)
        ? current.filter(k => k !== taskKey)
        : [...current, taskKey];
      return {
        ...item,
        completedTaskKeys: { ...(item.completedTaskKeys ?? {}), [today]: next }
      };
    });
  }

  protected loadPlantWeather(plant: PlantRecord): void {
    this.weatherLoading.set(true);
    this.weatherError.set('');
    const query = [plant.village, plant.district, plant.state].filter(Boolean).join(', ');
    if (!query) {
      this.tryGeolocationWeather(plant);
      return;
    }
    this.weatherService.geocodeLocation(query).subscribe({
      next: loc => {
        if (!loc) {
          this.tryGeolocationWeather(plant);
          return;
        }
        this.weatherService.plantWeather(loc.latitude, loc.longitude, loc.name).subscribe({
          next: detail => {
            this.plantService.setPlantWeather(plant.id, detail);
            this.weatherLoading.set(false);
          },
          error: () => {
            this.weatherLoading.set(false);
            this.weatherError.set(this.txt('હવામાન માહિતી હાલ ઉપલબ્ધ નથી.', 'मौसम जानकारी अभी उपलब्ध नहीं है।', 'Weather information is currently unavailable.'));
          }
        });
      },
      error: () => this.tryGeolocationWeather(plant)
    });
  }

  private tryGeolocationWeather(plant: PlantRecord): void {
    if (!navigator.geolocation) {
      this.weatherLoading.set(false);
      this.weatherError.set(this.txt('સ્થાન માટે હવામાન ઉપલબ્ધ નથી.', 'स्थान के लिए मौसम उपलब्ध नहीं है।', 'Weather information is unavailable for this location.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        const label = plant.village || plant.district || 'Farm GPS';
        this.weatherService.plantWeather(pos.coords.latitude, pos.coords.longitude, label).subscribe({
          next: detail => {
            this.plantService.setPlantWeather(plant.id, detail);
            this.weatherLoading.set(false);
          },
          error: () => {
            this.weatherLoading.set(false);
            this.weatherError.set(this.txt('હવામાન લોડ થઈ શક્યું નથી.', 'मौसम लोड नहीं हो सका।', 'Could not load weather forecast.'));
          }
        });
      },
      () => {
        this.weatherLoading.set(false);
        this.weatherError.set(this.txt('ખેતરનું સ્થાન અથવા GPS ઉપલબ્ધ નથી.', 'खेत का स्थान या GPS उपलब्ध नहीं है।', 'Farm location weather unavailable. Allow GPS or enter district name.'));
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }

  protected bestFarmingTimings(weather: PlantWeatherDetail | null): { activity: string; timing: string; status: 'ok' | 'warn' }[] {
    const rain = weather?.rainProbability ?? 0;
    const wind = weather?.windSpeed ?? 0;
    const temp = weather?.temperature ?? 0;
    const spraySafe = weather ? (rain < 40 && wind < 15 && temp < 36) : false;

    return [
      {
        activity: this.txt('ખેતર નિરીક્ષણ', 'खेत निरीक्षण', 'Field inspection'),
        timing: this.txt('વહેલી સવાર (6–9 AM)', 'सुबह जल्दी (6–9 AM)', 'Early morning (6–9 AM)'),
        status: 'ok'
      },
      {
        activity: this.txt('સિંચાઈ (પિયત)', 'सिंचाई', 'Irrigation'),
        timing: !weather
          ? this.txt('જમીનનો ભેજ તપાસીને સવાર/સાંજ', 'मिट्टी नमी जाँचकर सुबह/शाम', 'Based on soil moisture (cool hours)')
          : rain >= 50
            ? this.txt(`વરસાદની ${rain}% શક્યતા — હાલ સિંચાઈ ટાળો`, `बारिश की ${rain}% संभावना — सिंचाई टालें`, `${rain}% rain forecast — hold irrigation`)
            : this.txt('સવાર અથવા સાંજે ઠંડકમાં હળવું પિયત', 'सुबह या शाम की ठंडक में सिंचाई', 'Morning or evening based on soil moisture'),
        status: weather && rain >= 50 ? 'warn' : 'ok'
      },
      {
        activity: this.txt('દવા છંટકાવ', 'दवा छिड़काव', 'Spraying'),
        timing: !weather
          ? this.txt('હવામાન ડેટા વગર છંટકાવ વિન્ડો નક્કી ન કરો; પવન અને વરસાદ તપાસો', 'मौसम बिना छिड़काव समय तय न करें; हवा व बारिश जाँचें', 'Check live weather first; spray only in calm dry hours')
          : spraySafe
            ? this.txt(`સલામત સ્થિતિ (પવન ${wind} km/h, વરસાદ ${rain}%) — સવાર/સાંજ`, `अनुकूल स्थिति (हवा ${wind} km/h, बारिश ${rain}%)`, `Suitable low-wind window (${wind} km/h, ${rain}% rain)`)
            : this.txt(`હાલ છંટકાવ ટાળો (પવન ${wind} km/h, વરસાદ ${rain}%, તાપ ${temp}°C)`, `अभी छिड़काव टालें (हवा ${wind} km/h, बारिश ${rain}%)`, `Avoid spraying now (wind ${wind} km/h, rain ${rain}%, ${temp}°C)`),
        status: spraySafe ? 'ok' : 'warn'
      },
      {
        activity: this.txt('ખાતર આપવું', 'खाद डालना', 'Fertilizer application'),
        timing: this.txt('પાકના તબક્કા અને માટીમાં ભેજ મુજબ', 'फसल चरण व मिट्टी नमी के अनुसार', 'According to crop stage & soil moisture'),
        status: 'ok'
      }
    ];
  }

  protected onProgressPhotoPicked(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || file.size > 5 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => this.photoPreviewDraft.set(String(reader.result));
    reader.readAsDataURL(file);
  }

  protected addProgressPhoto(plant: PlantRecord): void {
    const imageDataUrl = this.photoPreviewDraft();
    if (!imageDataUrl) return;
    const currentStage = this.selectedPlantStages().find(s => s.status === 'current');
    const entryId = Date.now();
    const newEntry = {
      id: entryId,
      date: this.plantService.todayString(),
      stageLabel: this.photoStageDraft().trim() || (currentStage ? this.loc(currentStage.title) : this.txt('વૃદ્ધિ ફોટો', 'बढ़वार फोटो', 'Growth photo')),
      note: this.photoNoteDraft().trim() || this.txt('રોજિંદી પ્રગતિ ફોટો', 'दैनिक प्रगति फोटो', 'Daily plant check photo'),
      imageDataUrl,
      aiNote: this.photoAiMessage() || undefined
    };

    this.plantService.updatePlant(plant.id, item => ({
      ...item,
      photoUrl: imageDataUrl,
      photos: [...(item.photos ?? []), newEntry]
    }));

    this.photoPreviewDraft.set(null);
    this.photoNoteDraft.set('');
    this.photoStageDraft.set('');
    this.compareCurrPhotoId.set(entryId);
  }

  protected runPhotoProgressAiCheck(plant: PlantRecord, fileInput: HTMLInputElement): void {
    const file = fileInput.files?.[0];
    const currentStage = this.selectedPlantStages().find(s => s.status === 'current');
    const age = computePlantAgeDays(plant.sowingDate);
    const question = this.txt(
      `મારા ${plant.name} છોડનો દિવસ ${age} નો ફોટો (${currentStage?.title.gu ?? ''}). દેખાતા ફેરફારો, સંભવિત સમસ્યા અને સલાહ આપો. જો ફોટો સ્પષ્ટ ન હોય તો સ્પષ્ટ જણાવો.`,
      `मेरे ${plant.name} पौधे के दिन ${age} की फोटो (${currentStage?.title.hi ?? ''})। दिखने वाले बदलाव, संभावित समस्या और सुझाव दें। फोटो स्पष्ट न हो तो बताएँ।`,
      `Progress photo of my ${plant.name} plant on Day ${age} (${currentStage?.title.en ?? ''}). Note visible changes or possible issues without guessing if evidence is insufficient.`
    );
    if (!this.auth.isAuthenticated()) {
      this.photoAiMessage.set(this.txt('વિગતવાર AI તપાસ માટે લોગિન જરૂરી છે; ફોટા પરથી ચોક્કસ માપ કે નિદાન શક્ય નથી.', 'विस्तृत AI जाँच हेतु लॉगिन आवश्यक है; फोटो से सटीक माप या निदान संभव नहीं है।', 'Sign in for server AI check. Photographs alone cannot guarantee growth measurements or diagnosis.'));
      return;
    }
    this.photoAiLoading.set(true);
    this.assistant.create(`${plant.name} progress`.slice(0, 80), this.language.language()).subscribe({
      next: conv => {
        this.assistant.send(conv.conversationId, question, this.language.language(), file).subscribe({
          next: res => {
            this.photoAiLoading.set(false);
            this.photoAiMessage.set(res.content);
          },
          error: () => {
            this.photoAiLoading.set(false);
            this.photoAiMessage.set(this.txt('ફોટાની તપાસ પૂર્ણ થઈ શકી નથી; સૂર્યપ્રકાશમાં નવો ફોટો અપલોડ કરો.', 'फोटो जाँच पूर्ण नहीं हो सकी; दिन की रोशनी में साफ़ फोटो अपलोड करें।', 'Could not complete photo check. Please upload a clear daylight photo.'));
          }
        });
      },
      error: () => {
        this.photoAiLoading.set(false);
      }
    });
  }

  protected photoById(plant: PlantRecord, id: number | null) {
    return plant.photos?.find(p => p.id === id) ?? plant.photos?.[plant.photos.length - 1] ?? null;
  }

  protected saveCalendarEvent(plant: PlantRecord): void {
    const title = this.calendarEventDraft.title.trim();
    const date = this.calendarEventDraft.date;
    if (!title || !date) return;

    const editId = this.editingCalendarId();
    this.plantService.updatePlant(plant.id, item => {
      const list = item.calendarEvents ?? [];
      const updated = editId
        ? list.map(ev => ev.id === editId ? { ...ev, title, date } : ev)
        : [{ id: Date.now(), date, title, category: 'custom' as const, completed: false }, ...list];
      return { ...item, calendarEvents: updated };
    });

    this.calendarEventDraft = { id: 0, date: this.plantService.todayString(), title: '' };
    this.editingCalendarId.set(null);
  }

  protected editCalendarEvent(ev: PlantCalendarEvent): void {
    if (ev.isAuto) return;
    this.editingCalendarId.set(ev.id);
    this.calendarEventDraft = { id: ev.id, date: ev.date, title: ev.title };
  }

  protected toggleCalendarEvent(plant: PlantRecord, ev: PlantCalendarEvent): void {
    if (ev.isAuto) return;
    this.plantService.updatePlant(plant.id, item => ({
      ...item,
      calendarEvents: (item.calendarEvents ?? []).map(c => c.id === ev.id ? { ...c, completed: !c.completed } : c)
    }));
  }

  protected onDiseasePhotoPicked(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || file.size > 10 * 1024 * 1024) return;
    this.diseasePhotoFile.set(file);
    const reader = new FileReader();
    reader.onload = () => this.diseasePhotoPreview.set(String(reader.result));
    reader.readAsDataURL(file);
  }

  protected runPlantDiseaseCheck(plant: PlantRecord): void {
    const symptoms = this.diseaseSymptoms().trim();
    if (symptoms.length < 5 || this.diseaseLoading()) return;
    const age = computePlantAgeDays(plant.sowingDate);
    const question = `${this.txt('પાક રોગ તપાસ', 'फसल रोग जाँच', 'Plant disease check')}: ${plant.name}, ${this.txt('દિવસ', 'दिन', 'Day')} ${age}. ${symptoms}`;

    const recordEntry = (aiSummary: string) => {
      this.diseaseLatestNote.set(aiSummary);
      this.plantService.updatePlant(plant.id, item => ({
        ...item,
        diseaseHistory: [{
          id: Date.now(),
          date: this.plantService.todayString(),
          symptoms,
          aiSummary,
          imageDataUrl: this.diseasePhotoPreview() ?? undefined
        }, ...(item.diseaseHistory ?? [])]
      }));
      this.diseaseSymptoms.set('');
    };

    if (!this.auth.isAuthenticated()) {
      recordEntry(this.txt('અપૂરતી માહિતી પરથી નિદાન શક્ય નથી. સ્થાનિક કૃષિ અધિકારી પાસે ચકાસણી કરાવો.', 'अधूरी जानकारी से निदान संभव नहीं है। स्थानीय कृषि अधिकारी से पुष्टि करें।', 'Cannot confirm diagnosis without expert review. Please verify with a local agricultural officer.'));
      return;
    }

    this.diseaseLoading.set(true);
    this.assistant.create(`${plant.name} health`.slice(0, 80), this.language.language()).subscribe({
      next: conv => {
        this.assistant.send(conv.conversationId, question, this.language.language(), this.diseasePhotoFile() ?? undefined).subscribe({
          next: res => {
            this.diseaseLoading.set(false);
            recordEntry(res.content);
          },
          error: () => {
            this.diseaseLoading.set(false);
            recordEntry(this.txt('સર્વર જવાબ મળ્યો નથી. સ્થાનિક કૃષિ અધિકારીનો સંપર્ક કરો.', 'सर्वर से उत्तर नहीं मिला। स्थानीय कृषि अधिकारी से संपर्क करें।', 'Could not reach AI advisor. Consult a local agricultural officer.'));
          }
        });
      },
      error: () => {
        this.diseaseLoading.set(false);
      }
    });
  }

  protected loadPlantMarketPrices(plant: PlantRecord): void {
    const tpl = findPlantTemplate(plant.cropKey || plant.name);
    this.marketLoading.set(true);
    this.marketError.set('');
    this.marketService.search(
      tpl.marketCommodity,
      plant.state || 'Gujarat',
      plant.district || '',
      ''
    ).subscribe({
      next: list => {
        this.marketRawPrices.set(list);
        this.marketLoading.set(false);
      },
      error: () => {
        this.marketRawPrices.set([]);
        this.marketLoading.set(false);
        this.marketError.set(this.txt('હાલ લાઇવ બજાર ભાવ ઉપલબ્ધ નથી.', 'अभी लाइव मंडी भाव उपलब्ध नहीं हैं।', 'Verified mandi prices could not be loaded right now.'));
      }
    });
  }

  protected netMarketPrice(price: MarketPrice): number | null {
    const modal = price.modalPrice ?? price.reportedPrice;
    if (modal === null) return null;
    return Math.max(0, Math.round(modal - Math.max(0, Number(this.marketTransportCost()) || 0)));
  }

  protected speak(text: string): void {
    this.speech.speak(text);
  }

  protected openStageDetail(stageId: string): void {
    this.selectedStageId.set(stageId);
    this.activeTab.set('journey');
  }

  protected playStageVoice(detail: StageInstructionDetail): void {
    this.speech.speakQueue(detail.voiceScript, `stage:${detail.stageId}`);
  }

  protected playStepVoice(sentence: string, index: number, trackId: string): void {
    this.speech.playSingleStep(sentence, index, trackId);
  }

  protected playAllTodayVoice(plant: PlantRecord): void {
    const tasks = this.selectedPlantTasks();
    const intro = this.txt(
      `નમસ્તે ખેડૂત મિત્ર, આજે ${plant.name} ના ${this.selectedPlantAge()}માં દિવસના કામોની યાદી.`,
      `नमस्ते किसान मित्र, आज ${plant.name} के दिन ${this.selectedPlantAge()} के कार्यों की सूची।`,
      `Hello farmer friend, here are today's tasks for ${plant.name}, Day ${this.selectedPlantAge()}.`
    );
    const lines = [intro, ...tasks.map((t, i) => `${i + 1}. ${t.title}. ${t.explanation}`)];
    this.speech.speakQueue(lines, `today:${plant.id}`);
  }

  protected adjustHarvestDate(plant: PlantRecord, newDate: string): void {
    if (!newDate || !plant.sowingDate) return;
    const days = computePlantAgeDays(plant.sowingDate, new Date(`${newDate}T12:00:00`));
    if (days >= 15 && days <= 400) {
      this.plantService.updatePlant(plant.id, item => ({
        ...item,
        expectedHarvestDate: newDate,
        cycleDays: days
      }));
    } else {
      this.plantService.updatePlant(plant.id, item => ({
        ...item,
        expectedHarvestDate: newDate
      }));
    }
  }

  protected openNotificationPlant(plantId: number, notifId: string): void {
    this.plantService.markNotificationRead(notifId);
    const plant = this.plantService.plants().find(p => p.id === plantId);
    if (plant) this.openPlantDashboard(plant);
  }

  protected togglePref(key: keyof PlantNotificationPrefs, value: boolean): void {
    this.plantService.updatePrefs({ ...this.plantService.notificationPrefs(), [key]: value });
  }

  protected downloadJourneyPdf(plant: PlantRecord): void {
    if (typeof window === 'undefined') return;
    const origin = window.location.origin;
    const photoSrc = plant.photoUrl.startsWith('data:') || plant.photoUrl.startsWith('http') ? plant.photoUrl : `${origin}${plant.photoUrl}`;
    const stagesHtml = this.selectedPlantStages().map(s =>
      `<li><strong>${s.order}. ${this.loc(s.title)}</strong> (${this.txt('દિવસ', 'दिन', 'Day')} ${s.startDay}–${s.endDay}): ${this.loc(s.description)}</li>`
    ).join('');
    const win = window.open('', '_blank');
    if (!win) { window.print(); return; }
    win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${plant.name} - Krushi Mitra</title>
      <style>body{font-family:Arial,sans-serif;padding:20px;max-width:820px;margin:auto;color:#14281b;line-height:1.5}
      h1{color:#14532d;margin:0} .hero{display:flex;gap:14px;align-items:center;background:#f4faf5;padding:14px;border-radius:12px}
      .hero img{width:120px;height:100px;object-fit:cover;border-radius:10px} ul{padding-left:18px;display:grid;gap:6px}</style></head><body>
      <div class="hero"><img src="${photoSrc}" alt="${plant.name}"><div><h1>${plant.name}</h1>
      <p>${plant.farmName || '—'} · ${plant.village || plant.district || plant.state}</p>
      <p><strong>${this.txt('વાવણી:', 'बुवाई:', 'Sown:')}</strong> ${plant.sowingDate} | <strong>${this.txt('લણણી:', 'कटाई:', 'Harvest:')}</strong> ${plant.expectedHarvestDate}</p></div></div>
      <h2>${this.txt('10 તબક્કાની પાક યાત્રા', '10 चरणों की फसल यात्रा', '10-Stage Crop Journey')}</h2>
      <ul>${stagesHtml}</ul>
      <p style="font-size:12px;color:#546958">Krushi Mitra · Kisan Helpline: 1800-180-1551</p>
      <script>window.onload=function(){setTimeout(function(){window.print();},400);};</script></body></html>`);
    win.document.close();
  }

  private emptyPlantDraft() {
    const farmer = this.auth.farmer();
    const today = this.plantService.todayString();
    const tpl = PLANT_TEMPLATES[0];
    return {
      cropKey: tpl.key,
      name: this.loc(tpl.name),
      photoUrl: tpl.photoUrl,
      category: tpl.category,
      farmName: this.existingFarms()[0]?.name ?? '',
      landArea: this.existingFarms()[0]?.area || 1,
      areaUnit: (this.existingFarms()[0]?.unit ?? 'એકર') as 'એકર' | 'હેક્ટર',
      sowingDate: today,
      plantingMethod: 'Line Sowing',
      soilType: this.existingFarms()[0]?.soil ?? '',
      irrigationType: this.existingFarms()[0]?.irrigation ?? '',
      village: this.existingFarms()[0]?.village || farmer?.village || '',
      district: farmer?.district || '',
      state: farmer?.state || 'Gujarat',
      farmDetails: '',
      expectedHarvestDate: cropDateForDay(today, tpl.defaultCycleDays),
      cycleDays: tpl.defaultCycleDays
    };
  }
}
