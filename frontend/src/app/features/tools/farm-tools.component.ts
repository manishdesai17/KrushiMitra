import { Component, computed, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideArrowLeft, LucidePhone, LucideVolume2 } from '@lucide/angular';
import { SpeechService } from '../../core/assistant/speech.service';
import { LanguageService } from '../../core/i18n/language.service';

interface CropCalcSpec {
  key: string;
  gu: string;
  hi: string;
  en: string;
  seedKgPerAcre: number;
  ureaKgPerAcre: number;
  dapKgPerAcre: number;
  mopKgPerAcre: number;
  compostTonsPerAcre: number;
}

const CALC_CROPS: CropCalcSpec[] = [
  { key: 'cotton', gu: 'કપાસ', hi: 'कपास', en: 'Cotton', seedKgPerAcre: 1.8, ureaKgPerAcre: 90, dapKgPerAcre: 50, mopKgPerAcre: 30, compostTonsPerAcre: 4 },
  { key: 'groundnut', gu: 'મગફળી', hi: 'मूँगफली', en: 'Groundnut', seedKgPerAcre: 45, ureaKgPerAcre: 18, dapKgPerAcre: 45, mopKgPerAcre: 20, compostTonsPerAcre: 3 },
  { key: 'wheat', gu: 'ઘઉં', hi: 'गेहूँ', en: 'Wheat', seedKgPerAcre: 45, ureaKgPerAcre: 85, dapKgPerAcre: 50, mopKgPerAcre: 20, compostTonsPerAcre: 3 },
  { key: 'paddy', gu: 'ડાંગર', hi: 'धान', en: 'Paddy (Rice)', seedKgPerAcre: 15, ureaKgPerAcre: 80, dapKgPerAcre: 45, mopKgPerAcre: 25, compostTonsPerAcre: 4 },
  { key: 'cumin', gu: 'જીરું', hi: 'जीरा', en: 'Cumin (Jeera)', seedKgPerAcre: 6, ureaKgPerAcre: 30, dapKgPerAcre: 25, mopKgPerAcre: 10, compostTonsPerAcre: 3 },
  { key: 'potato', gu: 'બટાકા', hi: 'आलू', en: 'Potato', seedKgPerAcre: 800, ureaKgPerAcre: 90, dapKgPerAcre: 65, mopKgPerAcre: 50, compostTonsPerAcre: 6 },
  { key: 'tomato', gu: 'ટામેટા', hi: 'टमाटर', en: 'Tomato', seedKgPerAcre: 0.15, ureaKgPerAcre: 75, dapKgPerAcre: 55, mopKgPerAcre: 40, compostTonsPerAcre: 6 },
  { key: 'onion', gu: 'ડુંગળી', hi: 'प्याज', en: 'Onion', seedKgPerAcre: 3.5, ureaKgPerAcre: 70, dapKgPerAcre: 50, mopKgPerAcre: 35, compostTonsPerAcre: 5 },
  { key: 'castor', gu: 'એરંડા', hi: 'अरंडी', en: 'Castor', seedKgPerAcre: 2.5, ureaKgPerAcre: 65, dapKgPerAcre: 40, mopKgPerAcre: 20, compostTonsPerAcre: 3 },
  { key: 'maize', gu: 'મકાઈ', hi: 'मक्का', en: 'Maize', seedKgPerAcre: 8, ureaKgPerAcre: 85, dapKgPerAcre: 50, mopKgPerAcre: 25, compostTonsPerAcre: 4 }
];

@Component({
  selector: 'app-farm-tools',
  imports: [FormsModule, LucideArrowLeft, LucidePhone, LucideVolume2],
  template: `
    <section class="ft-page">
      <div class="ft-head">
        <div>
          <p class="eyebrow">{{ txt('ખેડૂત ઉપયોગી સાધનો', 'किसान उपयोगी उपकरण', 'FARMER TOOLS') }}</p>
          <h1>🧰 {{ txt('ખેતી ગણતરી, મિશ્રણ અને હેલ્પલાઇન', 'खेती गणना, मिश्रण और हेल्पलाइन', 'Farm Calculator, Mix Guide & Helpline') }}</h1>
        </div>
        <button type="button" class="button button-quiet" (click)="backHome.emit()">
          <svg lucideArrowLeft [size]="16"></svg> {{ txt('પાછા જાઓ', 'वापस जाएँ', 'Back') }}
        </button>
      </div>

      <nav class="ft-tabs" role="tablist">
        <button type="button" [class.active]="activeTab() === 'calc'" (click)="activeTab.set('calc')">
          🌱 {{ txt('બીજ અને ખાતર ગણતરી', 'बीज व खाद गणना', 'Seed & Fertilizer') }}
        </button>
        <button type="button" [class.active]="activeTab() === 'mix'" (click)="activeTab.set('mix')">
          🧪 {{ txt('ખાતર-દવા મિશ્રણ', 'खाद-दवा मिश्रण', 'Mix Guide') }}
        </button>
        <button type="button" [class.active]="activeTab() === 'soil'" (click)="activeTab.set('soil')">
          📄 {{ txt('માટી કાર્ડ અને હેલ્પલાઇન', 'मिट्टी कार्ड व हेल्पलाइन', 'Soil Card & Helpline') }}
        </button>
      </nav>

      @if (activeTab() === 'calc') {
        <section class="ft-card">
          <h2>🌱 {{ txt('બીજ અને ખાતર ગણતરી (એકર / વીઘા / હેક્ટર)', 'बीज व खाद गणना (एकड़ / बीघा / हेक्टेयर)', 'Seed & Fertilizer Calculator') }}</h2>
          <div class="ft-form-grid">
            <label class="ft-field">
              <span>{{ txt('પાક પસંદ કરો', 'फसल चुनें', 'Select Crop') }}</span>
              <select [ngModel]="selectedCropKey()" (ngModelChange)="selectedCropKey.set($event)" name="calcCrop">
                @for (c of crops; track c.key) {
                  <option [value]="c.key">{{ cropLabel(c) }}</option>
                }
              </select>
            </label>
            <label class="ft-field">
              <span>{{ txt('જમીન વિસ્તાર', 'भूमि क्षेत्र', 'Farm Area') }}</span>
              <input type="number" min="0.1" step="0.5" [ngModel]="areaValue()" (ngModelChange)="areaValue.set(+$event || 1)" name="calcArea" />
            </label>
            <label class="ft-field">
              <span>{{ txt('એકમ', 'इकाई', 'Unit') }}</span>
              <select [ngModel]="areaUnit()" (ngModelChange)="areaUnit.set($event)" name="calcUnit">
                <option value="acre">{{ txt('એકર (Acre)', 'एकड़ (Acre)', 'Acre') }}</option>
                <option value="vigha">{{ txt('વીઘા (16 ગુંઠા)', 'बीघा', 'Vigha') }}</option>
                <option value="hectare">{{ txt('હેક્ટર (Hectare)', 'हेक्टेयर', 'Hectare') }}</option>
              </select>
            </label>
          </div>

          <div class="ft-results-grid">
            <article class="ft-res-box seed">
              <small>🌾 {{ txt('જરૂરી બિયારણ (Seed)', 'आवश्यक बीज', 'Seed Needed') }}</small>
              <strong>{{ calcResult().seedKg }} {{ txt('કિલો', 'किलो', 'kg') }}</strong>
            </article>
            <article class="ft-res-box">
              <small>🔵 {{ txt('યુરિયા (Urea)', 'यूरिया', 'Urea') }}</small>
              <strong>{{ calcResult().ureaKg }} {{ txt('કિલો', 'किलो', 'kg') }} ({{ calcResult().ureaBags }} {{ txt('થેલી', 'बोरा', 'bags') }})</strong>
            </article>
            <article class="ft-res-box">
              <small>🟤 {{ txt('ડીએપી (DAP)', 'डी.ए.पी.', 'DAP') }}</small>
              <strong>{{ calcResult().dapKg }} {{ txt('કિલો', 'किलो', 'kg') }} ({{ calcResult().dapBags }} {{ txt('થેલી', 'बोरा', 'bags') }})</strong>
            </article>
            <article class="ft-res-box">
              <small>🔴 {{ txt('પોટાશ (MOP)', 'पोटाश', 'Potash (MOP)') }}</small>
              <strong>{{ calcResult().mopKg }} {{ txt('કિલો', 'किलो', 'kg') }}</strong>
            </article>
            <article class="ft-res-box">
              <small>🌿 {{ txt('છાણિયું / કમ્પોસ્ટ ખાતર', 'गोबर / कम्पोस्ट खाद', 'Compost / FYM') }}</small>
              <strong>{{ calcResult().compostTons }} {{ txt('ટન', 'टन', 'Tons') }}</strong>
            </article>
          </div>

          <button type="button" class="button button-primary" (click)="speakCalc()">
            <svg lucideVolume2 [size]="16"></svg> {{ txt('ગણતરી સાંભળો', 'गणना सुनें', 'Listen Calculation') }}
          </button>
          <p class="ft-note">{{ txt('નોંધ: આ સામાન્ય અંદાજ છે. માટી પરીક્ષણ (Soil Health Card) અને સ્થાનિક કૃષિ અધિકારીની સલાહ મુજબ ફેરફાર કરવો.', 'नोट: यह सामान्य अनुमान है। मिट्टी जाँच रिपोर्ट और कृषि अधिकारी की सलाह अनुसार उपयोग करें।', 'Note: General estimate. Adjust according to your Soil Health Card and local agricultural officer.') }}</p>
        </section>
      }

      @if (activeTab() === 'mix') {
        <section class="ft-card">
          <h2>🧪 {{ txt('કયા ખાતર/દવા સાથે ભેળવી શકાય અને કયા નહીં?', 'कौन से खाद/दवा मिला सकते हैं और कौन से नहीं?', 'Fertilizer & Spray Compatibility Guide') }}</h2>
          <div class="ft-mix-grid">
            <article class="ft-mix-box ok">
              <h3>✅ {{ txt('સાથે ભેળવી શકાય (Safe to Mix)', 'साथ मिला सकते हैं', 'Safe to Mix') }}</h3>
              <ul>
                <li>{{ txt('યુરિયા + પોટાશ (MOP) — વાપરતા પહેલા જ ભેળવવું', 'यूरिया + पोटाश (MOP) — उपयोग से तुरंत पहले मिलाएँ', 'Urea + Potash (MOP) — mix just before applying') }}</li>
                <li>{{ txt('DAP + પોટાશ (MOP) — પાયાના ખાતર તરીકે સલામત', 'DAP + पोटाश — बुवाई में साथ दे सकते हैं', 'DAP + Potash — safe together as basal dose') }}</li>
                <li>{{ txt('છાણિયું ખાતર + ટ્રાયકોડર્મા / જૈવિક ખાતર (PSB/Azotobacter)', 'गोबर खाद + ट्राइकोडर्मा / जैविक खाद', 'Compost/FYM + Trichoderma / Bio-fertilizers') }}</li>
                <li>{{ txt('NPK 19:19:19 + સૂક્ષ્મ તત્વ (Micronutrient) — છંટકાવ માટે', 'NPK 19:19:19 + सूक्ष्म पोषक तत्व', 'NPK 19:19:19 + Chelated Micronutrients') }}</li>
              </ul>
            </article>
            <article class="ft-mix-box warn">
              <h3>❌ {{ txt('ક્યારેય સાથે ન ભેળવો (Do NOT Mix)', 'कभी साथ न मिलाएँ', 'Do NOT Mix Together') }}</h3>
              <ul>
                <li>{{ txt('DAP + કેલ્શિયમ નાઇટ્રેટ / ચૂનો — ગાંઠા પડી જાય છે', 'DAP + कैल्शियम नाइट्रेट / चूना — गाठें बन जाती हैं', 'DAP + Calcium Nitrate / Lime — causes clumping') }}</li>
                <li>{{ txt('સલ્ફર / બોર્ડો મિશ્રણ + તેલી દવા કે જૈવિક ફૂગનાશક', 'सल्फर / बोर्डो मिश्रण + जैविक फफूंदनाशी', 'Sulphur / Copper (Bordeaux) + Bio-fungicides') }}</li>
                <li>{{ txt('ટ્રાયકોડર્મા + રાસાયણિક ફૂગનાશક દવા — જૈવિક અસર નાશ પામે છે', 'ट्राइकोडर्मा + रासायनिक फफूंदनाशी — जीवाणु मर जाते हैं', 'Trichoderma + Chemical Fungicide — kills beneficial microbes') }}</li>
                <li>{{ txt('યુરિયા + સુપર ફોસ્ફેટ (SSP) લાંબો સમય રાખવું નહીં', 'यूरिया + SSP को मिलाकर ज़्यादा देर न रखें', 'Do not store Urea + SSP mixed together') }}</li>
              </ul>
            </article>
          </div>
        </section>
      }

      @if (activeTab() === 'soil') {
        <section class="ft-card">
          <h2>📄 {{ txt('માટી હેલ્થ કાર્ડ તપાસ (Soil Health Card Helper)', 'मिट्टी स्वास्थ्य कार्ड जाँच', 'Soil Health Card Helper') }}</h2>
          <div class="ft-form-grid">
            <label class="ft-field">
              <span>{{ txt('જમીનનો pH (આંક)', 'मिट्टी का pH', 'Soil pH') }}</span>
              <input type="number" step="0.1" min="4" max="10" [ngModel]="soilPh()" (ngModelChange)="soilPh.set(+$event || 7)" name="soilPh" />
            </label>
            <label class="ft-field">
              <span>{{ txt('નાઇટ્રોજન (N)', 'नाइट्रोजन (N)', 'Nitrogen (N)') }}</span>
              <select [ngModel]="soilN()" (ngModelChange)="soilN.set($event)" name="soilN">
                <option value="low">{{ txt('ઓછો (Low)', 'कम (Low)', 'Low') }}</option>
                <option value="medium">{{ txt('મધ્યમ (Medium)', 'मध्यम (Medium)', 'Medium') }}</option>
                <option value="high">{{ txt('વધુ (High)', 'अधिक (High)', 'High') }}</option>
              </select>
            </label>
            <label class="ft-field">
              <span>{{ txt('ફોસ્ફરસ (P)', 'फॉस्फोरस (P)', 'Phosphorus (P)') }}</span>
              <select [ngModel]="soilP()" (ngModelChange)="soilP.set($event)" name="soilP">
                <option value="low">{{ txt('ઓછો (Low)', 'कम (Low)', 'Low') }}</option>
                <option value="medium">{{ txt('મધ્યમ (Medium)', 'मध्यम (Medium)', 'Medium') }}</option>
                <option value="high">{{ txt('વધુ (High)', 'अधिक (High)', 'High') }}</option>
              </select>
            </label>
          </div>
          <div class="ft-soil-advice">
            <strong>💡 {{ txt('માટી સલાહ:', 'मिट्टी सलाह:', 'Soil Advice:') }}</strong>
            <p>{{ soilAdviceText() }}</p>
          </div>

          <h2 style="margin-top:8px;">📞 {{ txt('એક ક્લિક ખેડૂત હેલ્પલાઇન', 'एक क्लिक किसान हेल्पलाइन', 'One-Tap Kisan Helpline') }}</h2>
          <div class="ft-helpline-grid">
            <a class="ft-help-card" href="tel:18001801551">
              <svg lucidePhone [size]="20"></svg>
              <div>
                <strong>{{ txt('કિસાન કોલ સેન્ટર (મફત)', 'किसान कॉल सेंटर (मुफ़्त)', 'Kisan Call Center (Toll-Free)') }}</strong>
                <span>1800-180-1551</span>
              </div>
            </a>
            <a class="ft-help-card" href="tel:155261">
              <svg lucidePhone [size]="20"></svg>
              <div>
                <strong>{{ txt('PM-KISAN હેલ્પલાઇન', 'PM-KISAN हेल्पलाइन', 'PM-KISAN Helpline') }}</strong>
                <span>155261</span>
              </div>
            </a>
            <a class="ft-help-card" href="tel:14447">
              <svg lucidePhone [size]="20"></svg>
              <div>
                <strong>{{ txt('પાક વીમા હેલ્પલાઇન (PMFBY)', 'फसल बीमा हेल्पलाइन', 'Crop Insurance (PMFBY)') }}</strong>
                <span>14447</span>
              </div>
            </a>
          </div>
        </section>
      }
    </section>
  `,
  styles: [`
    .ft-page { display: grid; gap: 16px; }
    .ft-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
    .ft-head h1 { margin: 4px 0 0; font-family: var(--font-display); font-size: 22px; color: #14532d; }
    .ft-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
    .ft-tabs button { min-height: 40px; padding: 0 14px; border-radius: 999px; border: 1.5px solid #cde0d1; background: #fff; color: #1f3c26; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; }
    .ft-tabs button.active { background: #15803d; border-color: #15803d; color: #fff; }
    .ft-card { display: grid; gap: 14px; padding: 18px; background: #fff; border: 1px solid #d9e7dc; border-radius: 20px; }
    .ft-card h2 { margin: 0; font-size: 17px; color: #14532d; }
    .ft-form-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
    .ft-field { display: grid; gap: 6px; }
    .ft-field span { font-size: 12.5px; font-weight: 700; color: #243b2a; }
    .ft-field input, .ft-field select { min-height: 44px; padding: 8px 12px; border: 1.5px solid #cde0d1; border-radius: 12px; background: #f8fcf9; font: inherit; font-size: 14px; }
    .ft-results-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 10px; }
    .ft-res-box { display: grid; gap: 4px; padding: 12px 14px; background: #f8fcf9; border: 1px solid #dce9df; border-radius: 14px; }
    .ft-res-box.seed { background: #ecfdf5; border-color: #86efac; }
    .ft-res-box small { font-size: 12px; color: #475e4d; font-weight: 650; }
    .ft-res-box strong { font-size: 16px; color: #14532d; }
    .ft-note { margin: 0; font-size: 12px; color: #546958; }
    .ft-mix-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .ft-mix-box { padding: 14px; border-radius: 16px; border: 1.5px solid #cde9cf; }
    .ft-mix-box.ok { background: #f3fbf4; border-color: #86efac; }
    .ft-mix-box.warn { background: #fff7f5; border-color: #fecaca; }
    .ft-mix-box h3 { margin: 0 0 8px; font-size: 15px; color: #143620; }
    .ft-mix-box ul { margin: 0; padding-left: 18px; display: grid; gap: 6px; font-size: 13px; color: #243b2a; }
    .ft-soil-advice { padding: 14px; background: #f3fbf4; border: 1px solid #9dd4a5; border-radius: 14px; }
    .ft-soil-advice p { margin: 6px 0 0; font-size: 13.5px; color: #143620; line-height: 1.55; }
    .ft-helpline-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
    .ft-help-card { display: flex; align-items: center; gap: 12px; padding: 12px 14px; background: #ecfdf5; border: 1.5px solid #86efac; border-radius: 14px; color: #14532d; text-decoration: none; }
    .ft-help-card strong { display: block; font-size: 13.5px; }
    .ft-help-card span { font-size: 15px; font-weight: 800; color: #15803d; }
    @media (max-width: 780px) { .ft-form-grid, .ft-mix-grid { grid-template-columns: 1fr; } }
  `]
})
export class FarmToolsComponent {
  private readonly language = inject(LanguageService);
  private readonly speech = inject(SpeechService);

  readonly backHome = output<void>();

  protected readonly crops = CALC_CROPS;
  protected readonly activeTab = signal<'calc' | 'mix' | 'soil'>('calc');
  protected readonly selectedCropKey = signal('cotton');
  protected readonly areaValue = signal(1);
  protected readonly areaUnit = signal<'acre' | 'vigha' | 'hectare'>('acre');

  protected readonly soilPh = signal(7.2);
  protected readonly soilN = signal<'low' | 'medium' | 'high'>('medium');
  protected readonly soilP = signal<'low' | 'medium' | 'high'>('medium');

  protected readonly calcResult = computed(() => {
    const spec = this.crops.find(c => c.key === this.selectedCropKey()) ?? this.crops[0];
    const val = Math.max(0.1, Number(this.areaValue()) || 1);
    const acres = this.areaUnit() === 'hectare' ? val * 2.471 : this.areaUnit() === 'vigha' ? val * 0.4 : val;
    const ureaKg = Math.round(spec.ureaKgPerAcre * acres);
    const dapKg = Math.round(spec.dapKgPerAcre * acres);
    return {
      cropName: this.cropLabel(spec),
      seedKg: +(spec.seedKgPerAcre * acres).toFixed(1),
      ureaKg,
      ureaBags: +(ureaKg / 45).toFixed(1),
      dapKg,
      dapBags: +(dapKg / 50).toFixed(1),
      mopKg: Math.round(spec.mopKgPerAcre * acres),
      compostTons: +(spec.compostTonsPerAcre * acres).toFixed(1)
    };
  });

  protected readonly soilAdviceText = computed(() => {
    const ph = Number(this.soilPh()) || 7;
    const phMsg = ph < 6.2
      ? this.txt('જમીન એસિડિક છે (pH < 6.2) — કૃષિ ચૂનો અને છાણિયું ખાતર ઉમેરો.', 'मिट्टी अम्लीय है — कृषि चूना व गोबर खाद मिलाएँ।', 'Soil is acidic — add agricultural lime and compost.')
      : ph > 8.0
        ? this.txt('જમીન ખારી/આલ્કલાઇન છે (pH > 8.0) — જીપ્સમ અને સારું છાણિયું ખાતર આપો.', 'मिट्टी क्षारीय है — जिप्सम और गोबर खाद डालें।', 'Soil is alkaline — apply gypsum and organic compost.')
        : this.txt('જમીનનો pH ઉત્તમ (6.2–8.0) છે.', 'मिट्टी का pH संतुलित (6.2–8.0) है।', 'Soil pH is balanced (6.2–8.0).');
    const nMsg = this.soilN() === 'low'
      ? this.txt('નાઇટ્રોજન ઓછો છે: તબક્કાવાર યુરિયા અથવા લીલું ખાતર આપો.', 'नाइट्रोजन कम है: चरणबद्ध यूरिया या हरी खाद दें।', 'Nitrogen is low: apply split urea or green manure.')
      : this.soilN() === 'high'
        ? this.txt('નાઇટ્રોજન પૂરતો છે: યુરિયા 25% ઘટાડો.', 'नाइट्रोजन पर्याप्त है: यूरिया 25% कम डालें।', 'Nitrogen is high: reduce urea by 25%.')
        : this.txt('નાઇટ્રોજન મધ્યમ છે: સામાન્ય ભલામણ મુજબ આપો.', 'नाइट्रोजन मध्यम है: सामान्य मात्रा दें।', 'Nitrogen is medium: follow standard crop dose.');
    const pMsg = this.soilP() === 'low'
      ? this.txt('ફોસ્ફરસ ઓછો છે: વાવણી સમયે DAP/SSP + PSB જૈવિક ખાતર આપો.', 'फॉस्फोरस कम है: बुवाई में DAP/SSP व PSB दें।', 'Phosphorus is low: apply DAP/SSP + PSB at sowing.')
      : this.txt('ફોસ્ફરસ સંતુલિત છે.', 'फॉस्फोरस संतुलित है।', 'Phosphorus is adequate.');
    return `${phMsg} ${nMsg} ${pMsg}`;
  });

  protected txt(gu: string, hi: string, en: string): string {
    const l = this.language.language();
    return l === 'hi' ? hi : l === 'en' ? en : gu;
  }

  protected cropLabel(c: CropCalcSpec): string {
    return this.txt(c.gu, c.hi, c.en);
  }

  protected speakCalc(): void {
    const r = this.calcResult();
    const text = this.txt(
      `${r.cropName} માટે જરૂરી બિયારણ ${r.seedKg} કિલો, યુરિયા ${r.ureaKg} કિલો, ડીએપી ${r.dapKg} કિલો, પોટાશ ${r.mopKg} કિલો અને છાણિયું ખાતર ${r.compostTons} ટન.`,
      `${r.cropName} के लिए आवश्यक बीज ${r.seedKg} किलो, यूरिया ${r.ureaKg} किलो, डीएपी ${r.dapKg} किलो, पोटाश ${r.mopKg} किलो और गोबर खाद ${r.compostTons} टन।`,
      `For ${r.cropName}, you need ${r.seedKg} kg seed, ${r.ureaKg} kg Urea, ${r.dapKg} kg DAP, ${r.mopKg} kg Potash, and ${r.compostTons} tons compost.`
    );
    this.speech.speak(text);
  }
}
