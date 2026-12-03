import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LucideArrowLeft,
  LucideCheck,
  LucideClock,
  LucideMapPin,
  LucideNavigation,
  LucidePhone,
  LucidePlus,
  LucideShieldCheck,
  LucideStar,
  LucideTrash,
  LucideVolume2,
  LucideX
} from '@lucide/angular';
import { SpeechService } from '../../core/assistant/speech.service';
import { LanguageService } from '../../core/i18n/language.service';
import {
  TRACTOR_IMPLEMENTS,
  TractorBooking,
  TractorBookingService,
  TractorImplementType,
  TractorListing
} from '../../core/tractor/tractor-booking.service';

interface FarmSummary {
  id: number;
  name: string;
  village: string;
  area: number;
  unit: string;
}

@Component({
  selector: 'app-tractor-booking',
  imports: [
    FormsModule,
    LucideArrowLeft,
    LucideCheck,
    LucideClock,
    LucideMapPin,
    LucideNavigation,
    LucidePhone,
    LucidePlus,
    LucideShieldCheck,
    LucideStar,
    LucideTrash,
    LucideVolume2,
    LucideX
  ],
  template: `
    <section class="tb-page">
      <!-- Top Header -->
      <header class="tb-header">
        <div>
          <p class="eyebrow">{{ txt('રાપિડો જેવું સ્માર્ટ ટ્રેક્ટર બુકિંગ', 'रैपिडो जैसा स्मार्ट ट्रैक्टर बुकिंग', 'RAPIDO-STYLE TRACTOR BOOKING') }}</p>
          <h1>🚜 {{ txt('ટ્રેક્ટર બુકિંગ અને ડ્રાઇવર પાર્ટનર', 'ट्रैक्टर बुकिंग और ड्राइवर पार्टनर', 'Book Tractor & Owner Partner') }}</h1>
        </div>
        <button type="button" class="button button-quiet" (click)="backHome.emit()">
          <svg lucideArrowLeft [size]="16"></svg> {{ txt('પાછા જાઓ', 'वापस जाएँ', 'Back') }}
        </button>
      </header>

      <!-- Mode Switcher (Rider vs Captain/Owner vs History) -->
      <nav class="tb-mode-tabs" role="tablist">
        <button type="button" [class.active]="mode() === 'book'" (click)="mode.set('book')">
          🚜 {{ txt('ટ્રેક્ટર બુક કરો', 'ट्रैक्टर बुक करें', 'Book Tractor') }}
          @if (tractorService.activeBooking()) {
            <span class="tb-live-dot">LIVE</span>
          }
        </button>
        <button type="button" [class.active]="mode() === 'owner'" (click)="mode.set('owner')">
          🔑 {{ txt('મારું ટ્રેક્ટર / ડ્રાઇવર', 'मेरा ट्रैक्टर / ड्राइवर', 'Own Tractor / Driver') }}
          @if (tractorService.pendingRequests().length > 0) {
            <span class="tb-badge">{{ tractorService.pendingRequests().length }}</span>
          }
        </button>
        <button type="button" [class.active]="mode() === 'history'" (click)="mode.set('history')">
          📋 {{ txt('બુકિંગ ઇતિહાસ', 'बुकिंग इतिहास', 'My Bookings') }}
          @if (tractorService.historyBookings().length > 0) {
            <span class="tb-badge tb-badge-muted">{{ tractorService.historyBookings().length }}</span>
          }
        </button>
      </nav>

      @if (toastMessage()) {
        <div class="tb-toast"><svg lucideCheck [size]="16"></svg> {{ toastMessage() }}</div>
      }

      <!-- ========================================================= -->
      <!-- MODE 1: BOOK TRACTOR (RAPIDO RIDER FLOW + LIVE MAP)       -->
      <!-- ========================================================= -->
      @if (mode() === 'book') {
        <div class="tb-rider-layout">
          <!-- Interactive Rapido-Style Live Map -->
          <section class="tb-map-card">
            <div class="tb-map-topbar">
              <span class="tb-map-pill">
                <svg lucideNavigation [size]="14"></svg>
                @if (tractorService.activeBooking(); as active) {
                  @if (active.status === 'searching') {
                    {{ txt('નજીકના ટ્રેક્ટર શોધી રહ્યા છીએ...', 'नज़दीकी ट्रैक्टर खोज रहे हैं...', 'Searching nearby tractors...') }}
                  } @else if (active.status === 'accepted') {
                    {{ txt('લાઇવ ટ્રેકિંગ:', 'लाइव ट्रैकिंग:', 'Live Tracking:') }} {{ active.etaMinutes }} {{ txt('મિનિટ', 'मिनट', 'min') }} • {{ active.distanceKm }} km
                  } @else if (active.status === 'arrived') {
                    {{ txt('ટ્રેક્ટર ખેતર પર પહોંચી ગયું છે!', 'ट्रैक्टर खेत पर पहुँच गया है!', 'Tractor Arrived at Farm!') }}
                  } @else {
                    {{ txt('ખેતરમાં કામ ચાલુ છે', 'खेत में काम जारी है', 'Work in Progress') }}
                  }
                } @else {
                  {{ tractorService.onlineTractors().length }} {{ txt('ટ્રેક્ટર નજીકમાં ઓનલાઇન', 'ट्रैक्टर नज़दीक ऑनलाइन', 'Tractors Online Nearby') }}
                }
              </span>
              <button type="button" class="tb-voice-btn" (click)="speakBookingGuide()">
                <svg lucideVolume2 [size]="15"></svg> {{ txt('સાંભળો', 'सुनें', 'Voice') }}
              </button>
            </div>

            <!-- Vector Farm & Road Live Map -->
            <div class="tb-map-canvas" role="img" [attr.aria-label]="txt('લાઇવ ટ્રેક્ટર મેપ', 'लाइव ट्रैक्टर मैप', 'Live Tractor Map')">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="tb-map-svg">
                <!-- Farm fields background -->
                <rect x="0" y="0" width="100" height="100" fill="#e8f5e9" />
                <rect x="4" y="6" width="38" height="36" rx="3" fill="#dcedc8" stroke="#c5e1a5" stroke-width="0.6" />
                <rect x="58" y="6" width="38" height="34" rx="3" fill="#d7ccc8" fill-opacity="0.35" stroke="#c5e1a5" stroke-width="0.6" />
                <rect x="4" y="58" width="36" height="36" rx="3" fill="#c8e6c9" stroke="#a5d6a7" stroke-width="0.6" />
                <rect x="60" y="58" width="36" height="36" rx="3" fill="#dcedc8" stroke="#c5e1a5" stroke-width="0.6" />

                <!-- Village Roads -->
                <path d="M0 52 L100 52" stroke="#ffffff" stroke-width="4.5" />
                <path d="M0 52 L100 52" stroke="#cbd5e1" stroke-width="0.6" stroke-dasharray="2 2" />
                <path d="M50 0 L50 100" stroke="#ffffff" stroke-width="4" />
                <path d="M50 0 L50 100" stroke="#cbd5e1" stroke-width="0.6" stroke-dasharray="2 2" />
                <path d="M12 12 Q45 45 52 52 T90 88" fill="none" stroke="#f8fafc" stroke-width="2.6" />

                <!-- Active Route Line when driver is coming -->
                @if (tractorService.activeBooking(); as active) {
                  @if (active.status === 'accepted' || active.status === 'arrived') {
                    <line
                      [attr.x1]="active.driverX"
                      [attr.y1]="active.driverY"
                      [attr.x2]="active.pickupX"
                      [attr.y2]="active.pickupY"
                      stroke="#16a34a"
                      stroke-width="1.6"
                      stroke-dasharray="2.4 1.6"
                    />
                  }
                }
              </svg>

              <!-- Pickup Farm Marker -->
              <div class="tb-pin tb-pin-pickup"
                   [style.left.%]="tractorService.activeBooking()?.pickupX ?? 52"
                   [style.top.%]="tractorService.activeBooking()?.pickupY ?? 52">
                <span class="tb-pulse-ring"></span>
                <span class="tb-pin-dot">📍</span>
                <span class="tb-pin-label">{{ pickupFarmLabel() }}</span>
              </div>

              <!-- Active Moving Driver Marker OR Nearby Available Tractors -->
              @if (tractorService.activeBooking(); as active) {
                @if (active.status !== 'searching') {
                  <div class="tb-pin tb-pin-driver"
                       [style.left.%]="active.driverX"
                       [style.top.%]="active.driverY">
                    <span class="tb-driver-badge">🚜 {{ active.etaMinutes > 0 ? active.etaMinutes + 'm' : '✓' }}</span>
                    <span class="tb-pin-label tb-pin-label-dark">{{ active.driverName }}</span>
                  </div>
                } @else {
                  <div class="tb-radar-overlay">
                    <div class="tb-radar-circle"></div>
                    <span>{{ txt('નજીકના ડ્રાઇવરને વિનંતી મોકલી છે...', 'नज़दीकी ड्राइवर को अनुरोध भेजा है...', 'Sending request to nearby drivers...') }}</span>
                  </div>
                }
              } @else {
                @for (tr of tractorService.onlineTractors(); track tr.id) {
                  <button type="button"
                          class="tb-pin tb-pin-nearby"
                          [class.selected]="selectedTractorId() === tr.id"
                          [style.left.%]="tr.mapX"
                          [style.top.%]="tr.mapY"
                          (click)="selectTractor(tr)">
                    <span class="tb-tractor-chip">🚜 {{ tr.etaMinutes }}m</span>
                    <span class="tb-pin-label">₹{{ tr.ratePerHour }}/hr</span>
                  </button>
                }
              }
            </div>

            <!-- Selected Tractor Preview Strip (when browsing) -->
            @if (!tractorService.activeBooking() && selectedTractor(); as sel) {
              <div class="tb-selected-preview">
                <div>
                  <strong>🚜 {{ sel.model }} ({{ sel.hp }} HP)</strong>
                  <small>{{ sel.ownerName }} • {{ sel.village }} • ⭐ {{ sel.rating }} ({{ sel.totalTrips }} {{ txt('ટ્રિપ', 'ट्रिप', 'trips') }})</small>
                </div>
                <div class="tb-preview-right">
                  <strong>₹{{ sel.ratePerHour }}/{{ txt('કલાક', 'घंटा', 'hr') }}</strong>
                  <button type="button" class="tb-clear-link" (click)="selectedTractorId.set(null)">
                    {{ txt('ઓટો પસંદ', 'ऑटो चुनें', 'Auto-Match') }}
                  </button>
                </div>
              </div>
            }
          </section>

          <!-- Right Column: Booking Form OR Active Ride Live Card -->
          <section class="tb-panel-card">
            @if (pendingRatingBooking(); as unrated) {
              <!-- Post-Trip Rating Card -->
              <div class="tb-rating-card">
                <div class="tb-done-icon">✅</div>
                <h2>{{ txt('કામ પૂર્ણ થયું! ડ્રાઇવરને રેટિંગ આપો', 'काम पूरा हुआ! ड्राइवर को रेटिंग दें', 'Work Completed! Rate Your Driver') }}</h2>
                <p>{{ unrated.driverName }} • {{ unrated.tractorModel }} • ₹{{ unrated.estimatedFare }}</p>

                <div class="tb-stars-row">
                  @for (star of [1, 2, 3, 4, 5]; track star) {
                    <button type="button" class="tb-star-btn" [class.filled]="ratingStars() >= star" (click)="ratingStars.set(star)">
                      <svg lucideStar [size]="24"></svg>
                    </button>
                  }
                </div>
                <input type="text"
                       class="tb-input"
                       [(ngModel)]="ratingFeedback"
                       name="ratingFeedback"
                       [placeholder]="txt('તમારો અનુભવ લખો (વૈकल्पिक)...', 'अपना अनुभव लिखें (वैकल्पिक)...', 'Write feedback (optional)...')" />
                <button type="button" class="button button-primary tb-full-btn" (click)="submitRating(unrated.id)">
                  <svg lucideCheck [size]="17"></svg> {{ txt('રેટિંગ સબમિટ કરો', 'रेटिंग सबमिट करें', 'Submit Rating') }}
                </button>
              </div>
            } @else if (tractorService.activeBooking(); as active) {
              <!-- ACTIVE RIDE TRACKING CARD (RAPIDO STYLE) -->
              <div class="tb-live-card">
                <div class="tb-status-header">
                  <span class="tb-status-pill" [attr.data-status]="active.status">
                    @if (active.status === 'searching') { ⏳ {{ txt('ટ્રેક્ટર શોધી રહ્યા છીએ', 'ट्रैक्टर खोज रहे हैं', 'Finding Tractor') }} }
                    @else if (active.status === 'accepted') { 🚜 {{ txt('ડ્રાઇવર રસ્તામાં છે', 'ड्राइवर रास्ते में है', 'Driver On The Way') }} }
                    @else if (active.status === 'arrived') { 📍 {{ txt('ખેતર પર પહોંચી ગયા', 'खेत पर पहुँच गए', 'Arrived at Farm') }} }
                    @else { ⚙️ {{ txt('કામ ચાલુ છે', 'काम जारी है', 'Work In Progress') }} }
                  </span>
                  <strong class="tb-fare-pill">₹{{ active.estimatedFare }}</strong>
                </div>

                <!-- 4-Step Progress Bar -->
                <div class="tb-stepper">
                  <div class="tb-step" [class.done]="true"><span>1</span><small>{{ txt('બુક', 'बुक', 'Booked') }}</small></div>
                  <div class="tb-step" [class.done]="active.status !== 'searching'"><span>2</span><small>{{ txt('રસ્તામાં', 'रास्ते में', 'On Way') }}</small></div>
                  <div class="tb-step" [class.done]="active.status === 'arrived' || active.status === 'in_progress'"><span>3</span><small>{{ txt('પહોંચ્યા', 'पहुँचे', 'Arrived') }}</small></div>
                  <div class="tb-step" [class.done]="active.status === 'in_progress'"><span>4</span><small>{{ txt('કામ ચાલુ', 'काम जारी', 'Working') }}</small></div>
                </div>

                @if (active.status === 'searching') {
                  <div class="tb-searching-box">
                    <div class="tb-spinner"></div>
                    <h3>{{ txt('તમારા ગામના ટ્રેક્ટર ડ્રાઇવરને વિનંતી મોકલી છે...', 'आपके गाँव के ट्रैक्टर ड्राइवर को अनुरोध भेजा है...', 'Broadcasting request to nearby tractor owners...') }}</h3>
                    <p>{{ active.farmName }} ({{ active.village }}) • {{ implementLabel(active.implement) }} • {{ active.hours }} {{ txt('કલાક', 'घंटे', 'hrs') }}</p>
                    <div class="tb-demo-actions">
                      <button type="button" class="button button-primary" (click)="simulateAcceptNow(active.id)">
                        ⚡ {{ txt('ડ્રાઇવર એક્સેપ્ટ (ડેમો)', 'ड्राइवर स्वीकारें (डेमो)', 'Simulate Driver Accept') }}
                      </button>
                      <button type="button" class="button button-quiet" (click)="tractorService.cancelBooking(active.id)">
                        <svg lucideX [size]="15"></svg> {{ txt('રદ કરો', 'रद्द करें', 'Cancel') }}
                      </button>
                    </div>
                  </div>
                } @else {
                  <!-- Driver Info + 4-Digit PIN (Just like Rapido) -->
                  <div class="tb-driver-card">
                    <div class="tb-driver-avatar">{{ active.driverName.charAt(0) }}</div>
                    <div class="tb-driver-meta">
                      <strong>{{ active.driverName }}</strong>
                      <small>{{ active.tractorModel }}</small>
                      <span class="tb-plate">{{ active.plateNumber }} • ⭐ {{ active.driverRating }}</span>
                    </div>
                    <a class="tb-call-btn" [href]="'tel:' + active.driverPhone" [attr.aria-label]="txt('ડ્રાઇવરને ફોન કરો', 'ड्राइवर को कॉल करें', 'Call Driver')">
                      <svg lucidePhone [size]="18"></svg>
                    </a>
                  </div>

                  <!-- 4-Digit Rapido-Style Start Work PIN -->
                  <div class="tb-pin-box">
                    <div>
                      <small>{{ txt('કામ શરૂ કરવાનો 4-અંકનો PIN (ડ્રાઇવરને આપો)', 'काम शुरू करने का 4-अंकों का PIN (ड्राइवर को दें)', 'Share 4-Digit PIN to Start Work') }}</small>
                      <strong>{{ active.pin }}</strong>
                    </div>
                    <span class="tb-pin-shield"><svg lucideShieldCheck [size]="22"></svg></span>
                  </div>

                  <div class="tb-trip-summary">
                    <div><span>{{ txt('ખેતર:', 'खेत:', 'Farm:') }}</span><strong>{{ active.farmName }}, {{ active.village }}</strong></div>
                    <div><span>{{ txt('સાધન:', 'उपकरण:', 'Implement:') }}</span><strong>{{ implementLabel(active.implement) }}</strong></div>
                    <div><span>{{ txt('સમય / વિસ્તાર:', 'समय / क्षेत्र:', 'Duration / Area:') }}</span><strong>{{ active.hours }} {{ txt('કલાક', 'घंटे', 'hrs') }} • {{ active.acres }} {{ txt('એકર', 'एकड़', 'acre') }}</strong></div>
                    @if (active.status === 'accepted') {
                      <div><span>{{ txt('પહોંચવાનો સમય:', 'पहुँचने का समय:', 'Driver ETA:') }}</span><strong>{{ active.etaMinutes }} {{ txt('મિનિટ', 'मिनट', 'min') }} ({{ active.distanceKm }} km)</strong></div>
                    }
                  </div>

                  <div class="tb-live-footer">
                    @if (active.status === 'accepted') {
                      <button type="button" class="button button-outline" (click)="tractorService.markArrived(active.id)">
                        📍 {{ txt('પહોંચી ગયા (ડેમો)', 'पहुँच गए (डेमो)', 'Mark Arrived') }}
                      </button>
                      <button type="button" class="button button-quiet" (click)="tractorService.cancelBooking(active.id)">
                        <svg lucideX [size]="15"></svg> {{ txt('રદ કરો', 'रद्द करें', 'Cancel') }}
                      </button>
                    } @else if (active.status === 'arrived') {
                      <button type="button" class="button button-primary tb-full-btn" (click)="tractorService.startWork(active.id, active.pin)">
                        ⚙️ {{ txt('PIN ચકાસી કામ શરૂ કરો', 'PIN से काम शुरू करें', 'Verify PIN & Start Work') }}
                      </button>
                    } @else if (active.status === 'in_progress') {
                      <button type="button" class="button button-primary tb-full-btn" (click)="tractorService.completeWork(active.id)">
                        <svg lucideCheck [size]="17"></svg> {{ txt('કામ પૂર્ણ કરો અને ₹ બિલ બનાવો', 'काम पूरा करें व बिल देखें', 'Complete Work & Pay ₹' + active.estimatedFare) }}
                      </button>
                    }
                  </div>
                }
              </div>
            } @else {
              <!-- BOOKING FORM (RAPIDO RIDE REQUEST) -->
              <div class="tb-form-card">
                <h2>🚜 {{ txt('નવું ટ્રેક્ટર બુક કરો', 'नया ट्रैक्टर बुक करें', 'Book a Tractor Now') }}</h2>

                <!-- Pickup Farm & Village -->
                <div class="tb-field-group">
                  <label class="tb-field">
                    <span><svg lucideMapPin [size]="14"></svg> {{ txt('ખેતર પસંદ કરો', 'खेत चुनें', 'Pickup Farm') }}</span>
                    @if (existingFarms().length > 0) {
                      <select [ngModel]="selectedFarmName()" (ngModelChange)="onSelectFarm($event)" name="tbFarmSelect">
                        @for (f of existingFarms(); track f.id) {
                          <option [value]="f.name">{{ f.name }} ({{ f.village }} • {{ f.area }} {{ f.unit }})</option>
                        }
                        <option value="__custom__">{{ txt('અન્ય ખેતર / ગામ લખો...', 'अन्य खेत / गाँव लिखें...', 'Other Farm / Village...') }}</option>
                      </select>
                    } @else {
                      <input type="text" [(ngModel)]="customFarmName" name="tbFarmName" [placeholder]="txt('દા.ત. વાડી નં. ૧', 'जैसे खेत नं. 1', 'e.g. North Farm')" />
                    }
                  </label>

                  @if (existingFarms().length > 0 && selectedFarmName() === '__custom__') {
                    <label class="tb-field">
                      <span>{{ txt('ખેતરનું નામ', 'खेत का नाम', 'Farm Name') }}</span>
                      <input type="text" [(ngModel)]="customFarmName" name="tbCustomFarm" [placeholder]="txt('દા.ત. સીમ વાળું ખેતર', 'जैसे मुख्य खेत', 'Farm name')" />
                    </label>
                  }

                  <label class="tb-field">
                    <span>{{ txt('ગામ / લોકેશન', 'गाँव / लोकेशन', 'Village / Location') }}</span>
                    <input type="text" [(ngModel)]="pickupVillage" name="tbVillage" [placeholder]="txt('ગામનું નામ', 'गाँव का नाम', 'Village name')" />
                  </label>
                </div>

                <!-- Implement Selector (Like Rapido Vehicle Types) -->
                <div class="tb-impl-section">
                  <span class="tb-section-label">{{ txt('કામનો પ્રકાર / સાધન પસંદ કરો:', 'काम का प्रकार / उपकरण चुनें:', 'Select Work / Implement:') }}</span>
                  <div class="tb-impl-grid">
                    @for (impl of implementsList; track impl.type) {
                      <button type="button"
                              class="tb-impl-chip"
                              [class.active]="selectedImplement() === impl.type"
                              (click)="selectedImplement.set(impl.type)">
                        <span class="tb-impl-icon">{{ impl.icon }}</span>
                        <strong>{{ txt(impl.gu, impl.hi, impl.en) }}</strong>
                        <small>₹{{ impl.defaultRatePerHour }}/{{ txt('કલાક', 'घंटा', 'hr') }}</small>
                      </button>
                    }
                  </div>
                </div>

                <!-- Hours & Acres -->
                <div class="tb-two-col">
                  <label class="tb-field">
                    <span><svg lucideClock [size]="14"></svg> {{ txt('અંદાજિત કલાક', 'अनुमानित घंटे', 'Estimated Hours') }}</span>
                    <input type="number" min="1" max="24" [ngModel]="hours()" (ngModelChange)="hours.set(+$event || 1)" name="tbHours" />
                  </label>
                  <label class="tb-field">
                    <span>🌾 {{ txt('જમીન (એકર)', 'ज़मीन (एकड़)', 'Area (Acres)') }}</span>
                    <input type="number" min="0.5" max="100" step="0.5" [ngModel]="acres()" (ngModelChange)="acres.set(+$event || 1)" name="tbAcres" />
                  </label>
                </div>

                <!-- Transparent Fare Estimate Box -->
                <div class="tb-fare-box">
                  <div>
                    <small>{{ txt('અંદાજિત ભાડું (પારદર્શક દર)', 'अनुमानित किराया (पारदर्शी दर)', 'Estimated Fare (Transparent Rate)') }}</small>
                    <strong>₹{{ estimatedFare() }}</strong>
                  </div>
                  <span class="tb-fare-note">
                    @if (selectedTractor(); as sel) {
                      {{ sel.model }}
                    } @else {
                      {{ txt('નજીકનું ઓનલાઇન ટ્રેક્ટર', 'नज़दीकी ऑनलाइन ट्रैक्टर', 'Nearest Online Tractor') }}
                    }
                  </span>
                </div>

                <button type="button" class="button button-primary tb-full-btn tb-book-cta" (click)="bookTractor()">
                  🚜 {{ txt('ટ્રેક્ટર બુક કરો', 'ट्रैक्टर बुक करें', 'Book Tractor Now') }} • ₹{{ estimatedFare() }}
                </button>
              </div>
            }
          </section>
        </div>
      }

      <!-- ========================================================= -->
      <!-- MODE 2: OWN TRACTOR / DRIVER PARTNER CONSOLE (CAPTAIN)    -->
      <!-- ========================================================= -->
      @if (mode() === 'owner') {
        <div class="tb-owner-layout">
          <!-- How Owner/Driver Mode Works Banner -->
          <section class="tb-guide-banner">
            <h2>🔑 {{ txt('તમારું પોતાનું ટ્રેક્ટર રજીસ્ટર કરો અને ભાડાથી કમાણી કરો', 'अपना ट्रैक्टर रजिस्टर करें और किराए से कमाई करें', 'Register Your Own Tractor & Earn Like Rapido Captain') }}</h2>
            <div class="tb-guide-steps">
              <div><strong>1. {{ txt('ટ્રેક્ટર ઉમેરો', 'ट्रैक्टर जोड़ें', 'Register') }}</strong><span>{{ txt('મોડેલ, HP, નંબર અને પ્રતિ કલાક દર ઉમેરો.', 'मॉडल, HP, नंबर और प्रति घंटा दर जोड़ें।', 'Add tractor model, HP, plate & hourly rate.') }}</span></div>
              <div><strong>2. {{ txt('ઓનલાઇન રહો', 'ऑनलाइन रहें', 'Go Online') }}</strong><span>{{ txt('જ્યારે કામ માટે તૈયાર હોવ ત્યારે Duty ON કરો.', 'जब काम के लिए तैयार हों तब Duty ON करें।', 'Toggle Duty ON so nearby farmers can see you.') }}</span></div>
              <div><strong>3. {{ txt('રિક્વેસ્ટ સ્વીકારો', 'रिक्वेस्ट स्वीकारें', 'Accept & Earn') }}</strong><span>{{ txt('ખેતર પર જઈ 4-અંકનો PIN નાખી કામ શરૂ કરો.', 'खेत पर जाकर 4-अंकों का PIN डालकर काम शुरू करें।', 'Arrive at farm, verify 4-digit PIN & earn.') }}</span></div>
            </div>
          </section>

          <div class="tb-owner-grid">
            <!-- Left: Register Tractor Form & My Tractors -->
            <section class="tb-panel-card">
              <div class="tb-owner-stats">
                <div class="tb-stat-box">
                  <small>{{ txt('મારા ટ્રેક્ટર', 'मेरे ट्रैक्टर', 'My Tractors') }}</small>
                  <strong>{{ tractorService.myTractors().length }}</strong>
                </div>
                <div class="tb-stat-box">
                  <small>{{ txt('આજની કમાણી', 'आज की कमाई', 'Earnings') }}</small>
                  <strong>₹{{ tractorService.ownerEarningsToday() }}</strong>
                </div>
              </div>

              <!-- My Registered Tractors -->
              @if (tractorService.myTractors().length > 0) {
                <h3 class="tb-subhead">🚜 {{ txt('મારા રજીસ્ટર ટ્રેક્ટર', 'मेरे रजिस्टर्ड ट्रैक्टर', 'My Registered Tractors') }}</h3>
                <div class="tb-my-tractors">
                  @for (tr of tractorService.myTractors(); track tr.id) {
                    <div class="tb-tractor-row">
                      <div>
                        <strong>{{ tr.model }} ({{ tr.hp }} HP)</strong>
                        <small>{{ tr.plateNumber }} • {{ tr.village }} • ₹{{ tr.ratePerHour }}/hr</small>
                      </div>
                      <div class="tb-row-actions">
                        <button type="button"
                                class="tb-duty-toggle"
                                [class.online]="tr.online"
                                (click)="tractorService.toggleTractorOnline(tr.id)">
                          {{ tr.online ? txt('🟢 ઓનલાઇન', '🟢 ऑनलाइन', '🟢 Online') : txt('⚪ ઓફલાઇન', '⚪ ऑफलाइन', '⚪ Offline') }}
                        </button>
                        <button type="button" class="icon-button" (click)="tractorService.deleteTractor(tr.id)" [attr.aria-label]="txt('દૂર કરો', 'हटाएं', 'Delete')">
                          <svg lucideTrash [size]="15"></svg>
                        </button>
                      </div>
                    </div>
                  }
                </div>
              }

              <!-- Register New Tractor Form -->
              <h3 class="tb-subhead"><svg lucidePlus [size]="16"></svg> {{ txt('નવું ટ્રેક્ટર રજીસ્ટર કરો', 'नया ट्रैक्टर रजिस्टर करें', 'Register Your Tractor') }}</h3>
              <form class="tb-reg-form" (ngSubmit)="submitTractorRegistration()">
                <div class="tb-two-col">
                  <label class="tb-field">
                    <span>{{ txt('માલિક / ડ્રાઇવરનું નામ', 'मालिक / ड्राइवर का नाम', 'Owner / Driver Name') }}</span>
                    <input type="text" [(ngModel)]="regOwnerName" name="regOwnerName" required [placeholder]="txt('પૂરું નામ', 'पूरा नाम', 'Full Name')" />
                  </label>
                  <label class="tb-field">
                    <span>{{ txt('મોબાઇલ નંબર', 'मोबाइल नंबर', 'Mobile Number') }}</span>
                    <input type="tel" [(ngModel)]="regPhone" name="regPhone" required placeholder="98XXXXXXXX" />
                  </label>
                </div>

                <div class="tb-two-col">
                  <label class="tb-field">
                    <span>{{ txt('ટ્રેક્ટર મોડેલ', 'ट्रैक्टर मॉडल', 'Tractor Model') }}</span>
                    <input type="text" [(ngModel)]="regModel" name="regModel" required placeholder="Mahindra 575 DI / Swaraj 744" />
                  </label>
                  <label class="tb-field">
                    <span>{{ txt('હોર્સપાવર (HP)', 'हॉर्सपावर (HP)', 'Horsepower (HP)') }}</span>
                    <input type="number" min="20" max="120" [(ngModel)]="regHp" name="regHp" required />
                  </label>
                </div>

                <div class="tb-two-col">
                  <label class="tb-field">
                    <span>{{ txt('નંબર પ્લેટ', 'नंबर प्लेट', 'Plate Number') }}</span>
                    <input type="text" [(ngModel)]="regPlate" name="regPlate" required placeholder="GJ-03-TR-1234" />
                  </label>
                  <label class="tb-field">
                    <span>{{ txt('ગામ / વિસ્તાર', 'गाँव / क्षेत्र', 'Village / Service Area') }}</span>
                    <input type="text" [(ngModel)]="regVillage" name="regVillage" required [placeholder]="txt('ગામનું નામ', 'गाँव का नाम', 'Village')" />
                  </label>
                </div>

                <div class="tb-two-col">
                  <label class="tb-field">
                    <span>{{ txt('પ્રતિ કલાક દર (₹)', 'प्रति घंटा दर (₹)', 'Rate per Hour (₹)') }}</span>
                    <input type="number" min="300" step="50" [(ngModel)]="regRateHour" name="regRateHour" required />
                  </label>
                  <label class="tb-field">
                    <span>{{ txt('પ્રતિ એકર દર (₹)', 'प्रति एकड़ दर (₹)', 'Rate per Acre (₹)') }}</span>
                    <input type="number" min="300" step="50" [(ngModel)]="regRateAcre" name="regRateAcre" required />
                  </label>
                </div>

                <div class="tb-impl-section">
                  <span class="tb-section-label">{{ txt('તમારી પાસે કયા સાધનો છે?', 'आपके पास कौन-से उपकरण हैं?', 'Available Implements:') }}</span>
                  <div class="tb-impl-checks">
                    @for (impl of implementsList; track impl.type) {
                      <button type="button"
                              class="tb-check-pill"
                              [class.checked]="regImplements().includes(impl.type)"
                              (click)="toggleRegImplement(impl.type)">
                        {{ impl.icon }} {{ txt(impl.gu, impl.hi, impl.en) }}
                      </button>
                    }
                  </div>
                </div>

                <button type="submit" class="button button-primary tb-full-btn">
                  <svg lucideCheck [size]="16"></svg> {{ txt('ટ્રેક્ટર રજીસ્ટર કરો અને ઓનલાઇન થાઓ', 'ट्रैक्टर रजिस्टर करें व ऑनलाइन हों', 'Register Tractor & Go Online') }}
                </button>
              </form>
            </section>

            <!-- Right: Driver Live Navigation Map, Requests & Job Control -->
            <section class="tb-panel-card">
              <h3 class="tb-subhead">📍 {{ txt('ડ્રાઇવર લાઇવ ટ્રેકિંગ અને આવતી રિક્વેસ્ટ', 'ड्राइवर लाइव ट्रैकिंग व आने वाली रिक्वेस्ट', 'Driver Live Tracking & Incoming Requests') }}</h3>

              @if (tractorService.activeBooking(); as active) {
                @if (active.status !== 'searching') {
                  <!-- Driver-Side Synchronized Live Navigation Map -->
                  <div class="tb-map-topbar" style="margin-bottom:0.5rem;">
                    <span class="tb-map-pill">
                      <svg lucideNavigation [size]="14"></svg>
                      @if (active.status === 'accepted') {
                        {{ txt('ખેતર તરફ રસ્તો:', 'खेत की ओर रास्ता:', 'Route to Farm:') }} {{ active.etaMinutes }} {{ txt('મિનિટ', 'मिनट', 'min') }} • {{ active.distanceKm }} km
                      } @else if (active.status === 'arrived') {
                        {{ txt('તમે ખેતર પર પહોંચી ગયા છો — PIN લો', 'आप खेत पर पहुँच गए — PIN दर्ज करें', 'Arrived at Farm — Enter PIN') }}
                      } @else {
                        {{ txt('કામ ચાલુ છે', 'काम जारी है', 'Work in Progress') }}
                      }
                    </span>
                    <a class="tb-call-btn" style="width:34px;height:34px;" [href]="'tel:' + active.farmerPhone" [attr.aria-label]="txt('ખેડૂતને ફોન કરો', 'किसान को कॉल करें', 'Call Farmer')">
                      <svg lucidePhone [size]="15"></svg>
                    </a>
                  </div>

                  <div class="tb-map-canvas" style="height:220px;margin-bottom:0.85rem;" role="img" [attr.aria-label]="txt('ડ્રાઇવર લાઇવ મેપ', 'ड्राइवर लाइव मैप', 'Driver Live Map')">
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="tb-map-svg">
                      <rect x="0" y="0" width="100" height="100" fill="#e8f5e9" />
                      <rect x="4" y="6" width="38" height="36" rx="3" fill="#dcedc8" stroke="#c5e1a5" stroke-width="0.6" />
                      <rect x="58" y="6" width="38" height="34" rx="3" fill="#d7ccc8" fill-opacity="0.35" stroke="#c5e1a5" stroke-width="0.6" />
                      <rect x="4" y="58" width="36" height="36" rx="3" fill="#c8e6c9" stroke="#a5d6a7" stroke-width="0.6" />
                      <rect x="60" y="58" width="36" height="36" rx="3" fill="#dcedc8" stroke="#c5e1a5" stroke-width="0.6" />
                      <path d="M0 52 L100 52" stroke="#ffffff" stroke-width="4.5" />
                      <path d="M50 0 L50 100" stroke="#ffffff" stroke-width="4" />
                      @if (active.status === 'accepted' || active.status === 'arrived') {
                        <line
                          [attr.x1]="active.driverX"
                          [attr.y1]="active.driverY"
                          [attr.x2]="active.pickupX"
                          [attr.y2]="active.pickupY"
                          stroke="#16a34a"
                          stroke-width="1.8"
                          stroke-dasharray="2.4 1.6"
                        />
                      }
                    </svg>
                    <div class="tb-pin tb-pin-pickup" [style.left.%]="active.pickupX" [style.top.%]="active.pickupY">
                      <span class="tb-pulse-ring"></span>
                      <span class="tb-pin-dot">📍</span>
                      <span class="tb-pin-label">{{ active.farmName }}</span>
                    </div>
                    <div class="tb-pin tb-pin-driver" [style.left.%]="active.driverX" [style.top.%]="active.driverY">
                      <span class="tb-driver-badge">🚜 {{ active.etaMinutes > 0 ? active.etaMinutes + 'm' : '✓' }}</span>
                      <span class="tb-pin-label tb-pin-label-dark">{{ txt('તમે (ડ્રાઇવર)', 'आप (ड्राइवर)', 'You (Driver)') }}</span>
                    </div>
                  </div>

                  <div class="tb-captain-job">
                    <div class="tb-status-header">
                      <strong>{{ txt('ખેડૂત:', 'किसान:', 'Farmer:') }} {{ active.farmerName }}</strong>
                      <strong class="tb-fare-pill">₹{{ active.estimatedFare }}</strong>
                    </div>
                    <p>{{ active.farmName }}, {{ active.village }} • {{ implementLabel(active.implement) }} ({{ active.hours }} hrs • {{ active.acres }} acre)</p>

                    @if (active.status === 'accepted') {
                      <button type="button" class="button button-primary tb-full-btn" (click)="tractorService.markArrived(active.id)">
                        📍 {{ txt('ખેતર પર પહોંચ્યા (Mark Arrived)', 'खेत पर पहुँचे (Mark Arrived)', 'Mark Arrived at Farm') }}
                      </button>
                    } @else if (active.status === 'arrived') {
                      <div class="tb-pin-verify">
                        <input type="text"
                               maxlength="4"
                               [(ngModel)]="driverPinInput"
                               name="driverPinInput"
                               [placeholder]="txt('ખેડૂતનો 4-અંકનો PIN નાખો (' + active.pin + ')', 'किसान का 4-अंकों का PIN डालें (' + active.pin + ')', 'Enter 4-digit PIN (' + active.pin + ')')" />
                        <button type="button" class="button button-primary" (click)="verifyAndStart(active)">
                          ⚙️ {{ txt('કામ શરૂ કરો', 'काम शुरू करें', 'Start Work') }}
                        </button>
                      </div>
                      @if (pinError()) {
                        <small class="tb-pin-err">{{ pinError() }}</small>
                      }
                    } @else if (active.status === 'in_progress') {
                      <button type="button" class="button button-primary tb-full-btn" (click)="tractorService.completeWork(active.id)">
                        ✅ {{ txt('કામ પૂર્ણ થયું — ₹' + active.estimatedFare + ' મેળવો', 'काम पूरा — ₹' + active.estimatedFare + ' प्राप्त करें', 'Complete Work & Collect ₹' + active.estimatedFare) }}
                      </button>
                    }
                  </div>
                }
              }

              @if (tractorService.pendingRequests().length === 0) {
                <div class="tb-empty-box">
                  <span>🚜</span>
                  <p>{{ txt('હાલમાં કોઈ નવી પેન્ડિંગ રિક્વેસ્ટ નથી. જ્યારે કોઈ ખેડૂત ટ્રેક્ટર બુક કરશે ત્યારે અહીં તરત દેખાશે.', 'अभी कोई नई रिक्वेस्ट नहीं है। जब कोई किसान ट्रैक्टर बुक करेगा तो यहाँ दिखेगी।', 'No pending requests right now. New farmer bookings will appear here instantly.') }}</p>
                </div>
              } @else {
                <div class="tb-requests-list">
                  @for (req of tractorService.pendingRequests(); track req.id) {
                    <div class="tb-request-card">
                      <div>
                        <strong>{{ req.farmerName }} • {{ implementLabel(req.implement) }}</strong>
                        <small>📍 {{ req.farmName }}, {{ req.village }} • {{ req.hours }} {{ txt('કલાક', 'घंटे', 'hrs') }} • {{ req.acres }} {{ txt('એકર', 'एकड़', 'acre') }}</small>
                      </div>
                      <div class="tb-req-actions">
                        <strong class="tb-fare-pill">₹{{ req.estimatedFare }}</strong>
                        <button type="button" class="button button-primary" (click)="acceptAsOwner(req.id)">
                          <svg lucideCheck [size]="15"></svg> {{ txt('સ્વીકારો', 'स्वीकारें', 'Accept') }}
                        </button>
                      </div>
                    </div>
                  }
                </div>
              }
            </section>
          </div>
        </div>
      }

      <!-- ========================================================= -->
      <!-- MODE 3: BOOKING HISTORY                                   -->
      <!-- ========================================================= -->
      @if (mode() === 'history') {
        <section class="tb-panel-card">
          <h2>📋 {{ txt('મારા ટ્રેક્ટર બુકિંગનો ઇતિહાસ', 'मेरे ट्रैक्टर बुकिंग का इतिहास', 'My Tractor Bookings') }}</h2>
          @if (tractorService.historyBookings().length === 0) {
            <div class="tb-empty-box">
              <span>📋</span>
              <p>{{ txt('હજી સુધી કોઈ પૂર્ણ કે રદ થયેલ બુકિંગ નથી.', 'अभी तक कोई पूर्ण या रद्द बुकिंग नहीं है।', 'No completed or cancelled bookings yet.') }}</p>
            </div>
          } @else {
            <div class="tb-history-list">
              @for (item of tractorService.historyBookings(); track item.id) {
                <article class="tb-history-row">
                  <div>
                    <strong>{{ implementLabel(item.implement) }} — {{ item.farmName }} ({{ item.village }})</strong>
                    <small>{{ item.driverName || txt('ડ્રાઇવર અસાઇન નથી', 'ड्राइवर असाइन नहीं', 'Unassigned') }} • {{ item.hours }} hrs • {{ item.acres }} acre</small>
                  </div>
                  <div class="tb-history-right">
                    <strong>₹{{ item.estimatedFare }}</strong>
                    <span class="tb-status-tag" [class.cancelled]="item.status === 'cancelled'">
                      {{ item.status === 'completed' ? txt('પૂર્ણ', 'पूर्ण', 'Completed') : txt('રદ', 'रद्द', 'Cancelled') }}
                    </span>
                    @if (item.rating) {
                      <small>⭐ {{ item.rating }}/5</small>
                    }
                  </div>
                </article>
              }
            </div>
          }
        </section>
      }
    </section>
  `,
  styles: [`
    .tb-page { display: flex; flex-direction: column; gap: 1rem; padding-bottom: 2rem; }
    .tb-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap; }
    .tb-header h1 { margin: 0.2rem 0 0; font-size: clamp(1.25rem, 2.5vw, 1.75rem); color: #14532d; }

    .tb-mode-tabs { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .tb-mode-tabs button {
      display: inline-flex; align-items: center; gap: 0.45rem;
      padding: 0.65rem 1rem; border-radius: 999px; border: 1px solid #cbd5e1;
      background: #ffffff; color: #1e293b; font-weight: 700; cursor: pointer; font-size: 0.92rem;
    }
    .tb-mode-tabs button.active { background: #15803d; color: #ffffff; border-color: #15803d; box-shadow: 0 6px 16px rgba(21,128,61,0.22); }
    .tb-live-dot { background: #ef4444; color: #fff; font-size: 0.68rem; padding: 0.12rem 0.45rem; border-radius: 999px; animation: tbPulse 1.5s infinite; }
    .tb-badge { background: #facc15; color: #422006; font-size: 0.74rem; padding: 0.1rem 0.45rem; border-radius: 999px; font-weight: 800; }
    .tb-badge-muted { background: #e2e8f0; color: #334155; }

    .tb-toast { display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1rem; background: #dcfce7; color: #14532d; border: 1px solid #86efac; border-radius: 14px; font-weight: 600; }

    .tb-rider-layout, .tb-owner-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 1rem; align-items: start; }
    @media (max-width: 960px) { .tb-rider-layout, .tb-owner-grid { grid-template-columns: 1fr; } }

    .tb-map-card, .tb-panel-card {
      background: #ffffff; border: 1px solid #e2e8f0; border-radius: 20px; padding: 1rem;
      box-shadow: 0 10px 28px rgba(15, 23, 42, 0.05);
    }
    .tb-map-topbar { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.75rem; flex-wrap: wrap; }
    .tb-map-pill { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.35rem 0.75rem; border-radius: 999px; background: #f0fdf4; color: #166534; font-weight: 700; font-size: 0.84rem; border: 1px solid #bbf7d0; }
    .tb-voice-btn { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.35rem 0.75rem; border-radius: 999px; border: 1px solid #cbd5e1; background: #f8fafc; font-weight: 600; cursor: pointer; font-size: 0.82rem; }

    .tb-map-canvas { position: relative; width: 100%; height: 340px; border-radius: 16px; overflow: hidden; border: 1px solid #cbd5e1; background: #e8f5e9; }
    .tb-map-svg { position: absolute; inset: 0; width: 100%; height: 100%; }

    .tb-pin { position: absolute; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; gap: 2px; border: none; background: transparent; padding: 0; transition: left 1.1s linear, top 1.1s linear; z-index: 2; }
    .tb-pin-nearby { cursor: pointer; }
    .tb-pin-nearby.selected .tb-tractor-chip { background: #15803d; color: #fff; transform: scale(1.1); }
    .tb-pin-dot { font-size: 1.45rem; line-height: 1; filter: drop-shadow(0 3px 4px rgba(0,0,0,0.2)); }
    .tb-pulse-ring { position: absolute; width: 36px; height: 36px; border-radius: 50%; background: rgba(22,163,74,0.28); animation: tbPulse 1.8s infinite; z-index: -1; }
    .tb-tractor-chip, .tb-driver-badge {
      background: #ffffff; color: #0f172a; border: 2px solid #16a34a; border-radius: 999px;
      padding: 0.18rem 0.5rem; font-size: 0.76rem; font-weight: 800; box-shadow: 0 4px 10px rgba(0,0,0,0.14);
      white-space: nowrap;
    }
    .tb-driver-badge { background: #15803d; color: #ffffff; border-color: #ffffff; font-size: 0.82rem; }
    .tb-pin-label { background: rgba(255,255,255,0.92); color: #14532d; font-size: 0.68rem; font-weight: 700; padding: 0.08rem 0.38rem; border-radius: 6px; white-space: nowrap; box-shadow: 0 1px 4px rgba(0,0,0,0.1); }
    .tb-pin-label-dark { background: #0f172a; color: #ffffff; }

    .tb-radar-overlay { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.6rem; background: rgba(255,255,255,0.45); backdrop-filter: blur(1px); z-index: 3; font-weight: 700; color: #14532d; text-align: center; padding: 1rem; }
    .tb-radar-circle { width: 72px; height: 72px; border-radius: 50%; border: 3px solid #16a34a; animation: tbPulse 1.2s infinite; }

    .tb-selected-preview { margin-top: 0.75rem; padding: 0.75rem; border-radius: 14px; background: #f8fafc; border: 1px solid #cbd5e1; display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; }
    .tb-selected-preview small { display: block; color: #475569; margin-top: 0.15rem; }
    .tb-preview-right { text-align: right; }
    .tb-clear-link { display: block; border: none; background: transparent; color: #15803d; font-weight: 700; font-size: 0.78rem; cursor: pointer; padding: 0; margin-top: 0.15rem; }

    .tb-form-card h2, .tb-rating-card h2 { margin: 0 0 0.85rem; font-size: 1.15rem; color: #0f172a; }
    .tb-field-group, .tb-reg-form { display: flex; flex-direction: column; gap: 0.75rem; }
    .tb-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 0.7rem; }
    @media (max-width: 540px) { .tb-two-col { grid-template-columns: 1fr; } }

    .tb-field { display: flex; flex-direction: column; gap: 0.3rem; }
    .tb-field span { display: inline-flex; align-items: center; gap: 0.3rem; font-size: 0.82rem; font-weight: 700; color: #334155; }
    .tb-field input, .tb-field select, .tb-input {
      width: 100%; padding: 0.62rem 0.75rem; border-radius: 11px; border: 1px solid #cbd5e1;
      font-size: 0.94rem; background: #ffffff; color: #0f172a; box-sizing: border-box;
    }

    .tb-impl-section { margin: 0.85rem 0; }
    .tb-section-label { display: block; font-size: 0.84rem; font-weight: 700; color: #334155; margin-bottom: 0.45rem; }
    .tb-impl-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.5rem; }
    @media (max-width: 540px) { .tb-impl-grid { grid-template-columns: repeat(2, 1fr); } }
    .tb-impl-chip {
      display: flex; flex-direction: column; align-items: center; gap: 0.15rem;
      padding: 0.6rem 0.4rem; border-radius: 13px; border: 1.5px solid #e2e8f0;
      background: #f8fafc; cursor: pointer; text-align: center;
    }
    .tb-impl-chip.active { border-color: #16a34a; background: #f0fdf4; box-shadow: 0 4px 12px rgba(22,163,74,0.14); }
    .tb-impl-icon { font-size: 1.35rem; }
    .tb-impl-chip strong { font-size: 0.8rem; color: #0f172a; }
    .tb-impl-chip small { font-size: 0.74rem; color: #15803d; font-weight: 700; }

    .tb-fare-box {
      margin: 0.9rem 0; padding: 0.85rem 1rem; border-radius: 14px;
      background: linear-gradient(135deg, #f0fdf4, #dcfce7); border: 1px solid #86efac;
      display: flex; justify-content: space-between; align-items: center; gap: 0.5rem;
    }
    .tb-fare-box small { display: block; color: #166534; font-weight: 600; font-size: 0.78rem; }
    .tb-fare-box strong { font-size: 1.45rem; color: #14532d; }
    .tb-fare-note { font-size: 0.8rem; font-weight: 700; color: #15803d; }

    .tb-full-btn { width: 100%; justify-content: center; }
    .tb-book-cta { padding: 0.9rem 1rem; font-size: 1rem; }

    .tb-status-header { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.85rem; }
    .tb-status-pill { padding: 0.35rem 0.75rem; border-radius: 999px; background: #fef9c3; color: #854d0e; font-weight: 800; font-size: 0.84rem; }
    .tb-status-pill[data-status="accepted"], .tb-status-pill[data-status="in_progress"] { background: #dcfce7; color: #166534; }
    .tb-status-pill[data-status="arrived"] { background: #dbeafe; color: #1e40af; }
    .tb-fare-pill { background: #f0fdf4; color: #14532d; padding: 0.25rem 0.65rem; border-radius: 999px; border: 1px solid #86efac; font-weight: 800; }

    .tb-stepper { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.4rem; margin-bottom: 1rem; }
    .tb-step { text-align: center; opacity: 0.45; }
    .tb-step.done { opacity: 1; }
    .tb-step span { display: inline-flex; width: 24px; height: 24px; align-items: center; justify-content: center; border-radius: 50%; background: #e2e8f0; font-weight: 800; font-size: 0.78rem; }
    .tb-step.done span { background: #16a34a; color: #ffffff; }
    .tb-step small { display: block; font-size: 0.72rem; margin-top: 0.2rem; font-weight: 700; }

    .tb-searching-box { text-align: center; padding: 1rem 0.5rem; }
    .tb-spinner { width: 40px; height: 40px; margin: 0 auto 0.75rem; border: 4px solid #dcfce7; border-top-color: #16a34a; border-radius: 50%; animation: tbSpin 0.9s linear infinite; }
    .tb-demo-actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; margin-top: 0.85rem; }

    .tb-driver-card { display: flex; align-items: center; gap: 0.75rem; padding: 0.8rem; border-radius: 14px; background: #f8fafc; border: 1px solid #e2e8f0; margin-bottom: 0.75rem; }
    .tb-driver-avatar { width: 44px; height: 44px; border-radius: 50%; background: #15803d; color: #ffffff; display: grid; place-items: center; font-weight: 800; font-size: 1.15rem; flex-shrink: 0; }
    .tb-driver-meta { flex: 1; min-width: 0; }
    .tb-driver-meta strong { display: block; font-size: 1rem; color: #0f172a; }
    .tb-driver-meta small { display: block; color: #475569; }
    .tb-plate { display: inline-block; margin-top: 0.2rem; font-size: 0.76rem; font-weight: 800; background: #fef08a; color: #422006; padding: 0.1rem 0.45rem; border-radius: 6px; }
    .tb-call-btn { width: 42px; height: 42px; border-radius: 50%; background: #16a34a; color: #ffffff; display: grid; place-items: center; text-decoration: none; flex-shrink: 0; }

    .tb-pin-box { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; border-radius: 14px; background: #eff6ff; border: 1px solid #bfdbfe; margin-bottom: 0.75rem; }
    .tb-pin-box small { display: block; font-size: 0.78rem; color: #1e40af; font-weight: 700; }
    .tb-pin-box strong { font-size: 1.55rem; letter-spacing: 0.22rem; color: #1e3a8a; }
    .tb-pin-shield { color: #2563eb; }

    .tb-trip-summary { display: flex; flex-direction: column; gap: 0.35rem; font-size: 0.88rem; margin-bottom: 0.85rem; }
    .tb-trip-summary div { display: flex; justify-content: space-between; gap: 0.5rem; border-bottom: 1px dashed #e2e8f0; padding-bottom: 0.25rem; }
    .tb-trip-summary span { color: #64748b; }
    .tb-live-footer { display: flex; gap: 0.5rem; flex-wrap: wrap; }

    .tb-guide-banner { background: linear-gradient(135deg, #f0fdf4, #ecfeff); border: 1px solid #bbf7d0; border-radius: 18px; padding: 1rem; margin-bottom: 1rem; }
    .tb-guide-banner h2 { margin: 0 0 0.75rem; font-size: 1.1rem; color: #14532d; }
    .tb-guide-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; }
    @media (max-width: 720px) { .tb-guide-steps { grid-template-columns: 1fr; } }
    .tb-guide-steps div { background: rgba(255,255,255,0.85); padding: 0.7rem; border-radius: 12px; border: 1px solid #e2e8f0; }
    .tb-guide-steps strong { display: block; color: #15803d; margin-bottom: 0.2rem; }
    .tb-guide-steps span { font-size: 0.84rem; color: #334155; }

    .tb-owner-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin-bottom: 1rem; }
    .tb-stat-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 0.75rem; }
    .tb-stat-box small { display: block; color: #64748b; font-weight: 600; }
    .tb-stat-box strong { font-size: 1.35rem; color: #14532d; }

    .tb-subhead { display: flex; align-items: center; gap: 0.4rem; margin: 1rem 0 0.65rem; font-size: 1rem; color: #0f172a; }
    .tb-my-tractors, .tb-requests-list, .tb-history-list { display: flex; flex-direction: column; gap: 0.6rem; }
    .tb-tractor-row, .tb-request-card, .tb-history-row {
      display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; flex-wrap: wrap;
      padding: 0.75rem; border-radius: 14px; border: 1px solid #e2e8f0; background: #f8fafc;
    }
    .tb-tractor-row small, .tb-request-card small, .tb-history-row small { display: block; color: #475569; margin-top: 0.15rem; }
    .tb-row-actions, .tb-req-actions { display: flex; align-items: center; gap: 0.5rem; }
    .tb-duty-toggle { border: 1px solid #cbd5e1; background: #ffffff; border-radius: 999px; padding: 0.32rem 0.75rem; font-weight: 700; cursor: pointer; font-size: 0.82rem; }
    .tb-duty-toggle.online { background: #dcfce7; border-color: #86efac; color: #14532d; }

    .tb-impl-checks { display: flex; flex-wrap: wrap; gap: 0.4rem; }
    .tb-check-pill { border: 1px solid #cbd5e1; background: #ffffff; border-radius: 999px; padding: 0.35rem 0.7rem; font-size: 0.82rem; font-weight: 600; cursor: pointer; }
    .tb-check-pill.checked { background: #15803d; color: #ffffff; border-color: #15803d; }

    .tb-captain-job { padding: 0.9rem; border-radius: 14px; background: #f0fdf4; border: 1px solid #86efac; margin-bottom: 1rem; }
    .tb-pin-verify { display: flex; gap: 0.5rem; margin-top: 0.65rem; }
    .tb-pin-verify input { flex: 1; padding: 0.55rem 0.75rem; border-radius: 10px; border: 1px solid #cbd5e1; font-size: 0.95rem; }
    .tb-pin-err { display: block; color: #dc2626; font-weight: 700; margin-top: 0.35rem; }

    .tb-empty-box { text-align: center; padding: 2rem 1rem; color: #64748b; }
    .tb-empty-box span { font-size: 2rem; display: block; margin-bottom: 0.5rem; }

    .tb-rating-card { text-align: center; }
    .tb-done-icon { font-size: 2.3rem; margin-bottom: 0.4rem; }
    .tb-stars-row { display: flex; justify-content: center; gap: 0.45rem; margin: 0.85rem 0; }
    .tb-star-btn { border: none; background: transparent; color: #cbd5e1; cursor: pointer; padding: 0.25rem; }
    .tb-star-btn.filled { color: #f59e0b; }

    .tb-history-right { text-align: right; display: flex; flex-direction: column; align-items: flex-end; gap: 0.2rem; }
    .tb-status-tag { font-size: 0.76rem; font-weight: 700; padding: 0.12rem 0.5rem; border-radius: 999px; background: #dcfce7; color: #166534; }
    .tb-status-tag.cancelled { background: #fee2e2; color: #991b1b; }

    @keyframes tbPulse {
      0%, 100% { transform: scale(0.95); opacity: 0.85; }
      50% { transform: scale(1.12); opacity: 1; }
    }
    @keyframes tbSpin { to { transform: rotate(360deg); } }
  `]
})
export class TractorBookingComponent {
  private readonly language = inject(LanguageService);
  private readonly speech = inject(SpeechService);
  protected readonly tractorService = inject(TractorBookingService);

  readonly farmerName = input<string>('ખેડૂત મિત્ર');
  readonly farmerPhone = input<string>('9800000000');
  readonly farmerVillage = input<string>('');
  readonly farmerTaluka = input<string>('');
  readonly farmerDistrict = input<string>('');
  readonly existingFarms = input<FarmSummary[]>([]);
  readonly backHome = output<void>();

  protected readonly mode = signal<'book' | 'owner' | 'history'>('book');
  protected readonly implementsList = TRACTOR_IMPLEMENTS;

  // Rider Booking Form State
  protected readonly selectedFarmName = signal<string>('');
  protected customFarmName = '';
  protected pickupVillage = '';
  protected readonly selectedImplement = signal<TractorImplementType>('rotavator');
  protected readonly hours = signal<number>(2);
  protected readonly acres = signal<number>(2);
  protected readonly selectedTractorId = signal<string | null>(null);
  protected readonly toastMessage = signal<string>('');

  // Rating State
  protected readonly ratingStars = signal<number>(5);
  protected ratingFeedback = '';

  // Owner Registration Form State
  protected regOwnerName = '';
  protected regPhone = '';
  protected regModel = '';
  protected regHp = 48;
  protected regPlate = '';
  protected regVillage = '';
  protected regRateHour = 850;
  protected regRateAcre = 1050;
  protected readonly regImplements = signal<TractorImplementType[]>(['rotavator', 'plough']);

  // Driver PIN verification
  protected driverPinInput = '';
  protected readonly pinError = signal<string>('');

  protected readonly selectedTractor = computed(() => {
    const id = this.selectedTractorId();
    return id ? this.tractorService.onlineTractors().find(t => t.id === id) ?? null : null;
  });

  protected readonly estimatedFare = computed(() =>
    this.tractorService.calculateEstimate(
      this.selectedImplement(),
      this.hours(),
      this.acres(),
      this.selectedTractor()
    )
  );

  protected readonly pendingRatingBooking = computed(() =>
    this.tractorService.historyBookings().find(b => b.status === 'completed' && b.rating === null) ?? null
  );

  protected readonly pickupFarmLabel = computed(() => {
    const active = this.tractorService.activeBooking();
    if (active) return active.farmName;
    const selected = this.selectedFarmName();
    if (selected && selected !== '__custom__') return selected;
    return this.customFarmName.trim() || this.txt('મારું ખેતર', 'मेरा खेत', 'My Farm');
  });

  ngOnInit(): void {
    const farms = this.existingFarms();
    if (farms.length > 0) {
      this.selectedFarmName.set(farms[0].name);
      this.pickupVillage = farms[0].village || this.farmerVillage();
    } else {
      this.pickupVillage = this.farmerVillage() || 'જેતપુર';
    }
    this.regOwnerName = this.farmerName();
    this.regPhone = this.farmerPhone();
    this.regVillage = this.farmerVillage();
  }

  protected txt(gu: string, hi: string, en: string): string {
    const lang = this.language.language();
    return lang === 'gu' ? gu : lang === 'hi' ? hi : en;
  }

  protected implementLabel(type: TractorImplementType): string {
    const meta = this.tractorService.getImplementMeta(type);
    return this.txt(meta.gu, meta.hi, meta.en);
  }

  protected onSelectFarm(farmName: string): void {
    this.selectedFarmName.set(farmName);
    const match = this.existingFarms().find(f => f.name === farmName);
    if (match?.village) {
      this.pickupVillage = match.village;
    }
  }

  protected selectTractor(tractor: TractorListing): void {
    this.selectedTractorId.set(tractor.id);
    if (tractor.implements.length > 0 && !tractor.implements.includes(this.selectedImplement())) {
      this.selectedImplement.set(tractor.implements[0]);
    }
  }

  protected bookTractor(): void {
    const farmName = this.pickupFarmLabel();
    const village = this.pickupVillage.trim() || this.farmerVillage() || 'ગામ';
    const booking = this.tractorService.createBooking({
      farmerName: this.farmerName(),
      farmerPhone: this.farmerPhone(),
      farmName,
      village,
      implement: this.selectedImplement(),
      hours: this.hours(),
      acres: this.acres(),
      preferredTractorId: this.selectedTractorId()
    });

    this.showToast(
      this.txt(
        `ટ્રેક્ટર બુકિંગ વિનંતી મોકલાઈ (અંદાજિત ₹${booking.estimatedFare})`,
        `ट्रैक्टर बुकिंग अनुरोध भेजा गया (अनुमानित ₹${booking.estimatedFare})`,
        `Tractor booking requested (Est. ₹${booking.estimatedFare})`
      )
    );
  }

  protected simulateAcceptNow(bookingId: string): void {
    this.tractorService.acceptBooking(bookingId, this.selectedTractorId() ?? undefined);
  }

  protected submitRating(bookingId: string): void {
    this.tractorService.rateBooking(bookingId, this.ratingStars(), this.ratingFeedback);
    this.ratingFeedback = '';
    this.ratingStars.set(5);
    this.showToast(this.txt('રેટિંગ બદલ આભાર!', 'रेटिंग के लिए धन्यवाद!', 'Thank you for your rating!'));
  }

  protected toggleRegImplement(type: TractorImplementType): void {
    const current = this.regImplements();
    if (current.includes(type)) {
      if (current.length > 1) {
        this.regImplements.set(current.filter(item => item !== type));
      }
    } else {
      this.regImplements.set([...current, type]);
    }
  }

  protected submitTractorRegistration(): void {
    if (!this.regOwnerName.trim() || !this.regModel.trim() || !this.regPlate.trim()) {
      return;
    }
    const created = this.tractorService.registerTractor({
      ownerName: this.regOwnerName,
      phone: this.regPhone || '9800000000',
      model: this.regModel,
      hp: this.regHp,
      plateNumber: this.regPlate,
      village: this.regVillage || this.farmerVillage() || 'ગામ',
      taluka: this.farmerTaluka() || '',
      district: this.farmerDistrict() || '',
      implements: this.regImplements(),
      ratePerHour: this.regRateHour,
      ratePerAcre: this.regRateAcre
    });

    this.regModel = '';
    this.regPlate = '';
    this.showToast(
      this.txt(
        `${created.model} સફળતાપૂર્વક રજીસ્ટર અને ઓનલાઇન થયું!`,
        `${created.model} सफलतापूर्वक रजिस्टर और ऑनलाइन हुआ!`,
        `${created.model} registered & online!`
      )
    );
  }

  protected acceptAsOwner(bookingId: string): void {
    const preferredOwn = this.tractorService.myTractors().find(t => t.online)?.id;
    this.tractorService.acceptBooking(bookingId, preferredOwn);
    this.showToast(this.txt('રિક્વેસ્ટ સ્વીકારી! હવે ખેતર તરફ જાઓ.', 'रिक्वेस्ट स्वीकार की! अब खेत की ओर जाएँ।', 'Request accepted! Head to the farm.'));
  }

  protected verifyAndStart(booking: TractorBooking): void {
    this.pinError.set('');
    const ok = this.tractorService.startWork(booking.id, this.driverPinInput);
    if (!ok) {
      this.pinError.set(this.txt('ખોટો PIN! ખેડૂતનો 4-અંકનો PIN નાખો.', 'गलत PIN! किसान का 4-अंकों का PIN डालें।', 'Invalid PIN! Enter farmer 4-digit PIN.'));
      return;
    }
    this.driverPinInput = '';
    this.showToast(this.txt('PIN ચકાસાયો — કામ શરૂ થયું!', 'PIN सत्यापित — काम शुरू हुआ!', 'PIN verified — Work started!'));
  }

  protected speakBookingGuide(): void {
    const active = this.tractorService.activeBooking();
    const message = active
      ? this.txt(
          `તમારું ટ્રેક્ટર ${active.driverName} લાવી રહ્યા છે. કામ શરૂ કરવાનો પિન ${active.pin} છે.`,
          `आपका ट्रैक्टर ${active.driverName} ला रहे हैं। काम शुरू करने का पिन ${active.pin} है।`,
          `Your tractor is on the way with ${active.driverName}. Your 4-digit PIN is ${active.pin}.`
        )
      : this.txt(
          'રાપિડોની જેમ ટ્રેક્ટર બુક કરવા ખેતર અને સાધન પસંદ કરી બુક ટ્રેક્ટર બટન દબાવો. પોતાનું ટ્રેક્ટર હોય તો મારું ટ્રેક્ટર ટેબમાં રજીસ્ટર કરો.',
          'रैपिडो की तरह ट्रैक्टर बुक करने के लिए खेत और उपकरण चुनकर बुक बटन दबाएँ।',
          'Select your farm and implement, then tap Book Tractor. Tractor owners can register in the Own Tractor tab.'
        );
    this.speech.speak(message);
  }

  private showToast(msg: string): void {
    this.toastMessage.set(msg);
    setTimeout(() => this.toastMessage.set(''), 3500);
  }
}
