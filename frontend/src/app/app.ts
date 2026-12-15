import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import {
  LucideActivity,
  LucideArrowLeft,
  LucideArrowRight,
  LucideArrowUpRight,
  LucideBell,
  LucideCalendarDays,
  LucideCheck,
  LucideCloudOff,
  LucideCloudSun,
  LucideDroplets,
  LucideHouse,
  LucideLeaf,
  LucideLogOut,
  LucideMap,
  LucideMic,
  LucideImage,
  LucidePause,
  LucidePlay,
  LucideSquare,
  LucideVolume2,
  LucideMapPin,
  LucideMenu,
  LucideMessageCircleMore,
  LucideNotebookPen,
  LucidePencil,
  LucidePlus,
  LucideSearch,
  LucideSend,
  LucideShieldCheck,
  LucideSprout,
  LucideTrash,
  LucideUsers,
  LucideWheat,
  LucideX
} from '@lucide/angular';
import { AuthService } from './core/auth/auth.service';
import { LanguageCode, LanguageService } from './core/i18n/language.service';
import { AuthScreenComponent } from './features/auth/auth-screen.component';
import { FarmerLocation, FarmerLocationFieldsComponent } from './features/auth/farmer-location-fields.component';
import { AiConversation, AssistantService } from './core/assistant/assistant.service';
import { SpeechService } from './core/assistant/speech.service';
import { AppConfigService } from './core/config/app-config.service';
import { CurrentWeather, DailyForecastDay, WeatherService } from './core/weather/weather.service';
import { FarmerDataStorageService } from './core/storage/farmer-data-storage.service';
import {
  CROP_GUIDES,
  type CropGuideItem,
  type GovtSchemeItem,
  type LocalizedText,
  type SupportFaqItem
} from './core/data/agriculture-catalog';
import {
  cropAllDaysUpToCurrent,
  cropDailyNeed,
  cropDateForDay,
  cropDayForDate,
  cropDaysRemaining,
  cropStageForDay,
  cropUnlockedMilestoneDays,
  normalizeCropCycleDays,
  type CropDailyNeed,
  type CropStage
} from './core/crops/crop-lifecycle';
import { MarketPrice, MarketPriceService } from './core/market/market-price.service';
import type { CropScanReport } from './core/crops/plant-photo-scanner';
import { PlantJourneyService } from './core/plants/plant-journey.service';
import type { CropDirectoryItem } from './core/data/crop-catalog-100.data';
import { CropDirectoryComponent } from './features/crops/crop-directory.component';
import { CropGrowthIllustrationComponent } from './features/crops/crop-growth-illustration.component';
import { CropScanReportComponent } from './features/crops/crop-scan-report.component';
import { MyPlantsComponent } from './features/plants/my-plants.component';
import { FarmToolsComponent } from './features/tools/farm-tools.component';
import { TractorBookingComponent } from './features/tractor/tractor-booking.component';
import { TractorBookingService } from './core/tractor/tractor-booking.service';

type Page = 'dashboard' | 'farms' | 'crops' | 'plants' | 'activities' | 'assistant' | 'farmers'
  | 'weather' | 'market' | 'crop-health' | 'reports' | 'profile' | 'crop-report'
  | 'guidance' | 'expenses' | 'schemes' | 'support' | 'crop-guide' | 'crop-directory' | 'farm-tools'
  | 'tractor-booking';
type AreaUnit = 'એકર' | 'હેક્ટર';
type ExpenseCategory = 'seed' | 'fertilizer' | 'pesticide' | 'labour' | 'irrigation' | 'equipment' | 'transport' | 'other';

interface FarmRecord {
  id: number;
  name: string;
  village: string;
  area: number;
  unit: AreaUnit;
  soil: string;
  irrigation: string;
  waterAvailability?: string;
}

interface CropRecord {
  id: number;
  farmName: string;
  name: string;
  variety: string;
  sowingDate: string;
  cycleDays?: number;
  area?: number;
  areaUnit?: AreaUnit;
  status: string;
}

interface ExpenseRecord {
  id: number;
  cropName: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  note: string;
}

interface SaleRecord {
  id: number;
  cropName: string;
  quantityQuintals: number;
  income: number;
  isEstimated: boolean;
  date: string;
}

interface ActivityRecord {
  id: number;
  cropName: string;
  type: string;
  date: string;
  description: string;
}

interface FarmerRecord {
  farmerId: number;
  fullName: string;
  mobileNumber: string;
  email: string | null;
  village: string;
  taluka: string;
  district: string;
  state: string;
}

interface FarmerDraft {
  fullName: string;
  mobileNumber: string;
  email: string;
  password: string;
  village: string;
  taluka: string;
  district: string;
  state: string;
}

interface ChatMessage {
  role: 'farmer' | 'assistant';
  text: string;
}

@Component({
  selector: 'app-root',
  imports: [
    FormsModule,
    AuthScreenComponent,
    FarmerLocationFieldsComponent,
    CropDirectoryComponent,
    FarmToolsComponent,
    TractorBookingComponent,
    CropGrowthIllustrationComponent,
    CropScanReportComponent,
    MyPlantsComponent,
    LucideActivity,
    LucideArrowLeft,
    LucideArrowRight,
    LucideArrowUpRight,
    LucideBell,
    LucideCalendarDays,
    LucideCheck,
    LucideCloudOff,
    LucideCloudSun,
    LucideDroplets,
    LucideHouse,
    LucideLeaf,
    LucideLogOut,
    LucideMap,
    LucideMic,
    LucideImage,
    LucidePause,
    LucidePlay,
    LucideSquare,
    LucideVolume2,
    LucideMapPin,
    LucideMenu,
    LucideMessageCircleMore,
    LucideNotebookPen,
    LucidePencil,
    LucidePlus,
    LucideSearch,
    LucideSend,
    LucideShieldCheck,
    LucideSprout,
    LucideTrash,
    LucideUsers,
    LucideWheat,
    LucideX
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private readonly http = inject(HttpClient);
  protected readonly auth = inject(AuthService);
  protected readonly language = inject(LanguageService);
  private readonly apiUrl = inject(AppConfigService).farmersUrl;
  private readonly assistant = inject(AssistantService);
  private readonly speech = inject(SpeechService);
  private readonly weatherService = inject(WeatherService);
  private readonly farmerStorage = inject(FarmerDataStorageService);
  private readonly marketPriceService = inject(MarketPriceService);
  protected readonly plantJourney = inject(PlantJourneyService);
  protected readonly tractorBooking = inject(TractorBookingService);

  protected readonly isReady = signal(false);
  protected readonly showWelcomeScreen = signal(false);
  protected readonly welcomeLanguage = signal<LanguageCode>(this.language.language());
  protected readonly languageChoiceSaving = signal(false);
  protected readonly activePage = signal<Page>('dashboard');
  protected readonly pageTitle = computed(() => {
    if (this.activePage() === 'tractor-booking') {
      return this.txt('ટ્રેક્ટર બુકિંગ', 'ट्रैक्टर बुकिंग', 'Book Tractor');
    }
    return this.language.translate(`page.${this.activePage()}`);
  });
  protected readonly today = computed(() => new Intl.DateTimeFormat(this.language.locale(), {
    weekday: 'long', month: 'long', day: 'numeric'
  }).format(new Date()));
  protected readonly activeCropCount = computed(() =>
    this.crops().filter(crop => crop.status !== 'લણણી પૂર્ણ').length
  );
  protected readonly todayActivityCount = computed(() => {
    return this.activities().filter(activity => activity.date === this.localDateString()).length;
  });
  protected readonly dashboardCrop = computed(() => {
    const crops = this.homeFilteredCrops();
    return crops.length === 0 ? null : crops[this.cropCarouselIndex() % crops.length];
  });
  protected readonly selectedCrop = computed(() =>
    this.crops().find(crop => crop.id === this.selectedCropId()) ?? null
  );

  protected readonly farms = signal<FarmRecord[]>([]);
  protected readonly crops = signal<CropRecord[]>([]);
  protected readonly activities = signal<ActivityRecord[]>([]);
  protected readonly messages = signal<ChatMessage[]>([]);
  protected readonly farmers = signal<FarmerRecord[]>([]);
  protected readonly farmerLoading = signal(false);
  protected readonly farmerSaving = signal(false);
  protected readonly farmerError = signal('');
  protected readonly farmerMessage = signal('');
  protected readonly farmerDialogOpen = signal(false);
  protected farmerAiNoticeAccepted = false;
  protected readonly farmerEditId = signal<number | null>(null);
  protected readonly localDialog = signal<'farm' | 'crop' | 'activity' | null>(null);
  protected readonly localEditId = signal<number | null>(null);
  protected readonly chatDraft = signal('');
  protected readonly conversations = signal<AiConversation[]>([]);
  protected readonly selectedConversationId = signal<number | null>(null);
  protected readonly selectedImage = signal<File | null>(null);
  protected readonly imagePreview = signal<string | null>(null);
  protected readonly recording = signal(false);
  protected readonly voiceStatus = signal('');
  protected readonly assistantLoading = signal(false);
  protected readonly speaking = signal(false);
  protected readonly searchText = signal('');
  protected readonly cropSearchText = signal('');
  protected readonly cropStatusFilter = signal('');
  protected readonly activitySearchText = signal('');
  protected readonly activityDateFilter = signal<'all' | '30' | '90'>('all');
  protected readonly reportPeriod = signal<'30' | '90'>('30');
  protected readonly mobileNavOpen = signal(false);
  protected readonly weather = signal<CurrentWeather | null>(null);
  protected readonly weatherLoading = signal(false);
  protected readonly weatherError = signal('');
  protected readonly healthCrop = signal('');
  protected readonly healthSymptoms = signal('');
  protected readonly cropCarouselIndex = signal(0);
  protected readonly selectedCropId = signal<number | null>(null);
  protected readonly cropReportReturnPage = signal<Page>('dashboard');
  protected readonly selectedTimelineDay = signal(0);
  protected readonly marketCommodity = signal('Potato');
  protected readonly marketState = signal('');
  protected readonly marketDistrict = signal('');
  protected readonly marketName = signal('');
  protected readonly marketPrices = signal<MarketPrice[]>([]);
  protected readonly marketLoading = signal(false);
  protected readonly marketError = signal('');
  protected readonly marketCompareKeys = signal<string[]>([]);
  protected readonly marketCropChoices = [
    { value: 'Cotton', gu: 'કપાસ', hi: 'कपास', en: 'Cotton', icon: '🌿', image: '/assets/images/crop-cotton.jpg', refKg: 76 },
    { value: 'Groundnut', gu: 'મગફળી', hi: 'मूँगफली', en: 'Groundnut', icon: '🥜', image: '/assets/images/crop-groundnut.jpg', refKg: 65 },
    { value: 'Wheat', gu: 'ઘઉં', hi: 'गेहूँ', en: 'Wheat', icon: '🌾', image: '/assets/images/crop-wheat.jpg', refKg: 26 },
    { value: 'Paddy(Dhan)(Common)', gu: 'ડાંગર', hi: 'धान', en: 'Paddy (Rice)', icon: '🌾', image: '/assets/images/crop-rice.jpg', refKg: 28 },
    { value: 'Potato', gu: 'બટાકા', hi: 'आलू', en: 'Potato', icon: '🥔', image: '/assets/images/crop-potato.jpg', refKg: 18 },
    { value: 'Onion', gu: 'ડુંગળી', hi: 'प्याज', en: 'Onion', icon: '🧅', image: '/assets/images/crop-onion.jpg', refKg: 22 },
    { value: 'Tomato', gu: 'ટામેટા', hi: 'टमाटर', en: 'Tomato', icon: '🍅', image: '/assets/images/crop-tomato.jpg', refKg: 25 },
    { value: 'Cummin Seed(Jeera)', gu: 'જીરું', hi: 'जीरा', en: 'Cumin (Jeera)', icon: '🌱', image: '/assets/images/crop-cumin.jpg', refKg: 260 },
    { value: 'Castor Seed', gu: 'એરંડા', hi: 'अरंडी', en: 'Castor Seed', icon: '🌿', image: '/assets/images/crop-castor.jpg', refKg: 63 },
    { value: 'Maize', gu: 'મકાઈ', hi: 'मक्का', en: 'Maize', icon: '🌽', image: '/assets/images/crop-maize.jpg', refKg: 23 },
    { value: 'Green Chilli', gu: 'લીલા મરચા', hi: 'हरी मिर्च', en: 'Green Chilli', icon: '🌶️', image: '/assets/images/crop-chilli.jpg', refKg: 45 },
    { value: 'Brinjal', gu: 'રીંગણ', hi: 'बैंगन', en: 'Brinjal', icon: '🍆', image: '/assets/images/crop-brinjal.jpg', refKg: 24 },
    { value: 'Soyabean', gu: 'સોયાબીન', hi: 'सोयाबीन', en: 'Soyabean', icon: '🫘', image: '/assets/images/crop-soybean.jpg', refKg: 46 },
    { value: 'Mustard', gu: 'રાયડો', hi: 'सरसों', en: 'Mustard', icon: '🌼', image: '/assets/images/crop-mustard.jpg', refKg: 58 },
    { value: 'Garlic', gu: 'લસણ', hi: 'लहसुन', en: 'Garlic', icon: '🧄', image: '/assets/images/crop-garlic.jpg', refKg: 110 },
    { value: 'Banana', gu: 'કેળા', hi: 'केला', en: 'Banana', icon: '🍌', image: '/assets/images/crop-banana.jpg', refKg: 20 },
    { value: 'Mango', gu: 'કેરી', hi: 'आम', en: 'Mango', icon: '🥭', image: '/assets/images/crop-mango.jpg', refKg: 75 },
    { value: 'Gram Raw(Chholia)', gu: 'ચણા', hi: 'चना', en: 'Chickpea', icon: '🫘', image: '/assets/images/crop-chickpea.jpg', refKg: 62 },
    { value: 'Arhar (Tur/Red Gram)(Whole)', gu: 'તુવેર', hi: 'अरहर', en: 'Pigeon Pea (Tur)', icon: '🫘', image: '/assets/images/crop-pigeon-pea.jpg', refKg: 88 },
    { value: 'Sesamum(Sesame,Gingelly,Til)', gu: 'તલ', hi: 'तिल', en: 'Sesame (Til)', icon: '🌱', image: '/assets/images/crop-sesame.jpg', refKg: 130 }
  ] as const;
  protected readonly marketBoardPrices = signal<MarketPrice[]>([]);
  protected readonly marketBoardLoading = signal(false);
  protected readonly marketDetailOpen = signal(false);
  protected readonly marketWeightUnit = signal<'qtl' | 'mann20' | 'kg1' | 'g500' | 'g100'>('kg1');
  protected readonly marketBoardSearch = signal('');
  protected readonly marketFiltersOpen = signal(false);
  protected readonly primaryNavItems = computed(() => [
    { page: 'dashboard' as Page, label: this.t('nav.dashboard'), icon: 'home', count: null as string | number | null },
    { page: 'plants' as Page, label: this.t('nav.plants'), icon: 'leaf', count: this.plantJourney.plants().length },
    { page: 'crop-directory' as Page, label: this.txt('પાકની સંપૂર્ણ માહિતી', 'फसल की पूरी जानकारी', 'Crop Details'), icon: 'sprout', count: null },
    { page: 'crop-health' as Page, label: this.t('nav.cropHealth'), icon: 'health', count: null },
    { page: 'market' as Page, label: this.t('nav.market'), icon: 'market', count: null },
    { page: 'weather' as Page, label: this.t('nav.weather'), icon: 'weather', count: null },
    { page: 'assistant' as Page, label: this.t('nav.assistant'), icon: 'chat', count: this.t('nav.assistantBadge') },
    { page: 'tractor-booking' as Page, label: this.txt('ટ્રેક્ટર બુકિંગ', 'ट्रैक्टर बुकिंग', 'Book Tractor'), icon: 'tractor', count: this.tractorBooking.onlineTractors().length },
    { page: 'schemes' as Page, label: this.t('nav.schemes'), icon: 'schemes', count: null }
  ]);
  protected readonly managementNavItems = computed(() => [
    { page: 'profile' as Page, label: this.t('nav.profile'), icon: 'users' }
  ]);
  protected readonly schemeDocChecklist = signal<{ id: string; gu: string; hi: string; en: string; done: boolean }[]>([
    { id: '7_12', gu: '૭/૧૨ અને ૮-અ ઉતારો', hi: '7/12 और 8-A खतौनी', en: '7/12 & 8-A Land Record', done: false },
    { id: 'aadhaar', gu: 'આધાર કાર્ડ (મોબાઈલ લિંક)', hi: 'आधार कार्ड (मोबाइल लिंक)', en: 'Aadhaar Card (Mobile Linked)', done: false },
    { id: 'bank', gu: 'બેંક પાસબુક (IFSC સાથે)', hi: 'बैंक पासबुक (IFSC सहित)', en: 'Bank Passbook (with IFSC)', done: false },
    { id: 'photo', gu: 'પાસપોર્ટ સાઈઝ ફોટો (2)', hi: 'पासपोर्ट साइज फोटो (2)', en: 'Passport Photos (2)', done: false }
  ]);
  protected readonly marketStockBoard = computed(() => {
    const live = this.marketBoardPrices();
    const q = this.marketBoardSearch().trim().toLowerCase();
    const filtered = this.marketCropChoices
      .filter(c => !q || `${c.gu} ${c.hi} ${c.en} ${c.value}`.toLowerCase().includes(q));
    const list = q ? filtered : filtered.slice(0, 10);
    return list.map(crop => {
        const searchKey = crop.value.split('(')[0].trim().toLowerCase();
        const matches = live.filter(item => {
          const comm = (item.commodity || '').toLowerCase();
          return comm === crop.value.toLowerCase() || comm.includes(searchKey) || searchKey.includes(comm);
        });
        const best = matches[0] ?? null;
        const modal = best ? (best.modalPrice ?? best.reportedPrice) : null;
        const perKg = modal !== null ? Number((modal / 100).toFixed(1)) : null;
        const displayKg = perKg !== null ? perKg : crop.refKg;
        const displayQtl = modal !== null ? Math.round(modal) : crop.refKg * 100;
        const min = best?.minPrice ?? null;
        const max = best?.maxPrice ?? null;
        const mid = min !== null && max !== null ? (min + max) / 2 : null;
        const pctDiff = mid && modal ? Number((((modal - mid) / mid) * 100).toFixed(1)) : 0;
        return {
          crop,
          best,
          modal,
          perKg,
          displayKg,
          displayQtl,
          pctDiff,
          min,
          max,
          market: best?.market ?? '',
          district: best?.district || best?.state || '',
          date: best?.arrivalDate ?? '',
          count: matches.length
        };
      });
  });
  protected readonly profilePakTemplates = signal<{ id: string; key: string; nameGu: string; nameHi: string; nameEn: string; image: string; category: string }[]>(
    CROP_GUIDES.map(g => ({ id: g.id, key: g.id, nameGu: g.name.gu, nameHi: g.name.hi, nameEn: g.name.en, image: g.image, category: 'other' }))
  );
  protected readonly profilePakKey = signal(CROP_GUIDES[0].id);
  protected readonly marketStateChoices = [
    'Gujarat', 'Maharashtra', 'Rajasthan', 'Madhya Pradesh', 'Uttar Pradesh',
    'Punjab', 'Haryana', 'Karnataka', 'Tamil Nadu', 'Andhra Pradesh',
    'Telangana', 'West Bengal', 'Bihar'
  ];
  protected readonly homeMarketCrop = signal('Potato');
  protected readonly homeMarketPrices = signal<MarketPrice[]>([]);
  protected readonly homeMarketLoading = signal(false);
  protected readonly homeMarketError = signal('');
  protected readonly autoSpeak = signal(true);
  protected readonly notificationsOpen = signal(false);
  protected readonly cropGalleryMode = signal<'milestones' | 'all'>('milestones');
  protected readonly cropHealthyNotice = signal('');
  protected readonly cropGuides = CROP_GUIDES;
  protected readonly govtSchemes = signal<GovtSchemeItem[]>([]);
  protected readonly supportFaqs = signal<SupportFaqItem[]>([]);
  protected readonly selectedHomeFarmName = signal('');
  protected readonly selectedGuideCropId = signal('cotton');
  protected readonly selectedDirectoryCropKey = signal<string | null>(null);
  protected readonly weatherForecast = signal<DailyForecastDay[]>([]);
  protected readonly diseaseScanning = signal(false);
  protected readonly diseaseScanResult = signal('');
  protected readonly diseaseScanReport = signal<CropScanReport | null>(null);
  protected readonly healthPlantPart = signal('પાન');
  protected readonly healthPlantParts = [
    { key: 'leaf', gu: 'પાન', hi: 'पत्ती', en: 'Leaf' },
    { key: 'stem', gu: 'થડ', hi: 'तना', en: 'Stem' },
    { key: 'root', gu: 'મૂળ', hi: 'जड़', en: 'Root' },
    { key: 'flower', gu: 'ફૂલ', hi: 'फूल', en: 'Flower' },
    { key: 'fruit', gu: 'ફળ', hi: 'फल', en: 'Fruit' },
    { key: 'whole', gu: 'આખો છોડ', hi: 'पूरा पौधा', en: 'Entire Plant' }
  ] as const;
  protected readonly marketTransportRate = signal(0);
  protected readonly expenses = signal<ExpenseRecord[]>([]);
  protected readonly sales = signal<SaleRecord[]>([]);
  protected readonly supportFeedbackText = signal('');
  protected readonly supportFeedbackSaved = signal(false);
  protected readonly openFaqIndex = signal<number | null>(0);
  protected readonly selectedCropGuide = computed<CropGuideItem>(() =>
    this.cropGuides.find(item => item.id === this.selectedGuideCropId()) ?? this.cropGuides[0]
  );
  protected readonly homeFilteredCrops = computed(() => {
    const farm = this.selectedHomeFarmName();
    return farm ? this.crops().filter(crop => crop.farmName === farm) : this.crops();
  });
  protected readonly selectedHomeFarm = computed(() => {
    const name = this.selectedHomeFarmName();
    return name ? (this.farms().find(f => f.name === name) ?? null) : null;
  });
  protected readonly homeFilteredPlants = computed(() => {
    const farm = this.selectedHomeFarmName();
    const all = this.plantJourney.plants();
    return farm ? all.filter(p => p.farmName === farm) : all;
  });
  protected readonly homeFilteredCareNotifications = computed(() => {
    const farm = this.selectedHomeFarmName();
    const all = this.todayCareNotifications();
    return farm ? all.filter(n => n.crop.farmName === farm) : all;
  });
  protected readonly profileEditing = signal(false);
  protected readonly profileSavedMessage = signal('');
  protected readonly profileExtras = signal<{ soil: string; irrigation: string; waterAvailability: string }>({
    soil: '',
    irrigation: '',
    waterAvailability: ''
  });
  protected profileDraft = {
    fullName: '',
    village: '',
    taluka: '',
    district: '',
    state: 'Gujarat',
    soil: '',
    irrigation: '',
    waterAvailability: ''
  };
  protected readonly profileSoilText = computed(() =>
    this.profileExtras().soil || this.farms().map(f => f.soil).filter(Boolean).join(', ') || '—'
  );
  protected readonly profileIrrigationText = computed(() =>
    this.profileExtras().irrigation || this.farms().map(f => f.irrigation).filter(Boolean).join(', ') || '—'
  );
  protected readonly profileWaterText = computed(() =>
    this.profileExtras().waterAvailability || this.farms().map(f => f.waterAvailability).filter(Boolean).join(', ') || '—'
  );
  protected readonly totalFarmsLandText = computed(() => {
    const acres = this.farms().reduce((sum, farm) => sum + (farm.unit === 'હેક્ટર' ? farm.area * 2.471 : farm.area), 0);
    return acres > 0 ? `${acres.toFixed(1)} ${this.t('unit.acre')}` : '0';
  });
  protected readonly bestMarketPrice = computed(() => {
    const list = this.marketPrices();
    if (list.length === 0) return null;
    return [...list].sort((a, b) => ((b.modalPrice ?? b.reportedPrice ?? 0) - (a.modalPrice ?? a.reportedPrice ?? 0)))[0];
  });
  protected readonly comparedMarkets = computed(() => {
    const keys = new Set(this.marketCompareKeys());
    if (keys.size === 0) return [];
    return this.marketPrices().filter(p => keys.has(this.marketKey(p)));
  });
  protected readonly marketDistrictOptions = computed(() => {
    const set = new Set<string>([
      'Rajkot', 'Banaskantha', 'Junagadh', 'Amreli', 'Bhavnagar', 'Jamnagar',
      'Mehsana', 'Sabarkantha', 'Surat', 'Vadodara', 'Ahmedabad', 'Anand',
      'Kachchh', 'Morbi', 'Patan', 'Navsari'
    ]);
    const farmerDistrict = this.auth.farmer()?.district?.trim();
    if (farmerDistrict) set.add(farmerDistrict);
    for (const p of this.marketPrices()) {
      if (p.district?.trim()) set.add(p.district.trim());
    }
    return Array.from(set);
  });
  protected readonly weatherFarmingAdvice = computed(() => {
    const current = this.weather();
    const todayForecast = this.weatherForecast()[0];
    const advice: { kind: 'warn' | 'ok'; textKey: string }[] = [];
    if (!current) return advice;
    const rainChance = todayForecast?.rainProbability ?? 0;
    if (rainChance >= 50 || current.weatherCode >= 51) {
      advice.push({ kind: 'warn', textKey: 'weather.adviceNoIrrigate' });
      advice.push({ kind: 'warn', textKey: 'weather.adviceNoSpray' });
    } else {
      advice.push({ kind: 'ok', textKey: 'weather.adviceIrrigate' });
      if (current.windSpeed >= 15) {
        advice.push({ kind: 'warn', textKey: 'weather.adviceNoSpray' });
      } else {
        advice.push({ kind: 'ok', textKey: 'weather.adviceSafeSpray' });
      }
    }
    if (current.temperature >= 38) {
      advice.push({ kind: 'warn', textKey: 'weather.adviceHeat' });
    }
    return advice;
  });
  protected readonly totalExpenses = computed(() =>
    this.expenses().reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
  );
  protected readonly totalProduction = computed(() =>
    this.sales().reduce((sum, item) => sum + (Number(item.quantityQuintals) || 0), 0)
  );
  protected readonly totalIncome = computed(() =>
    this.sales().reduce((sum, item) => sum + (Number(item.income) || 0), 0)
  );
  protected readonly netProfit = computed(() => this.totalIncome() - this.totalExpenses());
  protected readonly cropProfitability = computed(() => {
    const cropNames = new Set<string>([
      ...this.crops().map(c => c.name),
      ...this.expenses().map(e => e.cropName),
      ...this.sales().map(s => s.cropName)
    ]);
    return Array.from(cropNames).filter(Boolean).map(cropName => {
      const expense = this.expenses().filter(e => e.cropName === cropName).reduce((sum, item) => sum + item.amount, 0);
      const income = this.sales().filter(item => item.cropName === cropName).reduce((sum, item) => sum + item.income, 0);
      const production = this.sales().filter(item => item.cropName === cropName).reduce((sum, item) => sum + item.quantityQuintals, 0);
      return { cropName, expense, income, production, profit: income - expense };
    });
  });
  protected readonly todayCareNotifications = computed(() =>
    this.crops()
      .filter(crop => crop.status !== 'લણણી પૂર્ણ' && !!crop.sowingDate)
      .map(crop => {
        const totalDays = this.cycleDays(crop);
        const currentDay = this.currentCropDay(crop);
        const daysLeft = cropDaysRemaining(crop.sowingDate, totalDays);
        const need = cropDailyNeed(crop.name, Math.max(1, currentDay), totalDays);
        const doneToday = this.activities().some(
          item => item.cropName === crop.name && item.date === this.localDateString() && item.type === need.activityType
        );
        return { crop, totalDays, currentDay, daysLeft, need, doneToday };
      })
  );
  protected readonly homeMarketCrops = [
    { key: 'Potato', gu: 'બટાકા', hi: 'आलू', en: 'Potato', icon: '🥔' },
    { key: 'Cotton', gu: 'કપાસ', hi: 'कपास', en: 'Cotton', icon: '🌿' },
    { key: 'Groundnut', gu: 'મગફળી', hi: 'मूँगफली', en: 'Groundnut', icon: '🥜' },
    { key: 'Wheat', gu: 'ઘઉં', hi: 'गेहूँ', en: 'Wheat', icon: '🌾' },
    { key: 'Onion', gu: 'ડુંગળી', hi: 'प्याज', en: 'Onion', icon: '🧅' },
    { key: 'Tomato', gu: 'ટામેટા', hi: 'टमाटर', en: 'Tomato', icon: '🍅' }
  ] as const;

  protected farmDraft = this.emptyFarm();
  protected cropDraft = this.emptyCrop();
  protected activityDraft = this.emptyActivity();
  protected expenseDraft = this.emptyExpense();
  protected saleDraft = this.emptySale();
  protected farmerDraft = this.emptyFarmer();
  protected readonly farmerLocationDraft = signal<FarmerLocation>(this.emptyLocation());

  protected readonly filteredFarms = computed(() => {
    const search = this.searchText().trim().toLocaleLowerCase();
    if (!search) return this.farms();
    return this.farms().filter(farm => `${farm.name} ${farm.village}`.toLocaleLowerCase().includes(search));
  });
  protected readonly filteredCrops = computed(() => {
    const search = this.cropSearchText().trim().toLocaleLowerCase();
    const status = this.cropStatusFilter();
    return this.crops().filter(crop =>
      (!status || crop.status === status)
      && (!search || `${crop.name} ${crop.variety} ${crop.farmName}`.toLocaleLowerCase().includes(search))
    );
  });
  protected readonly filteredActivities = computed(() => {
    const search = this.activitySearchText().trim().toLocaleLowerCase();
    const dateFilter = this.activityDateFilter();
    const cutoff = dateFilter === 'all' ? null : new Date();
    if (cutoff) cutoff.setDate(cutoff.getDate() - Number(dateFilter));
    return this.activities().filter(activity => {
      const activityDate = new Date(`${activity.date}T00:00:00`);
      return (!search || `${activity.cropName} ${activity.type} ${activity.description}`.toLocaleLowerCase().includes(search))
        && (!cutoff || activityDate >= cutoff);
    });
  });
  protected readonly reportActivityCount = computed(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - Number(this.reportPeriod()));
    return this.activities().filter(activity => new Date(`${activity.date}T00:00:00`) >= cutoff).length;
  });

  ngOnInit(): void {
    void this.initializeApplication();
  }

  protected t(key: string): string {
    return this.language.translate(key);
  }

  protected txt(gu: string, hi: string, en: string): string {
    const lang = this.language.language();
    return lang === 'hi' ? hi : lang === 'en' ? en : gu;
  }

  protected onAuthenticated(): void {
    this.loadFarmerLocalData();
    this.isReady.set(true);
    this.showWelcomeScreen.set(false);
    this.activePage.set('dashboard');
    if (this.messages().length === 0) this.clearChat();
    this.auth.restoreSession().subscribe(() => {
      if (this.auth.isAuthenticated()) {
        this.loadConversations();
        this.loadHomeMarketPrices();
      }
    });
  }

  protected welcomeLanguageChanged(language: LanguageCode): void {
    this.welcomeLanguage.set(language);
    void this.language.setLanguage(language);
  }

  protected async startWelcome(): Promise<void> {
    if (this.languageChoiceSaving()) return;
    this.languageChoiceSaving.set(true);
    try {
      await this.language.setLanguage(this.welcomeLanguage());
      this.showWelcomeScreen.set(false);
      if (this.auth.isAuthenticated()) this.activePage.set('dashboard');
      this.isReady.set(true);
    } finally {
      this.languageChoiceSaving.set(false);
    }
  }

  protected changeLanguage(language: LanguageCode): void {
    void this.language.setLanguage(language);
    if (!this.auth.isAuthenticated()) return;
    this.auth.updateLanguage(language).subscribe({
      error: () => undefined
    });
  }

  protected logout(): void {
    this.auth.logout();
    this.farms.set([]);
    this.crops.set([]);
    this.activities.set([]);
    this.messages.set([]);
    this.plantJourney.clear();
    this.selectedHomeFarmName.set('');
    this.profileEditing.set(false);
    this.showWelcomeScreen.set(true);
    this.activePage.set('dashboard');
  }

  protected displayUnit(unit: AreaUnit): string {
    return this.t(unit === 'એકર' ? 'unit.acre' : 'unit.hectare');
  }

  protected displayStatus(status: string): string {
    const key: Record<string, string> = {
      'વાવણીનું આયોજન': 'status.planned',
      'વાવણી થઈ': 'status.sown',
      'વૃદ્ધિમાં': 'status.growing',
      'લણણી માટે તૈયાર': 'status.ready',
      'લણણી પૂર્ણ': 'status.harvested'
    };
    return this.t(key[status] ?? status);
  }

  protected displayActivity(type: string): string {
    const key: Record<string, string> = {
      'સિંચાઈ': 'activity.irrigation',
      'ખાતર આપ્યું': 'activity.fertilizer',
      'જંતુનાશકનો ઉપયોગ': 'activity.pesticide',
      'વાવણી': 'activity.sowing',
      'નીંદામણ': 'activity.weeding',
      'લણણી': 'activity.harvesting',
      'અન્ય': 'activity.other'
    };
    return this.t(key[type] ?? type);
  }

  protected displayIrrigation(type: string): string {
    const key: Record<string, string> = {
      'ટપક સિંચાઈ': 'irrigation.drip',
      'ફુવારા સિંચાઈ': 'irrigation.sprinkler',
      'નહેર': 'irrigation.canal',
      'વરસાદ આધારિત': 'irrigation.rain',
      'અન્ય': 'irrigation.other'
    };
    return this.t(key[type] ?? type);
  }

  protected displaySoil(type: string): string {
    return this.t(type === 'કાળી' ? 'soil.black' : type || 'common.notConnected');
  }

  protected displayWater(level: string): string {
    if (level === 'high') return this.t('farm.waterHigh');
    if (level === 'medium') return this.t('farm.waterMedium');
    if (level === 'low') return this.t('farm.waterLow');
    return level || '—';
  }

  protected setPage(page: Page): void {
    this.activePage.set(page);
    this.mobileNavOpen.set(false);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0 });
    }
    if (page === 'crop-directory' && this.selectedDirectoryCropKey() === null) {
      this.selectedDirectoryCropKey.set(null);
    }
    if (page === 'profile' && this.profilePakTemplates().length <= 10) {
      import('./core/data/crop-catalog-100.data').then(mod => {
        this.profilePakTemplates.set(mod.CROP_DIRECTORY_100.map(c => ({
          id: c.key,
          key: c.key,
          nameGu: c.nameGu,
          nameHi: c.nameHi,
          nameEn: c.nameEn,
          image: c.image,
          category: c.category
        })));
      });
    }
    if (page === 'farmers') this.loadFarmers();
    if ((page === 'schemes' || page === 'support') && this.govtSchemes().length === 0) {
      import('./core/data/schemes-support.data').then(mod => {
        this.govtSchemes.set(mod.GOVT_SCHEMES);
        this.supportFaqs.set(mod.SUPPORT_FAQS);
      });
    }
    if (page === 'weather' && !this.weather() && !this.weatherLoading()) {
      this.requestWeather();
    }
    if (page === 'market') {
      const farmer = this.auth.farmer();
      if (!this.marketState()) this.marketState.set(farmer?.state || 'Gujarat');
      if (!this.marketDistrict() && farmer?.district) this.marketDistrict.set(farmer.district);
      this.marketDetailOpen.set(false);
      if (this.marketBoardPrices().length === 0) this.loadMarketStockBoard();
    }
  }

  protected cycleDays(crop: CropRecord): number {
    return normalizeCropCycleDays(crop.cycleDays);
  }

  protected currentCropDay(crop: CropRecord): number {
    return Math.min(cropDayForDate(crop.sowingDate), this.cycleDays(crop));
  }

  protected cropStage(crop: CropRecord, day = this.currentCropDay(crop)): CropStage {
    return cropStageForDay(crop.name, day, this.cycleDays(crop));
  }

  protected cropStageLabel(crop: CropRecord, day = this.currentCropDay(crop)): string {
    return this.t(`crop.stage.${this.cropStage(crop, day)}`);
  }

  protected cropTip(crop: CropRecord, day = this.currentCropDay(crop)): string {
    const stage = this.cropStage(crop, day);
    const tipKey = stage === 'flowering' ? 'reproductive' : stage;
    return this.t(`crop.tip.${tipKey}`);
  }

  protected cropProgress(crop: CropRecord, day = this.currentCropDay(crop)): number {
    return Math.round(day / this.cycleDays(crop) * 100);
  }

  protected cropDateLabel(crop: CropRecord, day: number): string {
    const date = cropDateForDay(crop.sowingDate, day);
    if (!date) return this.t('crop.stage.planned');
    return new Intl.DateTimeFormat(this.language.locale(), {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC'
    }).format(new Date(`${date}T00:00:00Z`));
  }

  protected cropDaysLeft(crop: CropRecord): number {
    return cropDaysRemaining(crop.sowingDate, this.cycleDays(crop));
  }

  protected cropDraftDaysDone(): number {
    return cropDayForDate(this.cropDraft.sowingDate);
  }

  protected cropDraftDaysLeft(): number {
    return cropDaysRemaining(this.cropDraft.sowingDate, normalizeCropCycleDays(this.cropDraft.cycleDays));
  }

  protected cropHealthyCondition(crop: CropRecord, day = this.selectedTimelineDay()): string {
    return this.t(`crop.condition.healthy.${this.cropStage(crop, day)}`);
  }

  protected cropProblemCondition(crop: CropRecord, day = this.selectedTimelineDay()): string {
    return this.t(`crop.condition.problem.${this.cropStage(crop, day)}`);
  }

  protected cropGalleryDays(crop: CropRecord): number[] {
    const current = this.currentCropDay(crop);
    const total = this.cycleDays(crop);
    return this.cropGalleryMode() === 'all'
      ? cropAllDaysUpToCurrent(current, total)
      : cropUnlockedMilestoneDays(current, total);
  }

  protected cropLockedNotice(crop: CropRecord): string {
    return this.t('crop.galleryLockedNote').replace('{remaining}', String(this.cropDaysLeft(crop)));
  }

  protected cropNeed(crop: CropRecord, day = this.selectedTimelineDay()): CropDailyNeed {
    return cropDailyNeed(crop.name, Math.max(1, day), this.cycleDays(crop));
  }

  protected selectCropTimelineDay(day: number): void {
    this.selectedTimelineDay.set(day);
    this.cropHealthyNotice.set('');
  }

  protected confirmCropHealthy(): void {
    this.cropHealthyNotice.set(this.t('crop.healthyConfirmed'));
  }

  protected reportCropProblem(crop: CropRecord, day = this.selectedTimelineDay()): void {
    const prompt = `${this.t('crop.problemPromptPrefix')} ${crop.name}, ${this.t('crop.day')} ${day}/${this.cycleDays(crop)} (${this.cropStageLabel(crop, day)}). ${this.cropProblemCondition(crop, day)}`;
    this.askAssistantDirectly(prompt);
  }

  protected quickLogCropNeed(crop: CropRecord, need: CropDailyNeed): void {
    const today = this.localDateString();
    const alreadyDone = this.activities().some(
      item => item.cropName === crop.name && item.date === today && item.type === need.activityType
    );
    if (alreadyDone) return;
    this.persistList('km-activities', this.activities, {
      cropName: crop.name,
      type: need.activityType,
      date: today,
      description: `${this.t(need.titleKey)} — ${this.t('crop.day')} ${this.currentCropDay(crop)}/${this.cycleDays(crop)}`
    }, Date.now());
  }

  protected speakNotification(crop: CropRecord, need: CropDailyNeed): void {
    const text = `${crop.name}. ${this.t('crop.day')} ${this.currentCropDay(crop)}. ${this.t(need.titleKey)}. ${this.t(need.actionKey)}`;
    this.speakText(text);
  }

  protected openCropTimeline(crop: CropRecord): void {
    if (!crop.sowingDate) {
      this.openCropDialog(crop);
      return;
    }
    this.cropReportReturnPage.set(this.activePage());
    this.selectedCropId.set(crop.id);
    this.cropHealthyNotice.set('');
    this.selectedTimelineDay.set(Math.max(1, this.currentCropDay(crop)));
    this.setPage('crop-report');
  }

  protected closeCropTimeline(): void {
    this.setPage(this.cropReportReturnPage());
  }

  protected setTimelineDay(event: Event): void {
    const crop = this.selectedCrop();
    const input = event.target as HTMLInputElement;
    if (!crop) return;
    const day = Number(input.value);
    if (!Number.isFinite(day)) return;
    const maxUnlocked = Math.max(1, this.currentCropDay(crop));
    this.selectCropTimelineDay(Math.min(Math.max(0, day), maxUnlocked));
  }

  protected moveCropCarousel(direction: -1 | 1): void {
    const count = this.crops().length;
    if (count < 2) return;
    this.cropCarouselIndex.update(index => (index + direction + count) % count);
  }

  protected marketCropLabel(crop: { gu: string; hi: string; en: string }): string {
    return crop[this.language.language()];
  }

  protected selectHomeMarketCrop(commodity: string): void {
    this.homeMarketCrop.set(commodity);
    this.loadHomeMarketPrices();
  }

  protected loadMarketStockBoard(): void {
    this.marketBoardLoading.set(true);
    const preferredState = this.auth.farmer()?.state?.trim() || 'Gujarat';
    this.marketPriceService.fetchLiveBoard(preferredState, 100).subscribe({
      next: statePrices => {
        if (statePrices.length >= 12) {
          this.marketBoardPrices.set(statePrices);
          this.marketBoardLoading.set(false);
          return;
        }
        this.marketPriceService.fetchLiveBoard('', 100).subscribe({
          next: allPrices => {
            this.marketBoardPrices.set([...statePrices, ...allPrices]);
            this.marketBoardLoading.set(false);
          },
          error: () => {
            this.marketBoardPrices.set(statePrices);
            this.marketBoardLoading.set(false);
          }
        });
      },
      error: () => {
        this.marketPriceService.fetchLiveBoard('', 100).subscribe({
          next: allPrices => {
            this.marketBoardPrices.set(allPrices);
            this.marketBoardLoading.set(false);
          },
          error: () => {
            this.marketBoardLoading.set(false);
          }
        });
      }
    });
  }

  protected loadHomeMarketPrices(): void {
    const commodity = this.homeMarketCrop().trim();
    if (!commodity) return;
    this.homeMarketLoading.set(true);
    this.homeMarketError.set('');
    const farmer = this.auth.farmer();
    const state = farmer?.state?.trim() || 'Gujarat';
    const district = farmer?.district?.trim() || '';
    this.marketPriceService.search(commodity, state, district, '').subscribe({
      next: prices => {
        if (prices.length > 0) {
          this.homeMarketPrices.set(this.sortPricesDescending(prices).slice(0, 4));
          this.homeMarketLoading.set(false);
          return;
        }
        if (district) {
          this.marketPriceService.search(commodity, state, '', '').subscribe({
            next: statePrices => {
              if (statePrices.length > 0) {
                this.homeMarketPrices.set(this.sortPricesDescending(statePrices).slice(0, 4));
                this.homeMarketLoading.set(false);
              } else {
                this.fetchHomeMarketAllStates(commodity);
              }
            },
            error: () => this.fetchHomeMarketAllStates(commodity)
          });
        } else {
          this.fetchHomeMarketAllStates(commodity);
        }
      },
      error: response => {
        this.homeMarketLoading.set(false);
        this.homeMarketPrices.set([]);
        this.homeMarketError.set(response.status === 400
          ? this.t('market.marketRequired')
          : response.status === 422
            ? this.t('market.filterNotFound')
            : response.status === 502 || response.status === 503
              ? this.t('market.setupRequired')
              : this.t('market.fetchFailed'));
      }
    });
  }

  private fetchHomeMarketAllStates(commodity: string): void {
    this.marketPriceService.search(commodity, '', '', '').subscribe({
      next: allPrices => {
        this.homeMarketPrices.set(this.sortPricesDescending(allPrices).slice(0, 4));
        this.homeMarketLoading.set(false);
      },
      error: () => {
        this.homeMarketLoading.set(false);
      }
    });
  }

  protected searchMarketPrices(): void {
    const commodity = this.marketCommodity().trim();
    if (!commodity) {
      this.marketPrices.set([]);
      this.marketError.set(this.t('market.commodityRequired'));
      return;
    }

    this.marketLoading.set(true);
    this.marketError.set('');
    this.marketPrices.set([]);
    this.marketCompareKeys.set([]);
    const state = this.marketState().trim();
    const district = this.marketDistrict().trim();
    const market = this.marketName().trim();
    this.marketPriceService.search(commodity, state, district, market).subscribe({
      next: prices => {
        if (prices.length > 0 || (!state && !district && !market)) {
          this.marketPrices.set(this.sortPricesDescending(prices));
          this.marketLoading.set(false);
          return;
        }
        // Automatically widen to state-level or all-India if selected district/state has no report today
        const nextState = district ? state : '';
        this.marketPriceService.search(commodity, nextState, '', '').subscribe({
          next: widerPrices => {
            if (widerPrices.length > 0 || !nextState) {
              this.marketPrices.set(this.sortPricesDescending(widerPrices));
              this.marketLoading.set(false);
            } else {
              this.marketPriceService.search(commodity, '', '', '').subscribe({
                next: indiaPrices => {
                  this.marketPrices.set(this.sortPricesDescending(indiaPrices));
                  this.marketLoading.set(false);
                },
                error: () => {
                  this.marketLoading.set(false);
                }
              });
            }
          },
          error: () => {
            this.marketLoading.set(false);
          }
        });
      },
      error: response => {
        this.marketLoading.set(false);
        this.marketError.set(response.status === 400
          ? this.t('market.marketRequired')
          : response.status === 422
            ? this.t('market.filterNotFound')
            : response.status === 502 || response.status === 503
              ? this.t('market.setupRequired')
              : this.t('market.fetchFailed'));
      }
    });
  }

  protected selectMarketCropPreset(commodity: string): void {
    this.marketCommodity.set(commodity);
    this.marketDetailOpen.set(true);
    this.searchMarketPrices();
  }

  protected selectedMarketCropMeta() {
    const val = this.marketCommodity();
    return this.marketCropChoices.find(c => c.value === val) ?? this.marketCropChoices[0];
  }

  protected convertMarketPrice(quintalPrice: number | null | undefined): string {
    if (quintalPrice === null || quintalPrice === undefined) return '—';
    const unit = this.marketWeightUnit();
    if (unit === 'mann20') return String(Math.round(quintalPrice / 5));
    if (unit === 'kg1') return (quintalPrice / 100).toFixed(2);
    if (unit === 'g500') return (quintalPrice / 200).toFixed(2);
    if (unit === 'g100') return (quintalPrice / 1000).toFixed(2);
    return String(Math.round(quintalPrice));
  }

  protected marketUnitLabel(): string {
    const unit = this.marketWeightUnit();
    if (unit === 'mann20') return this.txt('20 કિલો (1 મણ)', '20 किलो (1 मन)', '20 kg (Mann)');
    if (unit === 'kg1') return this.txt('1 કિલો', '1 किलो', '1 kg');
    if (unit === 'g500') return this.txt('500 ગ્રામ', '500 ग्राम', '500 g');
    if (unit === 'g100') return this.txt('100 ગ્રામ', '100 ग्राम', '100 g');
    return this.txt('100 કિલો (ક્વિ.)', '100 किलो (क्विं.)', '100 kg (Qtl)');
  }

  protected searchAllStatesMarket(): void {
    this.marketState.set('');
    this.marketDistrict.set('');
    this.searchMarketPrices();
  }

  protected marketKey(price: MarketPrice): string {
    return `${price.market}|${price.district}|${price.variety}|${price.arrivalDate}`;
  }

  protected isMarketCompared(price: MarketPrice): boolean {
    return this.marketCompareKeys().includes(this.marketKey(price));
  }

  protected toggleCompareMarket(price: MarketPrice): void {
    const key = this.marketKey(price);
    this.marketCompareKeys.update(list =>
      list.includes(key) ? list.filter(k => k !== key) : [...list, key].slice(-4)
    );
  }

  protected compareTopMandis(): void {
    const top = this.marketPrices().slice(0, 3).map(p => this.marketKey(p));
    this.marketCompareKeys.set(top);
  }

  protected clearMarketCompare(): void {
    this.marketCompareKeys.set([]);
  }

  protected priceDiffFromBest(price: MarketPrice): number | null {
    const best = this.bestMarketPrice();
    const bestAmt = best ? (best.modalPrice ?? best.reportedPrice) : null;
    const currAmt = price.modalPrice ?? price.reportedPrice;
    if (bestAmt === null || currAmt === null) return null;
    return Math.round(bestAmt - currAmt);
  }

  protected loc(text: LocalizedText): string {
    return text[this.language.language()];
  }

  protected openCropGuide(guideId: string): void {
    this.selectedGuideCropId.set(guideId);
    this.selectedDirectoryCropKey.set(guideId);
    this.setPage('crop-directory');
  }

  protected openAllCropDetails(): void {
    this.selectedDirectoryCropKey.set(null);
    this.setPage('crop-directory');
  }

  protected openPlantById(plantId: number): void {
    this.plantJourney.selectedPlantId.set(plantId);
    this.setPage('plants');
  }

  protected openAddPlantPage(farmName?: string): void {
    this.plantJourney.requestAddPlant(farmName || this.selectedHomeFarmName() || undefined);
    this.setPage('plants');
  }

  protected addCropFromDirectory(item: CropDirectoryItem): void {
    const farmer = this.auth.farmer();
    const firstFarm = this.farms()[0];
    const today = this.plantJourney.todayString();
    const extras = this.profileExtras();
    const cycleDays = 110;
    const saved = this.plantJourney.savePlant({
      cropKey: item.key,
      name: this.txt(item.nameGu, item.nameHi, item.nameEn),
      photoUrl: item.image,
      category: item.category === 'cereal' ? 'cereal'
        : item.category === 'oilseed' ? 'oilseed'
          : item.category === 'vegetable' ? 'vegetable'
            : item.category === 'spice' ? 'spice'
              : item.category === 'fruit' ? 'fruit'
                : item.key === 'cotton' ? 'fiber' : 'other',
      farmName: firstFarm?.name ?? '',
      landArea: firstFarm?.area || 1,
      areaUnit: firstFarm?.unit ?? 'એકર',
      sowingDate: today,
      plantingMethod: 'Line Sowing',
      soilType: firstFarm?.soil || extras.soil || '',
      irrigationType: firstFarm?.irrigation || extras.irrigation || '',
      village: firstFarm?.village || farmer?.village || '',
      district: farmer?.district || '',
      state: farmer?.state || 'Gujarat',
      farmDetails: '',
      expectedHarvestDate: cropDateForDay(today, cycleDays),
      cycleDays,
      healthStatus: 'healthy',
      photos: [{
        id: Date.now(),
        date: today,
        stageLabel: this.txt('વાવણી / શરૂઆત', 'बुवाई / शुरुआत', 'Initial Sowing'),
        note: this.txt('100 પાક યાદીમાંથી ઉમેરેલ', '100 फसल सूची से जोड़ा गया', 'Added from 100 Crops Directory'),
        imageDataUrl: item.image
      }],
      completedTaskKeys: {},
      calendarEvents: [],
      diseaseHistory: []
    });
    this.plantJourney.selectedPlantId.set(saved.id);
    this.setPage('plants');
  }

  protected deletePlantFromDashboard(id: number): void {
    const plant = this.plantJourney.plants().find(p => p.id === id);
    const name = plant?.name ?? '';
    const msg = this.txt(
      `શું તમે "${name}" પાકને દૂર કરવા માગો છો?`,
      `क्या आप "${name}" फसल को हटाना चाहते हैं?`,
      `Remove "${name}"?`
    );
    if (!confirm(msg)) return;
    this.plantJourney.deletePlant(id);
  }

  protected addPakFromProfile(): void {
    const selected = this.profilePakTemplates().find(g => g.id === this.profilePakKey()) ?? this.profilePakTemplates()[0];
    const farmer = this.auth.farmer();
    const firstFarm = this.farms()[0];
    const today = this.plantJourney.todayString();
    const extras = this.profileExtras();
    const plantName = this.txt(selected.nameGu, selected.nameHi, selected.nameEn);
    const cycleDays = 110;
    const mappedCat = selected.category === 'cereal' ? 'cereal'
      : selected.category === 'oilseed' ? 'oilseed'
        : selected.category === 'vegetable' ? 'vegetable'
          : selected.category === 'spice' ? 'spice'
            : selected.category === 'fruit' ? 'fruit'
              : selected.key === 'cotton' ? 'fiber' : 'other';
    this.plantJourney.savePlant({
      cropKey: selected.key,
      name: plantName,
      photoUrl: selected.image,
      category: mappedCat,
      farmName: firstFarm?.name ?? '',
      landArea: firstFarm?.area || 1,
      areaUnit: firstFarm?.unit ?? 'એકર',
      sowingDate: today,
      plantingMethod: 'Line Sowing',
      soilType: firstFarm?.soil || extras.soil || '',
      irrigationType: firstFarm?.irrigation || extras.irrigation || '',
      village: firstFarm?.village || farmer?.village || '',
      district: farmer?.district || '',
      state: farmer?.state || 'Gujarat',
      farmDetails: '',
      expectedHarvestDate: cropDateForDay(today, cycleDays),
      cycleDays,
      healthStatus: 'healthy',
      photos: [{
        id: Date.now(),
        date: today,
        stageLabel: this.txt('વાવણી / શરૂઆત', 'बुवाई / शुरुआत', 'Initial Sowing'),
        note: this.txt('પ્રોફાઇલમાંથી ઉમેરેલ પાક', 'प्रोफ़ाइल से जोड़ी गई फसल', 'Added from Profile'),
        imageDataUrl: selected.image
      }],
      completedTaskKeys: {},
      calendarEvents: [],
      diseaseHistory: []
    });
    this.profileSavedMessage.set(this.txt(
      `✅ "${plantName}" તમારા પાકમાં ઉમેરાઈ ગયો!`,
      `✅ "${plantName}" आपकी फसल में जुड़ गया!`,
      `✅ "${plantName}" added to My Pak!`
    ));
    setTimeout(() => this.profileSavedMessage.set(''), 3500);
  }

  protected removePakFromProfile(id: number): void {
    this.deletePlantFromDashboard(id);
  }

  protected startEditProfile(): void {
    const f = this.auth.farmer();
    const extras = this.profileExtras();
    const irrRaw = (extras.irrigation || '').toLowerCase();
    const normalizedIrr = irrRaw.includes('drip') || irrRaw.includes('ટપક') || irrRaw.includes('ड्रिप') ? 'ટપક સિંચાઈ'
      : irrRaw.includes('sprinkler') || irrRaw.includes('ફુવારા') || irrRaw.includes('स्प्रिंकलर') ? 'ફુવારા સિંચાઈ'
        : irrRaw.includes('canal') || irrRaw.includes('નહેર') || irrRaw.includes('नहर') ? 'નહેર'
          : irrRaw.includes('rain') || irrRaw.includes('વરસાદ') || irrRaw.includes('वर्षा') ? 'વરસાદ આધારિત'
            : extras.irrigation || '';
    this.profileDraft = {
      fullName: f?.fullName ?? '',
      village: f?.village ?? '',
      taluka: f?.taluka ?? '',
      district: f?.district ?? '',
      state: f?.state || 'Gujarat',
      soil: extras.soil,
      irrigation: normalizedIrr,
      waterAvailability: extras.waterAvailability
    };
    this.profileEditing.set(true);
  }

  protected saveProfileEdit(form: NgForm): void {
    if (form.invalid) return;
    const extras = {
      soil: this.profileDraft.soil.trim(),
      irrigation: this.profileDraft.irrigation,
      waterAvailability: this.profileDraft.waterAvailability
    };
    this.profileExtras.set(extras);
    this.farmerStorage.write('km-profile-extras', extras);
    const patch = {
      fullName: this.profileDraft.fullName.trim(),
      village: this.profileDraft.village.trim(),
      taluka: this.profileDraft.taluka.trim(),
      district: this.profileDraft.district.trim(),
      state: this.profileDraft.state.trim() || 'Gujarat'
    };
    this.auth.updateLocalProfile(patch);
    const farmer = this.auth.farmer();
    if (farmer?.farmerId && farmer.mobileNumber) {
      this.http.put(`${this.apiUrl}/${farmer.farmerId}`, {
        ...patch,
        mobileNumber: farmer.mobileNumber,
        email: farmer.email ?? ''
      }).subscribe({ error: () => undefined });
    }
    this.profileEditing.set(false);
    this.profileSavedMessage.set(this.txt('પ્રોફાઇલ સુધારાઈ ગઈ છે.', 'प्रोफ़ाइल अपडेट हो गई है।', 'Profile updated successfully.'));
    setTimeout(() => this.profileSavedMessage.set(''), 3000);
  }

  protected openPlantFromNotification(plantId: number, notificationId: string): void {
    this.plantJourney.markNotificationRead(notificationId);
    this.notificationsOpen.set(false);
    this.openPlantById(plantId);
  }

  protected plantAgeDays(sowingDate: string): number {
    return cropDayForDate(sowingDate);
  }

  private sortPricesDescending(prices: MarketPrice[]): MarketPrice[] {
    return [...prices].sort((a, b) => (b.modalPrice ?? b.reportedPrice ?? 0) - (a.modalPrice ?? a.reportedPrice ?? 0));
  }

  protected addGuideCropToMyCrops(guide: CropGuideItem): void {
    this.openCropDialog();
    this.cropDraft = {
      ...this.emptyCrop(),
      name: this.loc(guide.name),
      cycleDays: guide.defaultCycleDays
    };
  }

  protected estimatedNetPrice(price: MarketPrice): number | null {
    const base = price.modalPrice ?? price.reportedPrice;
    if (base === null) return null;
    const deduction = Math.max(0, Number(this.marketTransportRate()) || 0);
    return Math.max(0, Math.round(base - deduction));
  }

  protected expenseCategoryLabel(category: ExpenseCategory): string {
    const keyMap: Record<ExpenseCategory, string> = {
      seed: 'expense.catSeed',
      fertilizer: 'expense.catFertilizer',
      pesticide: 'expense.catPesticide',
      labour: 'expense.catLabour',
      irrigation: 'expense.catIrrigation',
      equipment: 'expense.catEquipment',
      transport: 'expense.catTransport',
      other: 'expense.catOther'
    };
    return this.t(keyMap[category]);
  }

  protected saveExpense(form: NgForm): void {
    if (form.invalid) return;
    this.persistList('km-expenses', this.expenses, { ...this.expenseDraft }, Date.now());
    this.expenseDraft = this.emptyExpense();
    form.resetForm(this.expenseDraft);
  }

  protected deleteExpense(id: number): void {
    this.expenses.update(items => items.filter(item => item.id !== id));
    this.farmerStorage.write('km-expenses', this.expenses());
  }

  protected saveSale(form: NgForm): void {
    if (form.invalid) return;
    this.persistList('km-sales', this.sales, { ...this.saleDraft }, Date.now());
    this.saleDraft = this.emptySale();
    form.resetForm(this.saleDraft);
  }

  protected deleteSale(id: number): void {
    this.sales.update(items => items.filter(item => item.id !== id));
    this.farmerStorage.write('km-sales', this.sales());
  }

  protected submitSupportFeedback(): void {
    const text = this.supportFeedbackText().trim();
    if (!text) return;
    const existing = this.farmerStorage.read<{ date: string; text: string }[]>('km-feedback', []);
    this.farmerStorage.write('km-feedback', [{ date: this.localDateString(), text }, ...existing]);
    this.supportFeedbackText.set('');
    this.supportFeedbackSaved.set(true);
    setTimeout(() => this.supportFeedbackSaved.set(false), 4000);
  }

  protected spraySignal(): { ok: boolean; label: string } | null {
    const w = this.weather();
    if (!w) return null;
    const rain = this.weatherForecast()[0]?.rainProbability ?? 0;
    const ok = w.windSpeed < 15 && rain < 35;
    return {
      ok,
      label: ok
        ? this.txt('🟢 છંટકાવ માટે સારો સમય', '🟢 छिड़काव के लिए सही समय', '🟢 Good Time to Spray')
        : this.txt('🔴 પવન/વરસાદ છે — છંટકાવ ટાળો', '🔴 हवा/बारिश है — छिड़काव टालें', '🔴 Avoid Spraying (Wind/Rain)')
    };
  }

  protected seasonalRecommendedCrops(): { key: string; gu: string; hi: string; en: string }[] {
    const m = new Date().getMonth() + 1;
    if (m >= 6 && m <= 9) {
      return [
        { key: 'cotton', gu: '🌿 કપાસ', hi: '🌿 कपास', en: '🌿 Cotton' },
        { key: 'groundnut', gu: '🥜 મગફળી', hi: '🥜 मूँगफली', en: '🥜 Groundnut' },
        { key: 'paddy', gu: '🌾 ડાંગર', hi: '🌾 धान', en: '🌾 Paddy' },
        { key: 'pigeon_pea', gu: '🫘 તુવેર', hi: '🫘 अरहर', en: '🫘 Pigeon Pea' }
      ];
    }
    if (m >= 10 || m <= 2) {
      return [
        { key: 'wheat', gu: '🌾 ઘઉં', hi: '🌾 गेहूँ', en: '🌾 Wheat' },
        { key: 'cumin', gu: '🌱 જીરું', hi: '🌱 जीरा', en: '🌱 Cumin' },
        { key: 'chickpea', gu: '🫘 ચણા', hi: '🫘 चना', en: '🫘 Chickpea' },
        { key: 'onion', gu: '🧅 ડુંગળી', hi: '🧅 प्याज', en: '🧅 Onion' }
      ];
    }
    return [
      { key: 'pearl_millet', gu: '🌾 બાજરી', hi: '🌾 बाजरा', en: '🌾 Bajra' },
      { key: 'green_gram', gu: '🫘 મગ', hi: '🫘 मूँग', en: '🫘 Moong' },
      { key: 'sesame', gu: '🌱 તલ', hi: '🌱 तिल', en: '🌱 Sesame' },
      { key: 'watermelon', gu: '🍉 તરબૂચ', hi: '🍉 तरबूज', en: '🍉 Watermelon' }
    ];
  }

  protected marketGoodPriceBonus(): number | null {
    const list = this.marketPrices();
    if (list.length < 2) return null;
    const best = list[0].modalPrice ?? list[0].reportedPrice;
    if (!best) return null;
    const nums = list.map(p => p.modalPrice ?? p.reportedPrice).filter((n): n is number => n !== null);
    if (nums.length < 2) return null;
    const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
    const diff = Math.round(best - avg);
    return diff > 50 ? diff : null;
  }

  protected toggleSchemeDoc(id: string): void {
    this.schemeDocChecklist.update(list => list.map(d => d.id === id ? { ...d, done: !d.done } : d));
  }

  protected shareOnWhatsApp(text: string): void {
    if (typeof window === 'undefined') return;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }

  protected weatherCodeLabel(code: number): string {
    if (code === 0) return this.t('weather.clear');
    if (code === 1 || code === 2) return this.t('weather.partlyCloudy');
    if (code === 3) return this.t('weather.cloudy');
    if (code === 45 || code === 48) return this.t('weather.fog');
    if (code >= 51 && code <= 57) return this.t('weather.drizzle');
    if (code >= 61 && code <= 67) return this.t('weather.rain');
    if (code >= 71 && code <= 77 || code >= 85 && code <= 86) return this.t('weather.snow');
    if (code >= 80 && code <= 82) return this.t('weather.showers');
    if (code >= 95) return this.t('weather.storm');
    return this.t('weather.partlyCloudy');
  }

  protected weatherCondition(): string {
    const code = this.weather()?.weatherCode;
    return code === undefined ? '' : this.weatherCodeLabel(code);
  }

  protected requestWeather(): void {
    this.weatherLoading.set(true);
    this.weatherError.set('');
    if (!navigator.geolocation) {
      this.loadWeatherByFarmerLocation();
      return;
    }
    navigator.geolocation.getCurrentPosition(
      position => this.weatherService.forecast7Day(position.coords.latitude, position.coords.longitude)
        .subscribe({
          next: forecast => {
            this.weather.set(forecast.current);
            this.weatherForecast.set(forecast.daily);
            this.weatherLoading.set(false);
          },
          error: () => this.loadWeatherByFarmerLocation()
        }),
      () => this.loadWeatherByFarmerLocation(),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  }

  private loadWeatherByFarmerLocation(): void {
    const farmer = this.auth.farmer();
    const query = [farmer?.village, farmer?.district, farmer?.state || 'Gujarat'].filter(Boolean).join(', ') || 'Gujarat';
    this.weatherService.geocodeLocation(query).subscribe({
      next: loc => {
        if (!loc) {
          this.weatherLoading.set(false);
          this.weatherError.set(this.t('weather.locationUnavailable'));
          return;
        }
        this.weatherService.forecast7Day(loc.latitude, loc.longitude).subscribe({
          next: forecast => {
            this.weather.set(forecast.current);
            this.weatherForecast.set(forecast.daily);
            this.weatherLoading.set(false);
          },
          error: () => {
            this.weatherLoading.set(false);
            this.weatherError.set(this.t('weather.fetchFailed'));
          }
        });
      },
      error: () => {
        this.weatherLoading.set(false);
        this.weatherError.set(this.t('weather.fetchFailed'));
      }
    });
  }

  protected onCropHealthPhotoPicked(event: Event): void {
    this.selectImage(event);
    if (!this.healthCrop().trim()) {
      const firstPlant = this.plantJourney.plants()[0];
      if (firstPlant) this.healthCrop.set(firstPlant.name);
    }
    setTimeout(() => {
      if (this.selectedImage() && !this.diseaseScanning()) {
        this.runCropHealthScan();
      }
    }, 120);
  }

  protected openCropHealthAssistant(_form?: NgForm): void {
    this.runCropHealthScan();
  }

  protected runCropHealthScan(): void {
    const cropName = this.healthCrop().trim() || this.txt('તમારો પાક', 'आपकी फसल', 'Your Crop');
    const symptomsText = this.healthSymptoms().trim();
    if ((!this.selectedImage() && symptomsText.length < 5) || this.diseaseScanning()) return;

    const matchedPlant = this.plantJourney.plants().find(p => p.name.toLocaleLowerCase() === cropName.toLocaleLowerCase());
    const matchedCrop = this.crops().find(c => c.name.toLocaleLowerCase() === cropName.toLocaleLowerCase());
    const knownAgeDays = matchedPlant
      ? cropDayForDate(matchedPlant.sowingDate)
      : matchedCrop ? this.currentCropDay(matchedCrop) : undefined;
    const knownStageName = matchedCrop ? this.cropStageLabel(matchedCrop) : undefined;

    this.diseaseScanning.set(true);
    this.diseaseScanResult.set('');
    this.diseaseScanReport.set(null);

    const effectiveSymptoms = symptomsText || this.t('scan.startScan');
    const question = `${this.t('cropHealth.assistantRequest')} ${this.t('cropHealth.crop')}: ${cropName}. ${this.t('cropHealth.symptoms')}: ${effectiveSymptoms}`;

    const finalizeReport = async (backendAiNote: string) => {
      const { inspectImageDataUrl, buildStructuredPlantScanReport } = await import('./core/crops/plant-photo-scanner');
      const metrics = this.imagePreview() ? await inspectImageDataUrl(this.imagePreview()!) : null;
      const report = buildStructuredPlantScanReport({
        cropName,
        plantPart: this.healthPlantPart(),
        knownStageName,
        knownAgeDays,
        symptoms: symptomsText,
        metrics,
        backendAiNote,
        lang: this.language.language()
      });
      this.diseaseScanReport.set(report);
      this.diseaseScanResult.set(report.spokenSummary);
      this.diseaseScanning.set(false);
      if (this.autoSpeak()) this.speakText(report.spokenSummary);
    };

    if (!this.auth.isAuthenticated()) {
      void finalizeReport('');
      return;
    }

    const sendScan = (conversationId: number) => {
      this.assistant.send(conversationId, question, this.language.language(), this.selectedImage() ?? undefined).subscribe({
        next: response => {
          this.loadConversations();
          void finalizeReport(response.content);
        },
        error: () => void finalizeReport('')
      });
    };
    this.assistant.create(`${cropName} scan`.slice(0, 80), this.language.language()).subscribe({
      next: conv => {
        this.selectedConversationId.set(conv.conversationId);
        sendScan(conv.conversationId);
      },
      error: () => void finalizeReport('')
    });
  }

  protected continueScanInChat(): void {
    if (this.diseaseScanResult()) {
      this.messages.update(list => [
        ...list,
        { role: 'farmer', text: `${this.healthCrop()}: ${this.healthSymptoms()}` },
        { role: 'assistant', text: this.diseaseScanResult() }
      ]);
    }
    this.setPage('assistant');
  }

  protected openFarmDialog(farm?: FarmRecord): void {
    this.localEditId.set(farm?.id ?? null);
    this.farmDraft = farm ? { ...farm } : this.emptyFarm();
    this.localDialog.set('farm');
  }

  protected openCropDialog(crop?: CropRecord): void {
    this.localEditId.set(crop?.id ?? null);
    this.cropDraft = crop
      ? { ...crop, cycleDays: normalizeCropCycleDays(crop.cycleDays) }
      : this.emptyCrop();
    this.localDialog.set('crop');
  }

  protected openActivityDialog(activity?: ActivityRecord): void {
    this.localEditId.set(activity?.id ?? null);
    this.activityDraft = activity ? { ...activity } : this.emptyActivity();
    this.localDialog.set('activity');
  }

  protected saveFarm(): void {
    const id = this.localEditId() ?? Date.now();
    const cleaned = {
      ...this.farmDraft,
      name: this.farmDraft.name.trim(),
      village: this.farmDraft.village.trim()
    };
    if (!cleaned.name) return;
    this.persistList('km-farms', this.farms, cleaned, id);
    this.localDialog.set(null);
  }

  protected saveCrop(): void {
    const id = this.localEditId() ?? Date.now();
    this.persistList('km-crops', this.crops, {
      ...this.cropDraft,
      cycleDays: normalizeCropCycleDays(this.cropDraft.cycleDays)
    }, id);
    this.localDialog.set(null);
  }

  protected saveActivity(): void {
    const id = this.localEditId() ?? Date.now();
    this.persistList('km-activities', this.activities, this.activityDraft, id);
    this.localDialog.set(null);
  }

  protected deleteFarm(id: number): void {
    const target = this.farms().find(f => f.id === id);
    this.farms.update(items => items.filter(item => item.id !== id));
    this.farmerStorage.write('km-farms', this.farms());
    if (target && this.selectedHomeFarmName() === target.name) {
      this.selectedHomeFarmName.set('');
    }
  }

  protected deleteCrop(id: number): void {
    this.crops.update(items => items.filter(item => item.id !== id));
    this.farmerStorage.write('km-crops', this.crops());
  }

  protected deleteActivity(id: number): void {
    this.activities.update(items => items.filter(item => item.id !== id));
    this.farmerStorage.write('km-activities', this.activities());
  }

  protected openFarmerDialog(farmer?: FarmerRecord): void {
    this.farmerEditId.set(farmer?.farmerId ?? null);
    this.farmerAiNoticeAccepted = false;
    this.farmerLocationDraft.set(farmer ? {
      state: farmer.state,
      district: farmer.district,
      taluka: farmer.taluka,
      village: farmer.village
    } : this.emptyLocation());
    this.farmerDraft = farmer ? {
      fullName: farmer.fullName,
      mobileNumber: farmer.mobileNumber,
      email: farmer.email ?? '',
      password: '',
      village: farmer.village,
      taluka: farmer.taluka,
      district: farmer.district,
      state: farmer.state
    } : this.emptyFarmer();
    this.farmerError.set('');
    this.farmerDialogOpen.set(true);
  }

  protected saveFarmer(form: NgForm): void {
    if (form.invalid || this.farmerSaving()) return;
    this.farmerSaving.set(true);
    this.farmerError.set('');
    const id = this.farmerEditId();
    const { password, ...profile } = this.farmerDraft;
    const requestBody = { ...profile, ...this.farmerLocationDraft() };
    const request = id
      ? this.http.put<FarmerRecord>(`${this.apiUrl}/${id}`, requestBody)
      : this.http.post<FarmerRecord>(this.apiUrl, { ...requestBody, password });

    request.subscribe({
      next: () => {
        this.farmerSaving.set(false);
        this.farmerDialogOpen.set(false);
        this.farmerMessage.set(id ? this.t('farmer.updated') : this.t('farmer.registered'));
        this.loadFarmers();
        setTimeout(() => this.farmerMessage.set(''), 3500);
      },
      error: (error: HttpErrorResponse) => {
        this.farmerSaving.set(false);
        this.farmerError.set(error.status === 0
          ? this.t('farmer.error.server')
          : error.error?.detail ?? this.t('farmer.error.save'));
      }
    });
  }

  protected deleteFarmer(farmer: FarmerRecord): void {
    if (!confirm(`${farmer.fullName}: ${this.t('farmer.deleteConfirm')}`)) return;
    this.http.delete(`${this.apiUrl}/${farmer.farmerId}`).subscribe({
      next: () => this.loadFarmers(),
      error: () => this.farmerError.set(this.t('farmer.deleteError'))
    });
  }

  protected loadFarmers(): void {
    this.farmerLoading.set(true);
    this.farmerError.set('');
    this.http.get<FarmerRecord[]>(this.apiUrl).subscribe({
      next: (farmers: FarmerRecord[]) => {
        this.farmers.set(farmers);
        this.farmerLoading.set(false);
      },
      error: () => {
        this.farmerLoading.set(false);
        this.farmerError.set(this.t('farmer.listError'));
      }
    });
  }

  protected sendMessage(): void {
    const text = this.chatDraft().trim();
    if (!text || this.assistantLoading()) return;

    const userMessage: ChatMessage = { role: 'farmer', text };
    const nextMessages = [...this.messages(), userMessage];
    this.messages.set(nextMessages);
    this.farmerStorage.write('km-chat', nextMessages);
    this.chatDraft.set('');
    this.assistantLoading.set(true);

    const handleOfflineReply = () => {
      import('./core/assistant/offline-farming-advisor').then(mod => {
        const fallback = mod.buildSmartFarmingReply(text, this.language.language(), !!this.selectedImage());
        const reply: ChatMessage = { role: 'assistant', text: fallback };
        const updated = [...this.messages(), reply];
        this.messages.set(updated);
        this.farmerStorage.write('km-chat', updated);
        this.assistantLoading.set(false);
        this.removeSelectedImage();
        if (this.autoSpeak()) this.speakText(fallback);
      });
    };

    const send = (conversationId: number) => {
      this.assistant.send(conversationId, text, this.language.language(), this.selectedImage() ?? undefined).subscribe({
        next: response => {
          const reply: ChatMessage = { role: 'assistant', text: response.content };
          const updated = [...this.messages(), reply];
          this.messages.set(updated);
          this.farmerStorage.write('km-chat', updated);
          this.assistantLoading.set(false);
          this.removeSelectedImage();
          this.loadConversations();
          if (this.autoSpeak()) this.speakText(response.content);
        },
        error: () => handleOfflineReply()
      });
    };

    if (this.selectedConversationId()) {
      send(this.selectedConversationId()!);
      return;
    }

    this.assistant.create(text.slice(0, 80), this.language.language()).subscribe({
      next: conversation => {
        this.selectedConversationId.set(conversation.conversationId);
        send(conversation.conversationId);
      },
      error: () => handleOfflineReply()
    });
  }

  protected newConversation(): void {
    this.selectedConversationId.set(null);
    this.clearChat();
  }

  protected loadConversations(): void {
    if (!this.auth.isAuthenticated()) return;
    this.assistant.list().subscribe({
      next: conversations => this.conversations.set(conversations),
      error: () => this.conversations.set([])
    });
  }

  protected openConversation(conversation: AiConversation): void {
    this.assistant.open(conversation.conversationId).subscribe({
      next: opened => {
        this.selectedConversationId.set(opened.conversationId);
        this.messages.set(opened.messages.map(message => ({
          role: message.sender === 'FARMER' ? 'farmer' as const : 'assistant' as const,
          text: message.content
        })));
      }
    });
  }

  protected deleteConversation(conversation: AiConversation): void {
    this.assistant.delete(conversation.conversationId).subscribe({
      next: () => {
        if (this.selectedConversationId() === conversation.conversationId) this.newConversation();
        this.loadConversations();
      }
    });
  }

  protected startRecording(autoSend = false): void {
    if (this.recording()) {
      this.speech.stop();
      this.recording.set(false);
      return;
    }
    this.recording.set(true);
    this.voiceStatus.set(this.t('assistant.listeningNow'));
    this.speech.start(text => {
      this.chatDraft.set(text);
      this.voiceStatus.set(this.t('assistant.voiceReady'));
      if (autoSend && text.trim()) {
        this.recording.set(false);
        this.sendMessage();
      }
    }, error => {
      this.recording.set(false);
      this.voiceStatus.set(error);
    }, () => {
      this.recording.set(false);
    });
  }

  protected startVoiceAssistant(): void {
    this.setPage('assistant');
    this.startRecording(true);
  }

  protected askAssistantDirectly(prompt: string): void {
    this.chatDraft.set(prompt);
    this.setPage('assistant');
    this.sendMessage();
  }

  protected toggleAutoSpeak(): void {
    this.autoSpeak.update(value => {
      const next = !value;
      if (!next) this.stopSpeech();
      return next;
    });
  }

  protected speakText(text: string): void {
    if (!text) return;
    this.speaking.set(true);
    this.speech.speak(text, () => this.speaking.set(false));
  }

  protected selectImage(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      this.voiceStatus.set(this.t('assistant.imageTypeError'));
      input.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      this.voiceStatus.set(this.t('assistant.imageSizeError'));
      input.value = '';
      return;
    }
    this.selectedImage.set(file);
    const reader = new FileReader();
    reader.onload = () => this.imagePreview.set(String(reader.result));
    reader.readAsDataURL(file);
  }

  protected removeSelectedImage(): void {
    this.selectedImage.set(null);
    this.imagePreview.set(null);
    this.diseaseScanReport.set(null);
  }

  protected speakLatest(): void {
    const latest = [...this.messages()].reverse().find(message => message.role === 'assistant');
    if (!latest) return;
    this.speaking.set(true);
    this.speech.speak(latest.text, () => this.speaking.set(false));
  }

  protected pauseSpeech(): void {
    this.speech.pause();
  }

  protected resumeSpeech(): void {
    this.speech.resume();
  }

  protected stopSpeech(): void {
    this.speech.stopSpeaking();
    this.speaking.set(false);
  }

  protected clearChat(): void {
    const welcome = [{
      role: 'assistant' as const,
      text: this.t('assistant.welcome')
    }];
    this.messages.set(welcome);
    this.farmerStorage.write('km-chat', welcome);
  }

  protected usePrompt(prompt: string): void {
    this.chatDraft.set(prompt);
  }

  private persistList<T extends { id: number }>(
    key: string,
    store: ReturnType<typeof signal<T[]>>,
    draft: Omit<T, 'id'> | T,
    id: number
  ): void {
    const current = store();
    const record = { ...draft, id } as T;
    const updated = current.some(item => item.id === id)
      ? current.map(item => item.id === id ? record : item)
      : [record, ...current];
    store.set(updated);
    this.farmerStorage.write(key, updated);
  }

  private async initializeApplication(): Promise<void> {
    await this.language.initialize();
    this.welcomeLanguage.set(this.language.language());
    this.showWelcomeScreen.set(true);
    if (!this.auth.token()) {
      this.isReady.set(true);
      return;
    }
    this.restoreSession();
  }

  private restoreSession(): void {
    this.auth.restoreSession().subscribe(() => {
      if (this.auth.isAuthenticated()) {
        this.loadFarmerLocalData();
        if (this.messages().length === 0) this.clearChat();
        this.loadConversations();
        this.loadHomeMarketPrices();
      } else {
        this.farms.set([]);
        this.crops.set([]);
        this.activities.set([]);
        this.messages.set([]);
        this.plantJourney.clear();
        this.showWelcomeScreen.set(true);
      }
      this.isReady.set(true);
    });
  }

  private loadFarmerLocalData(): void {
    this.farms.set(this.farmerStorage.read('km-farms', []));
    this.crops.set(this.farmerStorage.read('km-crops', []));
    this.activities.set(this.farmerStorage.read('km-activities', []));
    this.messages.set(this.farmerStorage.read('km-chat', []));
    this.expenses.set(this.farmerStorage.read('km-expenses', []));
    this.sales.set(this.farmerStorage.read('km-sales', []));
    this.profileExtras.set(this.farmerStorage.read('km-profile-extras', { soil: '', irrigation: '', waterAvailability: '' }));
    this.plantJourney.loadForCurrentFarmer();
  }

  private emptyLocation(): FarmerLocation {
    return { state: 'Gujarat', district: '', taluka: '', village: '' };
  }

  private emptyFarm(): Omit<FarmRecord, 'id'> {
    return { name: '', village: '', area: 0, unit: 'એકર', soil: '', irrigation: '', waterAvailability: '' };
  }

  private emptyCrop(): Omit<CropRecord, 'id'> {
    return {
      farmName: '',
      name: '',
      variety: '',
      sowingDate: '',
      cycleDays: 90,
      area: 1,
      areaUnit: 'એકર',
      status: 'વાવણીનું આયોજન'
    };
  }

  private emptyExpense(): Omit<ExpenseRecord, 'id'> {
    return { cropName: '', category: 'seed', amount: 0, date: this.localDateString(), note: '' };
  }

  private emptySale(): Omit<SaleRecord, 'id'> {
    return { cropName: '', quantityQuintals: 0, income: 0, isEstimated: false, date: this.localDateString() };
  }

  private emptyActivity(): Omit<ActivityRecord, 'id'> {
    return { cropName: '', type: 'સિંચાઈ', date: this.localDateString(), description: '' };
  }

  private localDateString(date = new Date()): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  private emptyFarmer(): FarmerDraft {
    return {
      fullName: '', mobileNumber: '', email: '', password: '',
      village: '', taluka: '', district: '', state: 'Gujarat'
    };
  }
}