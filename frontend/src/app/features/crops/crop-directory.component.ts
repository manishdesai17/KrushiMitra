import { HttpClient } from '@angular/common/http';
import { Component, computed, effect, inject, input, OnInit, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideArrowLeft, LucideDownload, LucidePause, LucidePlay, LucidePlus, LucideSearch, LucideSprout, LucideSquare, LucideVolume2 } from '@lucide/angular';
import { SpeechService } from '../../core/assistant/speech.service';
import {
  CROP_DIRECTORY_100,
  CROP_DIRECTORY_CATEGORIES,
  type CropCatalogCategory,
  type CropDirectoryItem,
  type TriText
} from '../../core/data/crop-catalog-100.data';
import { LanguageService } from '../../core/i18n/language.service';
import { CropGrowthIllustrationComponent } from './crop-growth-illustration.component';

@Component({
  selector: 'app-crop-directory',
  imports: [FormsModule, CropGrowthIllustrationComponent, LucideArrowLeft, LucideDownload, LucidePause, LucidePlay, LucidePlus, LucideSearch, LucideSprout, LucideSquare, LucideVolume2],
  template: `
    @if (selectedCrop(); as crop) {
      <section class="cd-detail-page">
        <div class="cd-top-bar">
          <button type="button" class="button button-quiet" (click)="selectedCrop.set(null)">
            <svg lucideArrowLeft [size]="16"></svg>
            {{ txt('પાકની યાદી પર પાછા જાઓ', 'फसल सूची पर वापस जाएँ', 'Back to Crop Details') }}
          </button>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button type="button" class="button button-outline" (click)="downloadCropPdf(crop)">
              <svg lucideDownload [size]="16"></svg>
              {{ txt('PDF ડાઉનલોડ કરો', 'PDF डाउनलोड करें', 'Download PDF') }}
            </button>
            <button type="button" class="button button-primary" (click)="addCropToJourney.emit(crop)">
              <svg lucidePlus [size]="16"></svg>
              {{ txt('મારી પાક યાત્રામાં ઉમેરો', 'मेरी फसल यात्रा में जोड़ें', 'Add to My Pak Journey') }}
            </button>
          </div>
        </div>

        <header class="cd-hero-card">
          <img [src]="crop.image" [alt]="cropTitle(crop)" class="cd-hero-img" />
          <div class="cd-hero-info">
            <span class="cd-cat-pill">{{ categoryLabel(crop.category) }}</span>
            <h1>{{ cropTitle(crop) }}</h1>
            <p class="cd-alt-names">{{ crop.nameGu }} · {{ crop.nameHi }} · {{ crop.nameEn }}</p>
            <div class="cd-hero-badges">
              <span>🌦️ {{ loc(crop.season) }}</span>
              <span>⏱️ {{ loc(crop.durationDays) }}</span>
              <span>💰 {{ loc(crop.marketPrice) }}</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
              <button type="button" class="cd-voice-btn" (click)="listenSummary(crop)">
                <svg lucideVolume2 [size]="15"></svg>
                {{ txt('સંપૂર્ણ માહિતી સાંભળો', 'पूरी जानकारी सुनें', 'Listen Full Guide') }}
              </button>
              @if (speech.isSpeaking() && !speech.isPaused()) {
                <button type="button" class="button button-outline" (click)="speech.pause()"><svg lucidePause [size]="14"></svg> {{ txt('રોકો', 'रोकें', 'Pause') }}</button>
              } @else if (speech.isPaused()) {
                <button type="button" class="button button-outline" (click)="speech.resume()"><svg lucidePlay [size]="14"></svg> {{ txt('ચાલુ કરો', 'जारी रखें', 'Resume') }}</button>
              }
              @if (speech.isSpeaking() || speech.isPaused()) {
                <button type="button" class="button button-quiet" (click)="speech.stopSpeaking()"><svg lucideSquare [size]="14"></svg> {{ txt('બંધ', 'बंद', 'Stop') }}</button>
              }
            </div>
          </div>
        </header>

        <!-- Visual Lifecycle: Start -> Middle -> End/Cut + Crop Problem/Pest -->
        <section class="cd-section-card">
          <h2>🌱 {{ txt('પાકના તબક્કા: શરૂઆત, મધ્ય, કાપણી અને સમસ્યા', 'फसल चरण: शुरुआत, मध्य, कटाई और समस्या', 'Crop Stages: Start, Middle, Cut & Pest Watch') }}</h2>
          <div class="cd-stages-strip">
            <article class="cd-stage-tile">
              <span class="cd-stage-tag start">1. {{ txt('શરૂઆત (વાવણી)', 'शुरुआत (बुवाई)', 'Start (Sowing)') }}</span>
              <app-crop-growth-illustration [cropName]="crop.nameEn" [day]="5" [totalDays]="110" stage="emergence" [altText]="cropTitle(crop)" [dayLabel]="txt('દિવસ', 'दिन', 'Day')" />
              <p>{{ loc(crop.sowingTime) }}</p>
            </article>
            <article class="cd-stage-tile">
              <span class="cd-stage-tag mid">2. {{ txt('મધ્ય (વૃદ્ધિ અને ફૂલ)', 'मध्य (बढ़वार व फूल)', 'Middle (Growth)') }}</span>
              <app-crop-growth-illustration [cropName]="crop.nameEn" [day]="55" [totalDays]="110" stage="flowering" [altText]="cropTitle(crop)" [dayLabel]="txt('દિવસ', 'दिन', 'Day')" />
              <p>{{ loc(crop.soilFarm) }}</p>
            </article>
            <article class="cd-stage-tile">
              <span class="cd-stage-tag end">3. {{ txt('અંત અને કાપણી (Cut)', 'अंत और कटाई', 'End & Harvest Cut') }}</span>
              <app-crop-growth-illustration [cropName]="crop.nameEn" [day]="105" [totalDays]="110" stage="harvest" [altText]="cropTitle(crop)" [dayLabel]="txt('દિવસ', 'दिन', 'Day')" />
              <p>{{ loc(crop.harvestCutMethod) }}</p>
            </article>
            <article class="cd-stage-tile problem">
              <span class="cd-stage-tag prob">4. {{ txt('રોગ, ઈયળ અને કીટાણુ', 'रोग, इल्ली और कीट', 'Pests, Eyal & Kitanu') }}</span>
              <img [src]="crop.image" [alt]="cropTitle(crop)" class="cd-problem-thumb" />
              <p><strong>🐛 {{ loc(crop.pestsEyalKitanu) }}</strong></p>
            </article>
          </div>
        </section>

        <!-- Full Structured Details -->
        <section class="cd-details-grid">
          <article class="cd-info-box">
            <h3>🌦️ {{ txt('કઈ ઋતુ અને વાવણી સમય', 'मौसम और बुवाई का समय', 'Season & Sowing Time') }}</h3>
            <p><strong>{{ txt('ઋતુ:', 'मौसम:', 'Season:') }}</strong> {{ loc(crop.season) }}</p>
            <p><strong>{{ txt('સમય:', 'समय:', 'Time:') }}</strong> {{ loc(crop.sowingTime) }}</p>
            <p><strong>{{ txt('પાક અવધિ:', 'अवधि:', 'Duration:') }}</strong> {{ loc(crop.durationDays) }}</p>
          </article>

          <article class="cd-info-box">
            <h3>🏞️ {{ txt('કયું ખેતર અને જમીન', 'खेत और मिट्टी का प्रकार', 'Suitable Farm & Soil') }}</h3>
            <p>{{ loc(crop.soilFarm) }}</p>
          </article>

          <article class="cd-info-box">
            <h3>🌱 {{ txt('વાવણી કેવી રીતે કરવી', 'बुवाई कैसे करें', 'How to Sow') }}</h3>
            <p>{{ loc(crop.sowingMethod) }}</p>
          </article>

          <article class="cd-info-box">
            <h3>✂️ {{ txt('કાપણી / લણણી કેવી રીતે કરવી', 'कटाई कैसे करें', 'How to Cut / Harvest') }}</h3>
            <p>{{ loc(crop.harvestCutMethod) }}</p>
          </article>

          <article class="cd-info-box">
            <h3>✅ {{ txt('ઉપયોગ અને ફાયદા', 'उपयोग और लाभ', 'Uses & Benefits') }}</h3>
            <p>{{ loc(crop.usesBenefits) }}</p>
          </article>

          <article class="cd-info-box">
            <h3>💧 {{ txt('પાણી, ખાતર, આબોહવા અને સંગ્રહ', 'सिंचाई, खाद, जलवायु व भंडारण', 'Water, Fertilizer, Climate & Storage') }}</h3>
            <p><strong>{{ txt('તાપમાન / વરસાદ:', 'तापमान / वर्षा:', 'Climate:') }}</strong> {{ txt('20°C–35°C તાપમાન અને 500–900 mm સારા નિતારવાળો વરસાદ/પિયત.', '20°C–35°C तापमान और 500–900 mm जल निकासी वाली सिंचाई।', '20°C–35°C temperature and 500–900 mm well-drained moisture.') }}</p>
            <p><strong>{{ txt('પિયત અને ખાતર:', 'सिंचाई व खाद:', 'Irrigation & Fertilizer:') }}</strong> {{ txt('વાવણી સમયે છાણિયું ખાતર + જમીન ભેજ મુજબ 7–12 દિવસે પિયત અને માટી પરીક્ષણ મુજબ NPK.', 'बुवाई पर गोबर खाद + नमी अनुसार 7–12 दिन में सिंचाई व मिट्टी जाँच अनुसार NPK।', 'Compost at sowing + 7–12 day irrigation per soil moisture & soil-test NPK.') }}</p>
            <p><strong>{{ txt('સંગ્રહ (Storage):', 'भंडारण (Storage):', 'Storage:') }}</strong> {{ txt('10–12% ભેજ સુધી સુકવીને સૂકા, હવાઉજાસવાળા ગોદામમાં સ્વચ્છ કોથળામાં સંગ્રહ કરો.', '10–12% नमी तक सुखाकर सूखे, हवादार गोदाम में साफ़ बोरियों में रखें।', 'Dry to 10–12% moisture and store in clean bags in a dry ventilated store.') }}</p>
          </article>

          <article class="cd-info-box profit">
            <h3>💰 {{ txt('ખર્ચ, ઉત્પાદન, વેચાણ ભાવ અને નફો', 'लागत, उत्पादन, बिक्री भाव और लाभ', 'Cost, Yield, Sell Price & Profit') }}</h3>
            <p><strong>{{ txt('અંદાજિત ખર્ચ:', 'अनुमानित लागत:', 'Est. Cost:') }}</strong> {{ txt('₹15,000 – ₹32,000 / એકર (બિયારણ, ખાતર, મજૂરી)', '₹15,000 – ₹32,000 / एकड़ (बीज, खाद, मजदूरी)', '₹15,000 – ₹32,000 / Acre (seed, fertilizer, labour)') }}</p>
            <p><strong>{{ txt('ઉત્પાદન:', 'उत्पादन:', 'Production:') }}</strong> {{ loc(crop.production) }}</p>
            <p><strong>{{ txt('વેચાણ ભાવ:', 'बिक्री भाव:', 'Sell Price:') }}</strong> {{ loc(crop.marketPrice) }}</p>
            <p><strong>{{ txt('નફો:', 'लाभ:', 'Profit:') }}</strong> {{ loc(crop.profitEstimate) }}</p>
          </article>

          <!-- 3 Real Problem Reference Cards (Disease, Insects/Pests, Weeds) -->
          <article class="cd-info-box warn span-two">
            <h3>🛡️ {{ txt('રોગ, જીવાત (ઈયળ) અને નીંદણ — ફોટા સાથે સંપૂર્ણ ઉકેલ', 'रोग, कीट (इल्ली) और खरपतवार — फोटो सहित समाधान', 'Diseases, Pests & Weeds — Reference Photos & Safe Control') }}</h3>
            <div class="cd-problems-grid">
              <div class="cd-prob-card">
                <img src="/assets/images/problem-leaf-disease.jpg" alt="Crop Disease" />
                <strong>🍂 {{ txt('રોગ (Disease)', 'रोग (Disease)', 'Diseases') }}</strong>
                <p>{{ loc(crop.diseases) }}</p>
                <small>{{ txt('નિવારણ: રોગપ્રતિકારક જાત, બીજ માવજત અને વધુ ભેજ/પાણી ભરાવો ટાળવો. ગંભીર લક્ષણમાં કૃષિ અધિકારીની સલાહ લો.', 'रोकथाम: रोगरोधी किस्म, बीज उपचार और जलभराव से बचाव। गंभीर लक्षण पर कृषि अधिकारी से मिलें।', 'Prevention: resistant seed, seed treatment & drainage. Consult an agri officer for severe infection.') }}</small>
              </div>
              <div class="cd-prob-card">
                <img src="/assets/images/problem-insect-pest.jpg" alt="Crop Pests" />
                <strong>🐛 {{ txt('જીવાત અને ઈયળ (Insects/Pests)', 'कीट व इल्ली (Pests)', 'Insects & Pests') }}</strong>
                <p>{{ loc(crop.pestsEyalKitanu) }}</p>
                <small>{{ txt('નિયંત્રણ અને રાહ સમય: ફેરોમોન/પીળા ટ્રેપ, લીમડાનું તેલ અને લેબલ મુજબ માન્ય દવા (લણણી પહેલા 7–14 દિવસ રાહ જુઓ).', 'नियंत्रण व प्रतीक्षा अवधि: फेरोमोन/पीले ट्रैप, नीम तेल व मान्य दवा (कटाई से 7–14 दिन पहले बंद करें)।', 'Control & waiting period: pheromone/yellow traps, neem oil & label-approved spray (7–14 days pre-harvest).') }}</small>
              </div>
              <div class="cd-prob-card">
                <img src="/assets/images/problem-weed.jpg" alt="Crop Weeds" />
                <strong>🌿 {{ txt('નીંદણ, પોષણ ઊણપ અને હવામાન નુકસાન', 'खरपतवार, पोषण कमी व मौसम क्षति', 'Weeds, Nutrient & Weather Stress') }}</strong>
                <p>{{ loc(crop.solution) }}</p>
                <small>{{ txt('વાવણી પછી 20 અને 40 દિવસે હાથથી નીંદણ દૂર કરો; પીળાશ/મૂળ સડો દેખાય તો પાણી નિકાલ સુધારો.', 'बुवाई के 20 व 40 दिन बाद निराई करें; पीलापन या जड़ सड़न में जल निकासी सुधारें।', 'Weed at 20 & 40 DAS; improve field drainage if yellowing or root stress appears.') }}</small>
              </div>
            </div>
          </article>

          <!-- 10-Stage Growing Process Summary -->
          <article class="cd-info-box span-two">
            <h3>📋 {{ txt('વાવણીથી લણણી — 10 તબક્કાની સંપૂર્ણ ખેતી પદ્ધતિ', 'बुवाई से कटाई — 10 चरणों की पूरी खेती विधि', '10-Stage Growing Process (Sowing to Storage)') }}</h3>
            <div class="cd-ten-stages">
              <span>1. {{ txt('જમીન તૈયારી: ઊંડી ખેડ + છાણિયું ખાતર', 'भूमि तैयारी: गहरी जुताई + गोबर खाद', 'Land Prep: Deep ploughing + FYM') }}</span>
              <span>2. {{ txt('બીજ પસંદગી અને ટ્રાયકોડર્મા માવજત', 'बीज चयन व ट्राइकोडर्मा उपचार', 'Seed Selection & Treatment') }}</span>
              <span>3. {{ txt('વાવણી:', 'बुवाई:', 'Sowing:') }} {{ loc(crop.sowingMethod) }}</span>
              <span>4. {{ txt('ઉગાવો (5–10 દિવસ): હળવો ભેજ જાળવો', 'अंकुरण (5–10 दिन): हल्की नमी रखें', 'Germination: Keep light moisture') }}</span>
              <span>5. {{ txt('રોપા વૃદ્ધિ: 20 દિવસે નીંદણ નિયંત્રણ', 'शुरुआती बढ़वार: 20 दिन पर निराई', 'Early Growth: Weeding at Day 20') }}</span>
              <span>6. {{ txt('વાનસ્પતિક વૃદ્ધિ: ખાતર અને પિયત', 'वानस्पतिक बढ़वार: खाद व सिंचाई', 'Vegetative: Nutrient & Irrigation') }}</span>
              <span>7. {{ txt('ફૂલ અવસ્થા: પાણીનો તાણ ન પડવા દો', 'फूल अवस्था: पानी की कमी न होने दें', 'Flowering: Avoid water stress') }}</span>
              <span>8. {{ txt('ફળ/દાણા વિકાસ: જીવાત અને રોગ નિરીક્ષણ', 'फल/दाना विकास: कीट व रोग निगरानी', 'Fruit/Grain Dev: Pest Watch') }}</span>
              <span>9. {{ txt('પરિપક્વતા: રંગ બદલાય ત્યારે પિયત બંધ', 'पकना: रंग बदलने पर सिंचाई बंद', 'Maturity: Stop irrigation') }}</span>
              <span>10. {{ txt('કાપણી અને સંગ્રહ:', 'कटाई व भंडारण:', 'Harvest & Storage:') }} {{ loc(crop.harvestCutMethod) }}</span>
            </div>
            <p style="margin-top:8px;font-size:11.5px;color:#546958;">ℹ️ {{ txt('સ્ત્રોત અને સલામતી: ICAR / રાજ્ય કૃષિ યુનિવર્સિટી માર્ગદર્શિકા મુજબ. ગંભીર સમસ્યામાં નજીકના કૃષિ અધિકારી અથવા 1800-180-1551 નો સંપર્ક કરો.', 'स्रोत व सुरक्षा: ICAR / कृषि विश्वविद्यालय दिशानिर्देश। गंभीर समस्या में कृषि अधिकारी या 1800-180-1551 से संपर्क करें।', 'Source & Safety: ICAR / State Agri University guidelines. Consult a local agri officer or 1800-180-1551 for severe issues.') }}</p>
          </article>
        </section>
      </section>
    } @else {
      <section class="cd-directory-page">
        <div class="cd-dir-header">
          <div>
            <p class="eyebrow">{{ txt('પાક માર્ગદર્શિકા', 'फसल मार्गदर्शिका', 'CROP DETAILS') }}</p>
            <h1>🌾 {{ txt('પાકની સંપૂર્ણ માહિતી', 'फसल की पूरी जानकारी', 'Crop Details & Guide') }}</h1>
            <p class="welcome-subtitle">{{ txt('પાક શોધો અથવા પસંદ કરો — ફોટો પર ક્લિક કરીને વાવણી, કાપણી, નફો અને રોગની સંપૂર્ણ વિગત જુઓ.', 'फसल खोजें या चुनें — फोटो पर क्लिक करके बुवाई, कटाई, लाभ व रोग देखें।', 'Search or select any crop — tap any crop photo for full sowing, cutting, profit & pest details.') }}</p>
          </div>
          <button type="button" class="button button-quiet" (click)="backHome.emit()">
            <svg lucideArrowLeft [size]="16"></svg> {{ txt('ડેશબોર્ડ પર પાછા', 'डैशबोर्ड पर वापस', 'Back to Dashboard') }}
          </button>
        </div>

        <!-- Search Box + Searchable Dropdown -->
        <div class="cd-search-controls">
          <label class="cd-search-box">
            <svg lucideSearch [size]="18"></svg>
            <input [ngModel]="searchText()" (ngModelChange)="searchText.set($event)" name="crop100Search"
              [placeholder]="txt('પાક શોધો (દા.ત. ઘઉં, જીરું, કેરી, કપાસ, તુવેર)...', 'फसल खोजें (जैसे गेहूँ, जीरा, आम, कपास)...', 'Search crop (e.g. Wheat, Cumin, Mango, Cotton)...')" />
          </label>

          <div class="cd-dropdown-jump">
            <span>{{ txt('પાક પસંદ કરો (Select Crop):', 'फसल चुनें (Select Crop):', 'Select Crop:') }}</span>
            <div class="cd-combo-wrap">
              <input [ngModel]="dropdownQuery()"
                (focus)="dropdownOpen.set(true)"
                (blur)="closeDropdownSoon()"
                (ngModelChange)="onDropdownInput($event)"
                name="crop100Dropdown"
                autocomplete="off"
                [placeholder]="txt('Select...', 'Select...', 'Select...')" />
              @if (dropdownOpen()) {
                <div class="cd-combo-menu" role="listbox">
                  <button type="button" class="cd-combo-opt cd-combo-head" (mousedown)="$event.preventDefault(); dropdownOpen.set(false)">
                    {{ txt('Select', 'Select', 'Select') }}
                  </button>
                  @for (c of dropdownFilteredCrops(); track c.id) {
                    <button type="button" class="cd-combo-opt" (mousedown)="$event.preventDefault(); pickCropFromDropdown(c)">
                      {{ cropTitle(c) }}
                    </button>
                  }
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Category Tabs -->
        <div class="cd-cat-chips">
          @for (cat of categories; track cat.key) {
            <button type="button" [class.active]="activeCategory() === cat.key" (click)="activeCategory.set(cat.key)">
              {{ locCat(cat) }}
            </button>
          }
        </div>

        <!-- 100 Crops Photo Grid -->
        @if (filteredCrops().length === 0) {
          <div class="cd-empty">
            <svg lucideSprout [size]="30"></svg>
            <p>{{ txt('કોઈ પાક મળ્યો નથી. અન્ય નામથી શોધો.', 'कोई फसल नहीं मिली। अन्य नाम से खोजें।', 'No matching crop found. Try another name.') }}</p>
          </div>
        } @else {
          <div class="cd-grid">
            @for (crop of filteredCrops(); track crop.id) {
              <article class="cd-card" (click)="openCrop(crop)">
                <div class="cd-card-img-wrap">
                  <img [src]="crop.image" [alt]="cropTitle(crop)" loading="lazy" />
                </div>
                <div class="cd-card-body">
                  <strong>{{ cropTitle(crop) }}</strong>
                  <small>{{ loc(crop.season) }}</small>
                  <span class="cd-price-mini">{{ loc(crop.marketPrice) }}</span>
                </div>
              </article>
            }
          </div>
        }
      </section>
    }
  `,
  styles: [`
    .cd-directory-page, .cd-detail-page { display: grid; gap: 16px; }
    .cd-dir-header, .cd-top-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
    .cd-dir-header h1 { margin: 4px 0; font-family: var(--font-display); font-size: 24px; color: #14532d; }
    .cd-search-controls { display: grid; grid-template-columns: 1.2fr 1fr; gap: 12px; padding: 14px; background: #fff; border: 1px solid #d9e7dc; border-radius: 18px; }
    .cd-search-box { display: flex; align-items: center; gap: 8px; padding: 0 12px; min-height: 44px; background: #f8fcf9; border: 1.5px solid #d9e7dc; border-radius: 12px; }
    .cd-search-box input { width: 100%; border: 0; background: transparent; font: inherit; font-size: 13.5px; outline: none; }
    .cd-dropdown-jump { display: grid; gap: 4px; position: relative; }
    .cd-dropdown-jump span { font-size: 11.5px; font-weight: 700; color: #36503d; }
    .cd-combo-wrap { position: relative; }
    .cd-combo-wrap input { width: 100%; min-height: 42px; padding: 6px 12px; border: 1.5px solid #93c5fd; border-radius: 8px; background: #fff; font: inherit; font-size: 13.5px; box-sizing: border-box; }
    .cd-combo-wrap input:focus { outline: none; border-color: #2563eb; box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.14); }
    .cd-combo-menu { position: absolute; z-index: 40; top: calc(100% + 2px); left: 0; right: 0; max-height: 230px; overflow-y: auto; background: #fff; border: 1px solid #cbd5e1; border-radius: 6px; box-shadow: 0 12px 28px rgba(15, 23, 42, 0.16); }
    .cd-combo-opt { display: block; width: 100%; padding: 9px 12px; border: 0; background: #fff; color: #0f172a; font: inherit; font-size: 13px; text-align: left; cursor: pointer; }
    .cd-combo-opt:hover { background: #eff6ff; color: #1d4ed8; }
    .cd-combo-opt.cd-combo-head { background: #ea580c; color: #fff; font-weight: 700; }
    .cd-cat-chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .cd-cat-chips button { min-height: 36px; padding: 0 14px; border-radius: 999px; border: 1px solid #d9e7dc; background: #fff; color: #24402c; font: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer; }
    .cd-cat-chips button.active { background: #15803d; border-color: #15803d; color: #fff; }
    .cd-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 12px; }
    .cd-card { display: grid; background: #fff; border: 1px solid #dce9df; border-radius: 18px; overflow: hidden; cursor: pointer; transition: transform 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease; }
    .cd-card:hover { transform: translateY(-2px); border-color: #16a34a; box-shadow: 0 10px 24px rgba(21, 128, 61, 0.12); }
    .cd-card-img-wrap { position: relative; height: 124px; background: #eef6ef; }
    .cd-card-img-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .cd-num-badge { position: absolute; top: 8px; left: 8px; padding: 2px 8px; border-radius: 999px; background: rgba(20, 83, 45, 0.88); color: #fff; font-size: 11px; font-weight: 700; }
    .cd-card-body { display: grid; gap: 4px; padding: 10px 12px; }
    .cd-card-body strong { font-size: 14.5px; color: #143620; }
    .cd-card-body small { font-size: 11.5px; color: #546958; }
    .cd-price-mini { font-size: 11.5px; font-weight: 700; color: #15803d; }
    .cd-hero-card { display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 18px; padding: 18px; background: #fff; border: 1px solid #d9e7dc; border-radius: 22px; align-items: center; }
    .cd-hero-img { width: 100%; height: 180px; object-fit: cover; border-radius: 16px; }
    .cd-cat-pill { display: inline-block; padding: 3px 10px; border-radius: 999px; background: #dcfce7; color: #15803d; font-size: 11.5px; font-weight: 700; }
    .cd-hero-info h1 { margin: 6px 0 4px; font-family: var(--font-display); font-size: 26px; color: #14532d; }
    .cd-alt-names { margin: 0 0 10px; color: #475e4d; font-size: 13px; }
    .cd-hero-badges { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
    .cd-hero-badges span { padding: 5px 10px; background: #f4faf5; border: 1px solid #d9e7dc; border-radius: 10px; font-size: 12px; font-weight: 650; color: #1f3c26; }
    .cd-voice-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 12px; border: 1.5px solid #15803d; background: #ecfdf5; color: #15803d; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; }
    .cd-section-card { display: grid; gap: 12px; padding: 18px; background: #fff; border: 1px solid #d9e7dc; border-radius: 20px; }
    .cd-section-card h2 { margin: 0; font-size: 17px; color: #14532d; }
    .cd-stages-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
    .cd-stage-tile { display: grid; gap: 8px; padding: 12px; background: #f8fcf9; border: 1px solid #dce9df; border-radius: 16px; align-content: start; }
    .cd-stage-tile.problem { background: #fff8f3; border-color: #fed7aa; }
    .cd-stage-tile p { margin: 0; font-size: 12px; color: #243b2a; line-height: 1.45; }
    .cd-stage-tag { display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; justify-self: start; }
    .cd-stage-tag.start { background: #dcfce7; color: #15803d; }
    .cd-stage-tag.mid { background: #dbeafe; color: #1d4ed8; }
    .cd-stage-tag.end { background: #fef3c7; color: #b45309; }
    .cd-stage-tag.prob { background: #fee2e2; color: #b91c1c; }
    .cd-problem-thumb { width: 100%; height: 110px; object-fit: cover; border-radius: 12px; }
    .cd-details-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .cd-info-box { display: grid; gap: 6px; padding: 16px; background: #fff; border: 1px solid #d9e7dc; border-radius: 18px; align-content: start; }
    .cd-info-box h3 { margin: 0 0 4px; font-size: 15px; color: #14532d; }
    .cd-info-box p { margin: 0; font-size: 13px; color: #2a4130; line-height: 1.55; }
    .cd-info-box.profit { background: #f3fbf4; border-color: #9dd4a5; }
    .cd-info-box.warn { background: #fffaf5; border-color: #fed7aa; }
    .cd-info-box.span-two { grid-column: 1 / -1; }
    .cd-problems-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 8px; }
    .cd-prob-card { display: grid; gap: 6px; padding: 10px; background: #fff; border: 1px solid #fed7aa; border-radius: 14px; align-content: start; }
    .cd-prob-card img { width: 100%; height: 110px; object-fit: cover; border-radius: 10px; }
    .cd-prob-card strong { font-size: 13px; color: #9a3412; }
    .cd-prob-card p { margin: 0; font-size: 12.5px; color: #1f3c26; }
    .cd-prob-card small { font-size: 11.5px; color: #546958; line-height: 1.4; }
    .cd-ten-stages { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 6px; }
    .cd-ten-stages span { padding: 8px 10px; background: #f8fcf9; border: 1px solid #dce9df; border-radius: 10px; font-size: 12.5px; color: #143620; font-weight: 600; }
    .cd-empty { display: grid; justify-items: center; gap: 8px; padding: 36px; background: #fff; border-radius: 18px; color: #546958; }
    @media (max-width: 780px) {
      .cd-search-controls, .cd-hero-card, .cd-details-grid, .cd-problems-grid, .cd-ten-stages { grid-template-columns: 1fr; }
      .cd-stages-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 480px) {
      .cd-stages-strip { grid-template-columns: 1fr; }
      .cd-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
  `]
})
export class CropDirectoryComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly language = inject(LanguageService);
  protected readonly speech = inject(SpeechService);

  readonly initialCropKey = input<string | null>(null);
  readonly backHome = output<void>();
  readonly addCropToJourney = output<CropDirectoryItem>();

  protected readonly dynamicCrops = signal<CropDirectoryItem[]>(CROP_DIRECTORY_100);
  get allCrops(): CropDirectoryItem[] { return this.dynamicCrops(); }

  ngOnInit(): void {
    this.http.get<CropDirectoryItem[]>('/assets/data/crops-extra.json').subscribe({
      next: extra => {
        if (Array.isArray(extra) && extra.length > 0) {
          this.dynamicCrops.set([...CROP_DIRECTORY_100, ...extra]);
        }
      },
      error: () => {}
    });
  }

  constructor() {
    effect(() => {
      const key = this.initialCropKey();
      if (!key) {
        this.selectedCrop.set(null);
        return;
      }
      const norm = key.toLowerCase();
      const found = this.allCrops.find(c =>
        c.key === norm || c.key.includes(norm) || norm.includes(c.key)
        || c.nameEn.toLowerCase().includes(norm)
      );
      if (found) this.selectedCrop.set(found);
    });
  }

  protected readonly categories = CROP_DIRECTORY_CATEGORIES;
  protected readonly searchText = signal('');
  protected readonly dropdownQuery = signal('');
  protected readonly dropdownOpen = signal(false);
  protected readonly activeCategory = signal<CropCatalogCategory | 'all'>('all');
  protected readonly selectedCrop = signal<CropDirectoryItem | null>(null);

  protected readonly dropdownFilteredCrops = computed(() => {
    const q = this.dropdownQuery().trim().toLowerCase();
    if (!q) return this.allCrops;
    return this.allCrops.filter(c =>
      `${c.id} ${c.nameGu} ${c.nameHi} ${c.nameEn}`.toLowerCase().includes(q)
    );
  });

  protected readonly filteredCrops = computed(() => {
    const q = this.searchText().trim().toLowerCase();
    const cat = this.activeCategory();
    return this.allCrops.filter(c =>
      (cat === 'all' || c.category === cat)
      && (!q || `${c.id} ${c.nameGu} ${c.nameHi} ${c.nameEn} ${c.season.gu} ${c.season.hi} ${c.season.en}`.toLowerCase().includes(q))
    );
  });

  protected txt(gu: string, hi: string, en: string): string {
    const l = this.language.language();
    return l === 'hi' ? hi : l === 'en' ? en : gu;
  }

  protected loc(value: TriText): string {
    return value[this.language.language()];
  }

  protected locCat(cat: { labelGu: string; labelHi: string; labelEn: string }): string {
    return this.txt(cat.labelGu, cat.labelHi, cat.labelEn);
  }

  protected cropTitle(crop: CropDirectoryItem): string {
    return this.txt(crop.nameGu, crop.nameHi, crop.nameEn);
  }

  protected categoryLabel(cat: CropCatalogCategory): string {
    const found = this.categories.find(c => c.key === cat);
    return found ? this.locCat(found) : cat;
  }

  protected closeDropdownSoon(): void {
    setTimeout(() => this.dropdownOpen.set(false), 180);
  }

  protected onDropdownInput(value: string): void {
    this.dropdownQuery.set(value);
    this.dropdownOpen.set(true);
  }

  protected pickCropFromDropdown(crop: CropDirectoryItem): void {
    this.dropdownOpen.set(false);
    this.dropdownQuery.set('');
    this.openCrop(crop);
  }

  protected openCrop(crop: CropDirectoryItem): void {
    this.selectedCrop.set(crop);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0 });
    }
  }

  protected listenSummary(crop: CropDirectoryItem): void {
    const title = this.cropTitle(crop);
    const text = this.txt(
      `${title}. ઋતુ: ${crop.season.gu}. વાવણી: ${crop.sowingMethod.gu}. કાપણી: ${crop.harvestCutMethod.gu}. વેચાણ ભાવ: ${crop.marketPrice.gu}. રોગ અને જીવાત: ${crop.diseases.gu}, ${crop.pestsEyalKitanu.gu}. ઉકેલ: ${crop.solution.gu}`,
      `${title}. मौसम: ${crop.season.hi}. बुवाई: ${crop.sowingMethod.hi}. कटाई: ${crop.harvestCutMethod.hi}. बिक्री भाव: ${crop.marketPrice.hi}. रोग व कीट: ${crop.diseases.hi}, ${crop.pestsEyalKitanu.hi}. समाधान: ${crop.solution.hi}`,
      `${title}. Season: ${crop.season.en}. Sowing: ${crop.sowingMethod.en}. Harvest: ${crop.harvestCutMethod.en}. Price: ${crop.marketPrice.en}. Diseases and pests: ${crop.diseases.en}, ${crop.pestsEyalKitanu.en}. Solution: ${crop.solution.en}`
    );
    this.speech.speak(text);
  }

  protected downloadCropPdf(crop: CropDirectoryItem): void {
    if (typeof window === 'undefined') return;
    const origin = window.location.origin;
    const title = this.cropTitle(crop);
    const win = window.open('', '_blank');
    if (!win) {
      window.print();
      return;
    }
    win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${title} - Krushi Mitra</title>
      <style>
        body{font-family:Arial,sans-serif;color:#14281b;padding:20px;max-width:860px;margin:auto;line-height:1.5}
        h1{color:#14532d;margin:0 0 4px} h2{color:#15803d;border-bottom:1px solid #cde0d1;padding-bottom:4px;margin-top:18px;font-size:16px}
        .hero{display:flex;gap:16px;align-items:center;background:#f4faf5;padding:14px;border-radius:12px;border:1px solid #cde0d1}
        .hero img{width:140px;height:110px;object-fit:cover;border-radius:10px}
        .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
        .box{border:1px solid #dce9df;border-radius:10px;padding:10px;background:#fff}
        .probs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:8px}
        .probs img{width:100%;height:100px;object-fit:cover;border-radius:8px}
        @media print{button{display:none}}
      </style></head><body>
      <div class="hero">
        <img src="${origin}${crop.image}" alt="${title}">
        <div><h1>${title}</h1><p>${crop.nameGu} · ${crop.nameHi} · ${crop.nameEn}</p>
        <p><strong>${this.txt('ઋતુ:', 'मौसम:', 'Season:')}</strong> ${this.loc(crop.season)} | <strong>${this.txt('સમયગાળો:', 'अवधि:', 'Duration:')}</strong> ${this.loc(crop.durationDays)}</p></div>
      </div>
      <h2>${this.txt('સંપૂર્ણ ખેતી માહિતી', 'पूरी खेती जानकारी', 'Complete Crop Details')}</h2>
      <div class="grid">
        <div class="box"><strong>${this.txt('વાવણી સમય', 'बुवाई समय', 'Sowing Time')}:</strong><br>${this.loc(crop.sowingTime)}</div>
        <div class="box"><strong>${this.txt('જમીન અને ખેતર', 'मिट्टी व खेत', 'Soil & Farm')}:</strong><br>${this.loc(crop.soilFarm)}</div>
        <div class="box"><strong>${this.txt('વાવણી પદ્ધતિ', 'बुवाई विधि', 'Sowing Method')}:</strong><br>${this.loc(crop.sowingMethod)}</div>
        <div class="box"><strong>${this.txt('કાપણી / લણણી', 'कटाई विधि', 'Harvest Method')}:</strong><br>${this.loc(crop.harvestCutMethod)}</div>
        <div class="box"><strong>${this.txt('ઉત્પાદન અને ભાવ', 'उत्पादन व भाव', 'Yield & Price')}:</strong><br>${this.loc(crop.production)}<br>${this.loc(crop.marketPrice)}<br>${this.loc(crop.profitEstimate)}</div>
        <div class="box"><strong>${this.txt('ઉપયોગ અને ફાયદા', 'उपयोग व लाभ', 'Uses & Benefits')}:</strong><br>${this.loc(crop.usesBenefits)}</div>
      </div>
      <h2>${this.txt('રોગ, જીવાત (ઈયળ) અને નીંદણ', 'रोग, कीट और खरपतवार', 'Diseases, Pests & Weeds')}</h2>
      <div class="probs">
        <div class="box"><img src="${origin}/assets/images/problem-leaf-disease.jpg" alt="Disease"><strong>${this.txt('રોગ', 'रोग', 'Disease')}</strong><p>${this.loc(crop.diseases)}</p></div>
        <div class="box"><img src="${origin}/assets/images/problem-insect-pest.jpg" alt="Pest"><strong>${this.txt('જીવાત / ઈયળ', 'कीट / इल्ली', 'Pests')}</strong><p>${this.loc(crop.pestsEyalKitanu)}</p></div>
        <div class="box"><img src="${origin}/assets/images/problem-weed.jpg" alt="Weed"><strong>${this.txt('ઉકેલ અને નીંદણ', 'समाधान व खरपतवार', 'Solution & Weeds')}</strong><p>${this.loc(crop.solution)}</p></div>
      </div>
      <p style="margin-top:16px;font-size:12px;color:#546958">Krushi Mitra — ICAR / SAU Farmer Guidance · Helpline: 1800-180-1551</p>
      <script>window.onload=function(){setTimeout(function(){window.print();},400);};</script>
      </body></html>`);
    win.document.close();
  }
}
