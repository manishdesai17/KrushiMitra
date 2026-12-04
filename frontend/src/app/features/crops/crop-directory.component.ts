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

        <!-- 12-Page Illustrated Pak Booklet Navigation -->
        <section class="cd-book-nav">
          <div class="cd-book-top">
            <strong>📖 {{ txt('પાક માર્ગદર્શિકા પુસ્તિકા — પાનું', 'फसल मार्गदर्शिका पुस्तिका — पृष्ठ', 'Illustrated Pak Booklet — Page') }} {{ bookPage() }} / 12</strong>
            <div class="cd-book-actions">
              <button type="button" class="button button-outline" (click)="viewAllPages.set(!viewAllPages())">
                {{ viewAllPages() ? txt('પાના મુજબ જુઓ (1–12)', 'पृष्ठ अनुसार देखें', 'Page-by-Page View') : txt('બધા 12 પાના એકસાથે જુઓ', 'सभी 12 पृष्ठ एक साथ देखें', 'View All 12 Pages') }}
              </button>
              @if (!viewAllPages()) {
                <button type="button" class="button button-quiet" [disabled]="bookPage() <= 1" (click)="setBookPage(bookPage() - 1)">◀ {{ txt('પાછલું', 'पिछला', 'Prev') }}</button>
                <button type="button" class="button button-primary" [disabled]="bookPage() >= 12" (click)="setBookPage(bookPage() + 1)">{{ txt('આગળ', 'अगला', 'Next') }} ▶</button>
              }
            </div>
          </div>
          <div class="cd-chapter-pills">
            @for (ch of chapters; track ch.num) {
              <button type="button" [class.active]="!viewAllPages() && bookPage() === ch.num" (click)="viewAllPages.set(false); setBookPage(ch.num)">
                <span>{{ ch.num }}.</span> {{ txt(ch.gu, ch.hi, ch.en) }}
              </button>
            }
          </div>
        </section>

        <!-- 12 Illustrated Pages -->
        <section class="cd-book-pages">
          @if (viewAllPages() || bookPage() === 1) {
            <article class="cd-page-card">
              <div class="cd-page-head"><span class="cd-page-num">1 / 12</span><h2>🌾 {{ txt('પાક ઓળખ, ઋતુ અને મુખ્ય ઉપયોગ', 'फसल पहचान, मौसम और उपयोग', 'Crop Identity, Season & Benefits') }}</h2></div>
              <div class="cd-page-body">
                <img [src]="crop.image" [alt]="cropTitle(crop)" class="cd-page-photo" />
                <div class="cd-page-text">
                  <p><strong>{{ txt('નામ:', 'नाम:', 'Names:') }}</strong> {{ crop.nameGu }} · {{ crop.nameHi }} · {{ crop.nameEn }}</p>
                  <p><strong>{{ txt('વર્ગ અને ઋતુ:', 'श्रेणी व मौसम:', 'Category & Season:') }}</strong> {{ categoryLabel(crop.category) }} — {{ loc(crop.season) }}</p>
                  <p><strong>{{ txt('પાક અવધિ:', 'अवधि:', 'Crop Duration:') }}</strong> {{ loc(crop.durationDays) }}</p>
                  <p><strong>{{ txt('ઉપયોગ અને ફાયદા:', 'उपयोग व लाभ:', 'Uses & Benefits:') }}</strong> {{ loc(crop.usesBenefits) }}</p>
                </div>
              </div>
            </article>
          }

          @if (viewAllPages() || bookPage() === 2) {
            <article class="cd-page-card">
              <div class="cd-page-head"><span class="cd-page-num">2 / 12</span><h2>🏞️ {{ txt('અનુકૂળ જમીન, ખેતર અને આબોહવા', 'अनुकूल मिट्टी, खेत और जलवायु', 'Suitable Soil, Farm & Climate') }}</h2></div>
              <div class="cd-page-body">
                <img [src]="crop.image" [alt]="cropTitle(crop)" class="cd-page-photo" />
                <div class="cd-page-text">
                  <p><strong>{{ txt('જમીન અને pH:', 'मिट्टी व pH:', 'Soil & pH:') }}</strong> {{ loc(crop.soilFarm) }}</p>
                  <p><strong>{{ txt('વાવણીનો શ્રેષ્ઠ સમય:', 'बुवाई का श्रेष्ठ समय:', 'Best Sowing Window:') }}</strong> {{ loc(crop.sowingTime) }}</p>
                  <p><strong>{{ txt('આબોહવા અને પાણી:', 'जलवायु व पानी:', 'Climate & Water:') }}</strong> {{ loc(crop.climateWater) }}</p>
                </div>
              </div>
            </article>
          }

          @if (viewAllPages() || bookPage() === 3) {
            <article class="cd-page-card">
              <div class="cd-page-head"><span class="cd-page-num">3 / 12</span><h2>🚜 {{ txt('જમીન તૈયારી અને બીજ માવજત', 'भूमि तैयारी और बीज उपचार', 'Land Preparation & Seed Treatment') }}</h2></div>
              <div class="cd-page-body">
                <div class="cd-page-illus"><app-crop-growth-illustration [cropName]="crop.nameEn" [day]="1" [totalDays]="110" stage="emergence" [altText]="cropTitle(crop)" [dayLabel]="txt('દિવસ', 'दिन', 'Day')" /></div>
                <div class="cd-page-text">
                  <p><strong>{{ txt('1. ઊંડી ખેડ:', '1. गहरी जुताई:', '1. Deep Ploughing:') }}</strong> {{ txt('વાવણીના 15 દિવસ પહેલા ઊંડી ખેડ કરી ખેતર તડકે તપાવો અને ઢેફાં ભાંગી સમતલ કરો.', 'बुवाई से 15 दिन पहले गहरी जुताई कर खेत को धूप में तपाएँ और समतल करें।', 'Deep-plough 15 days before sowing, solarize soil, and level the field.') }}</p>
                  <p><strong>{{ txt('2. છાણિયું ખાતર:', '2. गोबर खाद:', '2. Organic Manure:') }}</strong> {{ txt('છેલ્લી ખેડ વખતે એકરે 4–5 ટન સારું કોહવાયેલું છાણિયું ખાતર જમીનમાં ભેળવો.', 'अंतिम जुताई पर प्रति एकड़ 4–5 टन सड़ी गोबर खाद मिट्टी में मिलाएँ।', 'Incorporate 4–5 tons well-rotted FYM per acre during final tillage.') }}</p>
                  <p><strong>{{ txt('3. બીજ માવજત:', '3. बीज उपचार:', '3. Seed Treatment:') }}</strong> {{ txt('મૂળના રોગથી બચવા બીજને ટ્રાયકોડર્મા (5 ગ્રામ/કિલો) અથવા રાઈઝોબિયમથી પટ આપી છાંયડે સુકવો.', 'जड़ रोग से बचाव हेतु बीज को ट्राइकोडर्मा (5 ग्राम/किग्रा) से उपचारित कर छाया में सुखाएँ।', 'Treat seeds with Trichoderma (5 g/kg) or bio-culture and shade-dry before sowing.') }}</p>
                </div>
              </div>
            </article>
          }

          @if (viewAllPages() || bookPage() === 4) {
            <article class="cd-page-card">
              <div class="cd-page-head"><span class="cd-page-num">4 / 12</span><h2>🌱 {{ txt('વાવણી પદ્ધતિ, બિયારણ દર અને અંતર', 'बुवाई विधि, बीज दर और दूरी', 'Sowing Method, Seed Rate & Spacing') }}</h2></div>
              <div class="cd-page-body">
                <img [src]="crop.image" [alt]="cropTitle(crop)" class="cd-page-photo" />
                <div class="cd-page-text">
                  <p><strong>{{ txt('વાવણીની રીત:', 'बुवाई विधि:', 'Sowing Method:') }}</strong> {{ loc(crop.sowingMethod) }}</p>
                  <p><strong>{{ txt('બિયારણ દર અને અંતર:', 'बीज दर व दूरी:', 'Seed Rate & Spacing:') }}</strong> {{ loc(crop.seedRateSpacing) }}</p>
                  <p><strong>{{ txt('વાવણી સમય:', 'बुवाई समय:', 'Sowing Time:') }}</strong> {{ loc(crop.sowingTime) }}</p>
                </div>
              </div>
            </article>
          }

          @if (viewAllPages() || bookPage() === 5) {
            <article class="cd-page-card">
              <div class="cd-page-head"><span class="cd-page-num">5 / 12</span><h2>🌿 {{ txt('ઉગાવો અને શરૂઆતની વૃદ્ધિ (દિવસ 1–25)', 'अंकुरण व शुरुआती बढ़वार (दिन 1–25)', 'Germination & Early Care (Day 1–25)') }}</h2></div>
              <div class="cd-page-body">
                <div class="cd-page-illus"><app-crop-growth-illustration [cropName]="crop.nameEn" [day]="12" [totalDays]="110" stage="emergence" [altText]="cropTitle(crop)" [dayLabel]="txt('દિવસ', 'दिन', 'Day')" /></div>
                <div class="cd-page-text">
                  <p><strong>{{ txt('ઉગાવો (દિવસ 5–10):', 'अंकुरण (दिन 5–10):', 'Germination (Day 5–10):') }}</strong> {{ txt('હળવો ભેજ જાળવો; ખાલી જગ્યાએ 7મા દિવસે ફરી બીજ વાવીને (Gap filling) છોડ સંખ્યા પૂરી કરો.', 'हल्की नमी बनाए रखें; खाली जगह पर 7वें दिन पुनः बीज बोकर पौध संख्या पूरी करें।', 'Maintain light moisture; fill gaps by Day 7 to ensure full plant population.') }}</p>
                  <p><strong>{{ txt('પારવણી અને નીંદામણ (દિવસ 18–25):', 'विरलीकरण व निराई (दिन 18–25):', 'Thinning & Weeding (Day 18–25):') }}</strong> {{ txt('વધારાના નબળા છોડ દૂર કરી એક જગ્યાએ તંદુરસ્ત છોડ રાખો અને પહેલું હાથ નીંદામણ કરો.', 'कमजोर पौधे हटाकर स्वस्थ पौधे रखें और पहली निराई-गुड़ाई करें।', 'Thin out weak seedlings and complete first manual weeding/inter-cultivation.') }}</p>
                </div>
              </div>
            </article>
          }

          @if (viewAllPages() || bookPage() === 6) {
            <article class="cd-page-card">
              <div class="cd-page-head"><span class="cd-page-num">6 / 12</span><h2>💧 {{ txt('પિયત અને ખાતર વ્યવસ્થાપન', 'सिंचाई और खाद प्रबंधन', 'Irrigation & Fertilizer Schedule') }}</h2></div>
              <div class="cd-page-body">
                <img [src]="crop.image" [alt]="cropTitle(crop)" class="cd-page-photo" />
                <div class="cd-page-text">
                  <p><strong>{{ txt('પિયત સમયપત્રક:', 'सिंचाई समय-सारिणी:', 'Irrigation Schedule:') }}</strong> {{ loc(crop.climateWater) }}</p>
                  <p><strong>{{ txt('ખાતર માત્રા (એકર દીઠ):', 'खाद मात्रा (प्रति एकड़):', 'Fertilizer Dose (Per Acre):') }}</strong> {{ loc(crop.fertilizerDose) }}</p>
                  <p><strong>{{ txt('ધ્યાન રાખવાની બાબત:', 'सावधानी:', 'Important Tip:') }}</strong> {{ txt('ખાતર હંમેશા હળવા પિયત પછી અથવા ભેજવાળી જમીનમાં આપવું જેથી મૂળ સારી રીતે શોષી શકે.', 'खाद हमेशा हल्की सिंचाई के बाद या नमी वाली मिट्टी में दें ताकि जड़ें ठीक से सोख सकें।', 'Apply top-dress fertilizer in moist soil after light irrigation for best uptake.') }}</p>
                </div>
              </div>
            </article>
          }

          @if (viewAllPages() || bookPage() === 7) {
            <article class="cd-page-card">
              <div class="cd-page-head"><span class="cd-page-num">7 / 12</span><h2>🌼 {{ txt('વાનસ્પતિક વૃદ્ધિ, ફૂલ અને દાણા/ફળ વિકાસ', 'वानस्पतिक बढ़वार, फूल और फल/दाना विकास', 'Vegetative, Flowering & Fruit/Grain Dev') }}</h2></div>
              <div class="cd-page-body">
                <div class="cd-page-illus"><app-crop-growth-illustration [cropName]="crop.nameEn" [day]="60" [totalDays]="110" stage="flowering" [altText]="cropTitle(crop)" [dayLabel]="txt('દિવસ', 'दिन', 'Day')" /></div>
                <div class="cd-page-text">
                  <p><strong>{{ txt('ફૂલ અવસ્થા:', 'फूल अवस्था:', 'Flowering Stage:') }}</strong> {{ txt('ફૂલ આવતી વખતે પાણીની અછત ન પડવા દો અને બોરોન/સૂક્ષ્મ તત્વોનો હળવો છંટકાવ મદદરૂપ થાય છે.', 'फूल आते समय पानी की कमी न होने दें; सूक्ष्म पोषक तत्वों का हल्का छिड़काव लाभकारी है।', 'Avoid water stress at flowering; balanced micronutrient spray supports better fruit/grain set.') }}</p>
                  <p><strong>{{ txt('દાણા/ફળ ભરાવ:', 'दाना/फल भराव:', 'Grain/Fruit Filling:') }}</strong> {{ txt('ખેતરમાં સતત નિરીક્ષણ રાખો; ફૂલ કે નાના ફળ ખરતા અટકાવવા 0:52:34 અથવા પોટાશયુક્ત ખાતર આપો.', 'खेत की नियमित निगरानी रखें; फूल व फल झड़ने से रोकने हेतु पोटाश युक्त खाद दें।', 'Inspect field daily; potassium support strengthens fruit/grain size and weight.') }}</p>
                </div>
              </div>
            </article>
          }

          @if (viewAllPages() || bookPage() === 8) {
            <article class="cd-page-card warn">
              <div class="cd-page-head"><span class="cd-page-num">8 / 12</span><h2>🍂 {{ txt('રોગ (Disease) — ઓળખ, ફોટો અને ઉપાય', 'रोग (Disease) — पहचान, फोटो और उपाय', 'Diseases — Photo, Symptoms & Safe Cure') }}</h2></div>
              <div class="cd-page-body">
                <img [src]="crop.diseaseImage" [alt]="cropTitle(crop) + ' Disease'" class="cd-page-photo" />
                <div class="cd-page-text">
                  <p><strong>{{ txt('મુખ્ય રોગો:', 'मुख्य रोग:', 'Major Diseases:') }}</strong> {{ loc(crop.diseases) }}</p>
                  <p><strong>{{ txt('નિવારણ:', 'रोकथाम:', 'Prevention:') }}</strong> {{ txt('રોગપ્રતિકારક જાત વાવો, બીજ માવજત કરો અને ખેતરમાં પાણી ભરાતું અટકાવો.', 'रोगरोधी किस्म बोएँ, बीज उपचार करें और खेत में जलभराव न होने दें।', 'Use resistant varieties, seed treatment, and proper drainage.') }}</p>
                  <p><strong>{{ txt('ઉપાય:', 'उपचार:', 'Treatment:') }}</strong> {{ txt('શરૂઆતના લક્ષણ દેખાતા જ ટ્રાયકોડર્મા અથવા કૃષિ અધિકારીની સલાહ મુજબ યોગ્ય ફૂગનાશકનો છંટકાવ કરો.', 'शुरुआती लक्षण दिखने पर ट्राइकोडर्मा या कृषि अधिकारी की सलाह से उचित फफूंदनाशी का छिड़काव करें।', 'At early symptoms, apply Trichoderma or an officer-approved fungicide per label dose.') }}</p>
                </div>
              </div>
            </article>
          }

          @if (viewAllPages() || bookPage() === 9) {
            <article class="cd-page-card warn">
              <div class="cd-page-head"><span class="cd-page-num">9 / 12</span><h2>🐛 {{ txt('જીવાત અને ઈયળ — ફોટો અને નિયંત્રણ', 'कीट व इल्ली — फोटो और नियंत्रण', 'Insects & Pests — Photo & Control') }}</h2></div>
              <div class="cd-page-body">
                <img [src]="crop.pestImage" [alt]="cropTitle(crop) + ' Pest'" class="cd-page-photo" />
                <div class="cd-page-text">
                  <p><strong>{{ txt('મુખ્ય જીવાતો:', 'मुख्य कीट:', 'Major Pests:') }}</strong> {{ loc(crop.pestsEyalKitanu) }}</p>
                  <p><strong>{{ txt('જૈવિક નિયંત્રણ:', 'जैविक नियंत्रण:', 'Organic Control:') }}</strong> {{ txt('એકરે 5–6 ફેરોમોન ટ્રેપ અને 10 પીળા ચીકણા ટ્રેપ લગાવો; લીમડાનું તેલ (1500 ppm, 30 ml/15 લિ. પંપ) છાંટો.', 'प्रति एकड़ 5–6 फेरोमोन ट्रैप व 10 पीले ट्रैप लगाएँ; नीम तेल (30 ml/15L पंप) का छिड़काव करें।', 'Install 5–6 pheromone traps & 10 yellow sticky traps/acre; spray neem oil (30 ml/15L pump).') }}</p>
                  <p><strong>{{ txt('રાહ સમય (Waiting Period):', 'प्रतीक्षा अवधि:', 'Pre-Harvest Safety:') }}</strong> {{ txt('રાસાયણિક દવા છાંટ્યા પછી લણણી પહેલા 7–14 દિવસ રાહ જુઓ.', 'रासायनिक छिड़काव के बाद कटाई से 7–14 दिन पहले तक प्रतीक्षा करें।', 'Wait 7–14 days after any approved chemical spray before harvesting.') }}</p>
                </div>
              </div>
            </article>
          }

          @if (viewAllPages() || bookPage() === 10) {
            <article class="cd-page-card warn">
              <div class="cd-page-head"><span class="cd-page-num">10 / 12</span><h2>🌿 {{ txt('નીંદણ, પોષણ ઊણપ અને હવામાન રક્ષણ', 'खरपतवार, पोषण कमी व मौसम सुरक्षा', 'Weeds, Nutrient & Weather Stress') }}</h2></div>
              <div class="cd-page-body">
                <img [src]="crop.weedImage" [alt]="cropTitle(crop) + ' Weeds'" class="cd-page-photo" />
                <div class="cd-page-text">
                  <p><strong>{{ txt('ઉકેલ અને નીંદણ:', 'समाधान व खरपतवार:', 'Solution & Weeds:') }}</strong> {{ loc(crop.solution) }}</p>
                  <p><strong>{{ txt('પીળાશ અને પાન વળવા:', 'पीलापन व पत्ता मरोड़:', 'Yellowing & Leaf Curl:') }}</strong> {{ txt('નાઇટ્રોજન/ઝિંકની ઊણપ કે પાણી ભરાવાથી પાન પીળા પડે છે — નિતાર સુધારો અને સૂક્ષ્મ તત્વો આપો.', 'नाइट्रोजन/जिंक कमी या जलभराव से पीलापन आता है — जल निकासी सुधारें व सूक्ष्म तत्व दें।', 'Fix waterlogging first; apply foliar micronutrients if deficiency yellowing appears.') }}</p>
                  <p><strong>{{ txt('હવામાન ચેતવણી:', 'मौसम चेतावनी:', 'Weather Care:') }}</strong> {{ txt('ભારે વરસાદ પહેલા નીક સાફ રાખો; ગરમી/લૂ સમયે સાંજે હળવું પિયત આપો.', 'भारी बारिश से पहले जल निकासी नालियाँ साफ रखें; लू के समय शाम को हल्की सिंचाई करें।', 'Clear drainage channels before rain; give light evening irrigation during heatwaves.') }}</p>
                </div>
              </div>
            </article>
          }

          @if (viewAllPages() || bookPage() === 11) {
            <article class="cd-page-card">
              <div class="cd-page-head"><span class="cd-page-num">11 / 12</span><h2>✂️ {{ txt('પરિપક્વતા, કાપણી અને સંગ્રહ', 'पकना, कटाई और भंडारण', 'Maturity, Harvesting & Safe Storage') }}</h2></div>
              <div class="cd-page-body">
                <div class="cd-page-illus"><app-crop-growth-illustration [cropName]="crop.nameEn" [day]="105" [totalDays]="110" stage="harvest" [altText]="cropTitle(crop)" [dayLabel]="txt('દિવસ', 'दिन', 'Day')" /></div>
                <div class="cd-page-text">
                  <p><strong>{{ txt('કાપણીની રીત:', 'कटाई विधि:', 'How to Harvest:') }}</strong> {{ loc(crop.harvestCutMethod) }}</p>
                  <p><strong>{{ txt('સુરક્ષિત સંગ્રહ (Storage):', 'सुरक्षित भंडारण (Storage):', 'Safe Storage:') }}</strong> {{ loc(crop.storageMethod) }}</p>
                </div>
              </div>
            </article>
          }

          @if (viewAllPages() || bookPage() === 12) {
            <article class="cd-page-card profit">
              <div class="cd-page-head"><span class="cd-page-num">12 / 12</span><h2>💰 {{ txt('ખર્ચ, ઉત્પાદન, નફો અને સરકારી સહાય', 'लागत, उत्पादन, लाभ व सरकारी योजना', 'Cost, Yield, Profit & Govt Schemes') }}</h2></div>
              <div class="cd-page-body">
                <img [src]="crop.image" [alt]="cropTitle(crop)" class="cd-page-photo" />
                <div class="cd-page-text">
                  <p><strong>{{ txt('અંદાજિત ખર્ચ:', 'अनुमानित लागत:', 'Est. Cost:') }}</strong> {{ loc(crop.cultivationCost) }}</p>
                  <p><strong>{{ txt('ઉત્પાદન:', 'उत्पादन:', 'Production:') }}</strong> {{ loc(crop.production) }}</p>
                  <p><strong>{{ txt('બજાર ભાવ:', 'बाज़ार भाव:', 'Market Price:') }}</strong> {{ loc(crop.marketPrice) }}</p>
                  <p><strong>{{ txt('ચોખ્ખો નફો:', 'शुद्ध लाभ:', 'Net Profit:') }}</strong> {{ loc(crop.profitEstimate) }}</p>
                  <p><strong>{{ txt('સરકારી સહાય:', 'सरकारी योजना:', 'Govt Support:') }}</strong> {{ loc(crop.govtScheme) }}</p>
                  <p style="font-size:12px;color:#475569;">ℹ️ {{ txt('કૃષિ હેલ્પલાઇન: 1800-180-1551 (ICAR / રાજ્ય કૃષિ યુનિવર્સિટી માર્ગદર્શિકા).', 'कृषि हेल्पलाइन: 1800-180-1551 (ICAR / कृषि विश्वविद्यालय दिशानिर्देश).', 'Agri Helpline: 1800-180-1551 (ICAR / State Agri University guidelines).') }}</p>
                </div>
              </div>
            </article>
          }

          @if (!viewAllPages()) {
            <div class="cd-book-footer">
              <button type="button" class="button button-outline" [disabled]="bookPage() <= 1" (click)="setBookPage(bookPage() - 1)">◀ {{ txt('પાછલું પાનું', 'पिछला पृष्ठ', 'Previous Page') }}</button>
              <span>{{ bookPage() }} / 12</span>
              <button type="button" class="button button-primary" [disabled]="bookPage() >= 12" (click)="setBookPage(bookPage() + 1)">{{ txt('આગળનું પાનું', 'अगला पृष्ठ', 'Next Page') }} ▶</button>
            </div>
          }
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
    .cd-book-nav { background: #fff; border: 1px solid #d9e7dc; border-radius: 18px; padding: 14px; display: grid; gap: 10px; }
    .cd-book-top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; }
    .cd-book-top strong { color: #14532d; font-size: 16px; }
    .cd-book-actions { display: flex; flex-wrap: wrap; gap: 8px; }
    .cd-chapter-pills { display: flex; flex-wrap: wrap; gap: 6px; }
    .cd-chapter-pills button { border: 1px solid #d9e7dc; background: #f8fcf9; color: #1d4d2c; border-radius: 999px; padding: 5px 10px; font-size: 12px; font-weight: 700; cursor: pointer; }
    .cd-chapter-pills button.active { background: #15803d; color: #fff; border-color: #15803d; }
    .cd-book-pages { display: grid; gap: 14px; }
    .cd-page-card { background: #fff; border: 1.5px solid #d9e7dc; border-radius: 20px; padding: 16px; display: grid; gap: 12px; box-shadow: 0 8px 22px rgba(20, 83, 45, 0.05); }
    .cd-page-card.warn { border-color: #fed7aa; background: #fffbf5; }
    .cd-page-card.profit { border-color: #86efac; background: #f4fdf6; }
    .cd-page-head { display: flex; align-items: center; gap: 10px; border-bottom: 1px solid #e6efe8; padding-bottom: 8px; }
    .cd-page-head h2 { margin: 0; font-size: 17px; color: #14532d; }
    .cd-page-num { background: #15803d; color: #fff; font-weight: 800; font-size: 12px; padding: 3px 9px; border-radius: 999px; white-space: nowrap; }
    .cd-page-body { display: grid; grid-template-columns: 260px 1fr; gap: 16px; align-items: center; }
    .cd-page-photo { width: 100%; height: 195px; object-fit: cover; border-radius: 14px; border: 1px solid #d9e7dc; }
    .cd-page-illus { width: 100%; border-radius: 14px; overflow: hidden; background: #f8fcf9; padding: 6px; border: 1px solid #d9e7dc; }
    .cd-page-text { display: grid; gap: 8px; font-size: 14.5px; line-height: 1.55; color: #1e293b; }
    .cd-page-text p { margin: 0; }
    .cd-book-footer { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: #fff; border: 1px solid #d9e7dc; border-radius: 16px; font-weight: 800; color: #14532d; }
    @media (max-width: 780px) {
      .cd-page-body { grid-template-columns: 1fr; }
      .cd-page-photo { height: 210px; }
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
  protected readonly bookPage = signal<number>(1);
  protected readonly viewAllPages = signal<boolean>(false);
  protected readonly chapters = [
    { num: 1, gu: 'ઓળખ', hi: 'पहचान', en: 'Overview' },
    { num: 2, gu: 'જમીન', hi: 'मिट्टी', en: 'Soil & Climate' },
    { num: 3, gu: 'તૈયારી', hi: 'तैयारी', en: 'Land Prep' },
    { num: 4, gu: 'વાવણી', hi: 'बुवाई', en: 'Sowing' },
    { num: 5, gu: 'ઉગાવો', hi: 'अंकुरण', en: 'Germination' },
    { num: 6, gu: 'ખાતર-પાણી', hi: 'खाद-पानी', en: 'Water & NPK' },
    { num: 7, gu: 'ફૂલ-દાણા', hi: 'फूल-दाना', en: 'Flowering' },
    { num: 8, gu: 'રોગ', hi: 'रोग', en: 'Diseases' },
    { num: 9, gu: 'જીવાત', hi: 'कीट', en: 'Pests' },
    { num: 10, gu: 'નીંદણ', hi: 'खरपतवार', en: 'Weeds' },
    { num: 11, gu: 'કાપણી', hi: 'कटाई', en: 'Harvest' },
    { num: 12, gu: 'નફો-સહાય', hi: 'लाभ-योजना', en: 'Profit' }
  ];

  protected setBookPage(page: number): void {
    this.bookPage.set(Math.max(1, Math.min(12, page)));
  }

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
    this.bookPage.set(1);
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
        <div class="box"><strong>${this.txt('વાવણી અને બિયારણ દર', 'बुवाई व बीज दर', 'Sowing & Seed Rate')}:</strong><br>${this.loc(crop.sowingMethod)}<br>${this.loc(crop.seedRateSpacing)}</div>
        <div class="box"><strong>${this.txt('પાણી અને ખાતર માત્રા', 'सिंचाई व खाद मात्रा', 'Water & Fertilizer')}:</strong><br>${this.loc(crop.climateWater)}<br>${this.loc(crop.fertilizerDose)}</div>
        <div class="box"><strong>${this.txt('કાપણી અને સંગ્રહ', 'कटाई व भंडारण', 'Harvest & Storage')}:</strong><br>${this.loc(crop.harvestCutMethod)}<br>${this.loc(crop.storageMethod)}</div>
        <div class="box"><strong>${this.txt('ખર્ચ, ઉત્પાદન અને નફો', 'लागत, उत्पादन व लाभ', 'Cost, Yield & Profit')}:</strong><br>${this.loc(crop.cultivationCost)}<br>${this.loc(crop.production)} · ${this.loc(crop.marketPrice)}<br>${this.loc(crop.profitEstimate)}<br><small>${this.loc(crop.govtScheme)}</small></div>
      </div>
      <h2>${this.txt('રોગ, જીવાત (ઈયળ) અને નીંદણ', 'रोग, कीट और खरपतवार', 'Diseases, Pests & Weeds')}</h2>
      <div class="probs">
        <div class="box"><img src="${origin}${crop.diseaseImage}" alt="Disease"><strong>${this.txt('રોગ', 'रोग', 'Disease')}</strong><p>${this.loc(crop.diseases)}</p></div>
        <div class="box"><img src="${origin}${crop.pestImage}" alt="Pest"><strong>${this.txt('જીવાત / ઈયળ', 'कीट / इल्ली', 'Pests')}</strong><p>${this.loc(crop.pestsEyalKitanu)}</p></div>
        <div class="box"><img src="${origin}${crop.weedImage}" alt="Weed"><strong>${this.txt('ઉકેલ અને નીંદણ', 'समाधान व खरपतवार', 'Solution & Weeds')}</strong><p>${this.loc(crop.solution)}</p></div>
      </div>
      <p style="margin-top:16px;font-size:12px;color:#546958">Krushi Mitra — ICAR / SAU Farmer Guidance · Helpline: 1800-180-1551</p>
      <script>window.onload=function(){setTimeout(function(){window.print();},400);};</script>
      </body></html>`);
    win.document.close();
  }
}
