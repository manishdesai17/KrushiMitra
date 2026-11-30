import type { LanguageCode } from '../i18n/language.service';

export type CropCatalogCategory =
  | 'cereal'
  | 'pulse'
  | 'oilseed'
  | 'cash'
  | 'vegetable'
  | 'fruit'
  | 'spice'
  | 'medicinal'
  | 'other';

export type TriText = Record<LanguageCode, string>;

export interface CropDirectoryItem {
  id: number;
  key: string;
  nameGu: string;
  nameHi: string;
  nameEn: string;
  category: CropCatalogCategory;
  image: string;
  season: TriText;
  sowingTime: TriText;
  soilFarm: TriText;
  durationDays: TriText;
  sowingMethod: TriText;
  harvestCutMethod: TriText;
  usesBenefits: TriText;
  production: TriText;
  marketPrice: TriText;
  profitEstimate: TriText;
  diseases: TriText;
  pestsEyalKitanu: TriText;
  solution: TriText;
}

export interface CropCategoryMeta {
  key: CropCatalogCategory | 'all';
  labelGu: string;
  labelHi: string;
  labelEn: string;
}

export const CROP_DIRECTORY_CATEGORIES: CropCategoryMeta[] = [
  { key: 'all', labelGu: 'બધા (100)', labelHi: 'सभी (100)', labelEn: 'All (100)' },
  { key: 'cereal', labelGu: 'અનાજના પાક (1-8)', labelHi: 'अनाज (1-8)', labelEn: 'Cereals (1-8)' },
  { key: 'pulse', labelGu: 'કઠોળના પાક (9-17)', labelHi: 'दलहन (9-17)', labelEn: 'Pulses (9-17)' },
  { key: 'oilseed', labelGu: 'તેલીબિયાંના પાક (18-25)', labelHi: 'तिलहन (18-25)', labelEn: 'Oilseeds (18-25)' },
  { key: 'cash', labelGu: 'રોકડિયા પાક (26-29)', labelHi: 'नकदी फसल (26-29)', labelEn: 'Cash Crops (26-29)' },
  { key: 'vegetable', labelGu: 'શાકભાજીના પાક (30-54)', labelHi: 'सब्ज़ियाँ (30-54)', labelEn: 'Vegetables (30-54)' },
  { key: 'fruit', labelGu: 'ફળોના પાક (55-73)', labelHi: 'फल (55-73)', labelEn: 'Fruits (55-73)' },
  { key: 'spice', labelGu: 'મસાલાના પાક (74-83)', labelHi: 'मसाले (74-83)', labelEn: 'Spices (74-83)' },
  { key: 'medicinal', labelGu: 'ઔષધીય પાક (84-90)', labelHi: 'औषधीय (84-90)', labelEn: 'Medicinal (84-90)' },
  { key: 'other', labelGu: 'અન્ય ખેતીના પાક (91-100)', labelHi: 'अन्य फसलें (91-100)', labelEn: 'Other Crops (91-100)' }
];

interface RawCropSeed {
  id: number;
  key: string;
  gu: string;
  hi: string;
  en: string;
  cat: CropCatalogCategory;
  img: string;
  season?: TriText;
  time?: TriText;
  days?: TriText;
  yield?: TriText;
  price?: TriText;
  pests?: TriText;
}

const t = (gu: string, hi: string, en: string): TriText => ({ gu, hi, en });

const CAT_DEFAULTS: Record<CropCatalogCategory, {
  season: TriText; time: TriText; soil: TriText; days: TriText; sow: TriText; cut: TriText;
  uses: TriText; yield: TriText; price: TriText; profit: TriText; diseases: TriText; pests: TriText; solution: TriText;
}> = {
  cereal: {
    season: t('રવિ / ખરીફ', 'रबी / खरीफ', 'Rabi / Kharif'),
    time: t('જૂન–જુલાઈ અથવા નવેમ્બર', 'जून–जुलाई या नवंबर', 'June–July or November'),
    soil: t('ગોરાડુ, મધ્યમ કાળી અને સારા નિતારવાળી જમીન', 'दोमट, मध्यम काली और अच्छी जल निकासी वाली मिट्टी', 'Well-drained loamy to medium black soil'),
    days: t('100–130 દિવસ', '100–130 दिन', '100–130 Days'),
    sow: t('20–25 સેમી ચાસમાં વાવણી; બીજ માવજત પછી 4–5 સેમી ઊંડાઈએ વાવવું', '20–25 सेमी कतार में बुवाई; बीज उपचार के बाद 4–5 सेमी गहराई पर बोएँ', 'Line sowing at 20–25 cm row spacing and 4–5 cm depth after seed treatment'),
    cut: t('દાણા કઠણ થાય અને ડૂંડા સોનેરી સુકાય ત્યારે હાર્વેસ્ટર અથવા દાતરડાથી કાપણી કરો', 'दाने सख्त होने और बालियाँ सुनहरी सूखने पर हार्वेस्टर या दरांती से कटाई करें', 'Harvest with sickle or combine harvester when grains harden and ears turn golden'),
    uses: t('રોજિંદો ખોરાક, લોટ, પશુ ચારો અને ઔદ્યોગિક ઉપયોગ', 'दैनिक भोजन, आटा, पशु चारा और औद्योगिक उपयोग', 'Staple food grain, flour, livestock fodder, and industrial use'),
    yield: t('18–25 ક્વિન્ટલ / એકર', '18–25 क्विंटल / एकड़', '18–25 Quintal / Acre'),
    price: t('₹2,200 – ₹3,400 / ક્વિ.', '₹2,200 – ₹3,400 / क्विं.', '₹2,200 – ₹3,400 / qtl'),
    profit: t('અંદાજિત ચોખ્ખો નફો: ₹25,000 – ₹45,000 / એકર', 'अनुमानित शुद्ध लाभ: ₹25,000 – ₹45,000 / एकड़', 'Estimated Net Profit: ₹25,000 – ₹45,000 / Acre'),
    diseases: t('ગેરુ (Rust), પાનના ટપકાં અને મૂળનો સડો', 'रतुआ (Rust), पत्ती धब्बा और जड़ सड़न', 'Rust, leaf spot, and root rot'),
    pests: t('ગાભમારાની ઈયળ (Stem Borer), મોલોમશી અને લશ્કરી ઈયળ', 'तना छेदक इल्ली, माहू और सैनिक इल्ली', 'Stem borer caterpillar, aphids, and armyworm'),
    solution: t('પ્રમાણિત બીજ, સમયસર નીંદણ નિયંત્રણ, ફેરોમોન ટ્રેપ અને લીમડાના તેલનો છંટકાવ.', 'प्रमाणित बीज, समय पर निराई-गुड़ाई, फेरोमोन ट्रैप और नीम तेल का छिड़काव।', 'Use certified seeds, timely weeding, pheromone traps, and neem oil spray.')
  },
  pulse: {
    season: t('ખરીફ / રવિ', 'खरीफ / रबी', 'Kharif / Rabi'),
    time: t('જૂન–જુલાઈ અથવા ઓક્ટોબર–નવેમ્બર', 'जून–जुलाई या अक्टूबर–नवंबर', 'June–July or October–November'),
    soil: t('હલકી થી મધ્યમ ગોરાડુ અને સારા નિતારવાળી જમીન', 'हल्की से मध्यम दोमट और जल निकासी वाली मिट्टी', 'Light to medium well-drained loamy soil'),
    days: t('75–150 દિવસ', '75–150 दिन', '75–150 Days'),
    sow: t('30–45 સેમી હારમાં વાવણી; રાઈઝોબિયમ કલ્ચરથી બીજ માવજત', '30–45 सेमी कतार में बुवाई; राइजोबियम कल्चर से बीज उपचार', 'Row sowing at 30–45 cm spacing after Rhizobium seed treatment'),
    cut: t('80% શીંગો સુકાઈને ભૂરા રંગની થાય ત્યારે સવારે કાપણી કરીને ખળામાં સુકવવું', '80% फलियां सूखकर भूरी होने पर सुबह कटाई करके सुखाएँ', 'Harvest in the morning when 80% of pods turn brown and dry'),
    uses: t('પ્રોટીનયુક્ત દાળ, જમીનમાં નાઇટ્રોજન સ્થિરીકરણ અને પશુ ચારો', 'प्रोटीन युक्त दाल, मिट्टी में नाइट्रोजन स्थिरीकरण और पशु चारा', 'Protein-rich pulses, natural soil nitrogen fixation, and fodder'),
    yield: t('6–10 ક્વિન્ટલ / એકર', '6–10 क्विंटल / एकड़', '6–10 Quintal / Acre'),
    price: t('₹6,000 – ₹9,500 / ક્વિ.', '₹6,000 – ₹9,500 / क्विं.', '₹6,000 – ₹9,500 / qtl'),
    profit: t('અંદાજિત ચોખ્ખો નફો: ₹28,000 – ₹55,000 / એકર', 'अनुमानित शुद्ध लाभ: ₹28,000 – ₹55,000 / एकड़', 'Estimated Net Profit: ₹28,000 – ₹55,000 / Acre'),
    diseases: t('સુકારો (Wilt), ભભૂતિયો રોગ અને પીળો પંચરંગિયો', 'उकठा (Wilt), चूर्णिल आसिता और पीला मोज़ेक', 'Wilt, powdery mildew, and yellow mosaic virus'),
    pests: t('શીંગ કોરી ખાનાર ઈયળ (Pod Borer), સફેદ માખી અને મોલો', 'फली छेदक इल्ली, सफेद मक्खी और माहू', 'Pod borer caterpillar, whitefly, and aphids'),
    solution: t('રોગપ્રતિકારક જાત, પીળા ચીકણા પિંજરા, લીમડાનું દ્રાવણ અને જૈવિક નિયંત્રણ.', 'रोग प्रतिरोधी किस्म, पीले चिपचिपे ट्रैप, नीम अर्क व जैविक नियंत्रण।', 'Grow resistant varieties, use yellow sticky traps, neem extract, and bio-control.')
  },
  oilseed: {
    season: t('ખરીફ / રવિ / ઉનાળુ', 'खरीफ / रबी / ग्रीष्म', 'Kharif / Rabi / Summer'),
    time: t('જૂન–જુલાઈ અથવા ઓક્ટોબર–નવેમ્બર', 'जून–जुलाई या अक्टूबर–नवंबर', 'June–July or October–November'),
    soil: t('રેતાળ-ગોરાડુ થી મધ્યમ કાળી, નિતારવાળી જમીન', 'बलुई-दोमट से मध्यम काली, अच्छी जल निकासी वाली मिट्टी', 'Well-drained sandy loam to medium black soil'),
    days: t('95–135 દિવસ', '95–135 दिन', '95–135 Days'),
    sow: t('30–60 સેમી અંતરે ચાસમાં વાવણી; સલ્ફર અને જીપ્સમ જમીનમાં આપવું', '30–60 सेमी कतार में बुवाई; मिट्टी में सल्फर व जिप्सम डालें', 'Sow in rows 30–60 cm apart; apply sulphur and gypsum to soil'),
    cut: t('પાન પીળા પડી ખરી જાય અને શીંગો/ડૂંડા પાકીને ખખડે ત્યારે કાપણી કરવી', 'पत्तियाँ पीली पड़कर झड़ने और फलियाँ पकने पर कटाई करें', 'Harvest when leaves yellow/drop and pods or capsules rattle dry'),
    uses: t('ખાદ્ય તેલ, ખોળ (પશુ આહાર) અને ઔદ્યોગિક તેલ', 'खाद्य तेल, खली (पशु आहार) और औद्योगिक उपयोग', 'Edible oil, protein-rich oilcake (cattle feed), and industrial oil'),
    yield: t('8–14 ક્વિન્ટલ / એકર', '8–14 क्विंटल / एकड़', '8–14 Quintal / Acre'),
    price: t('₹5,500 – ₹8,500 / ક્વિ.', '₹5,500 – ₹8,500 / क्विं.', '₹5,500 – ₹8,500 / qtl'),
    profit: t('અંદાજિત ચોખ્ખો નફો: ₹30,000 – ₹60,000 / એકર', 'अनुमानित शुद्ध लाभ: ₹30,000 – ₹60,000 / एकड़', 'Estimated Net Profit: ₹30,000 – ₹60,000 / Acre'),
    diseases: t('ટીક્કા રોગ, સફેદ ગેરુ અને મૂળનો કોહવારો', 'टिक्का रोग, सफेद रतुआ और जड़ सड़न', 'Tikka leaf spot, white rust, and root rot'),
    pests: t('લીલી ઈયળ, ઘોડિયા ઈયળ, થ્રીપ્સ અને મોલોમશી', 'हरी इल्ली, सेमी-लूपर इल्ली, थ्रिप्स और माहू', 'Helicoverpa caterpillar, semilooper, thrips, and aphids'),
    solution: t('ટ્રાયકોડર્મા બીજ માવજત, પ્રકાશ પિંજરા અને સમયસર નીંદણ-પિયત વ્યવસ્થા.', 'ट्राइकोडर्मा बीज उपचार, प्रकाश प्रपंच और समय पर सिंचाई-निराई।', 'Trichoderma seed treatment, light traps, and timely weeding & irrigation.')
  },
  cash: {
    season: t('ખરીફ / વાર્ષિક', 'खरीफ / वार्षिक', 'Kharif / Annual'),
    time: t('મે–જુલાઈ (ચોમાસાની શરૂઆત)', 'मई–जुलाई (मानसून की शुरुआत)', 'May–July (Onset of Monsoon)'),
    soil: t('ઊંડી કાળી અને મધ્યમ ગોરાડુ ફળદ્રુપ જમીન', 'गहरी काली और मध्यम दोमट उपजाऊ मिट्टी', 'Fertile deep black to medium loamy soil'),
    days: t('150–300 દિવસ', '150–300 दिन', '150–300 Days'),
    sow: t('90–120 સેમી અંતરે પાળા પદ્ધતિ અથવા ટપક સિંચાઈ સાથે વાવણી', '90–120 सेमी दूरी पर मेड़-नाली या ड्रिप सिंचाई के साथ बुवाई', 'Ridge & furrow or drip-irrigated planting at 90–120 cm spacing'),
    cut: t('પૂર્ણ પરિપક્વતાએ વીણણી / કાપણી તબક્કાવાર સૂકા હવામાનમાં કરવી', 'पूर्ण परिपक्वता पर चरणबद्ध कटाई / तुड़ाई सूखे मौसम में करें', 'Pick or cut in dry weather at full maturity across harvest rounds'),
    uses: t('કાપડ, ખાંડ, ઉદ્યોગ અને ઊંચી રોકડ આવક આપતો પાક', 'कपड़ा, चीनी, उद्योग और उच्च नकदी आय वाली फसल', 'Textile, sugar, industrial processing, and high cash income'),
    yield: t('12–400 ક્વિન્ટલ / એકર (પાક મુજબ)', '12–400 क्विंटल / एकड़ (फसल अनुसार)', '12–400 Quintal / Acre (crop-dependent)'),
    price: t('₹3,200 – ₹8,200 / ક્વિ.', '₹3,200 – ₹8,200 / क्विं.', '₹3,200 – ₹8,200 / qtl'),
    profit: t('અંદાજિત ચોખ્ખો નફો: ₹45,000 – ₹90,000 / એકર', 'अनुमानित शुद्ध लाभ: ₹45,000 – ₹90,000 / एकड़', 'Estimated Net Profit: ₹45,000 – ₹90,000 / Acre'),
    diseases: t('પાનાનો સુકારો, લાલ સડો અને મૂળનો રોગ', 'पत्ती झुलसा, लाल सड़न और जड़ रोग', 'Leaf blight, red rot, and root wilt'),
    pests: t('ગુલાબી ઈયળ, સફેદ માખી, થ્રીપ્સ અને ગાભમારાની ઈયળ', 'गुलाबी सुंडी, सफेद मक्खी, थ्रिप्स और तना छेदक इल्ली', 'Pink bollworm, whitefly, thrips, and stem borer caterpillar'),
    solution: t('ફેરોમોન ટ્રેપ, સંતુલિત ખાતર, પાક ફેરબદલી અને કૃષિ અધિકારીની સલાહ મુજબ છંટકાવ.', 'फेरोमोन ट्रैप, संतुलित खाद, फसल चक्र व कृषि अधिकारी की सलाह से छिड़काव।', 'Install pheromone traps, rotate crops, balance NPK, and consult agri officer.')
  },
  vegetable: {
    season: t('ખરીફ / રવિ / ઉનાળુ', 'खरीफ / रबी / ग्रीष्म', 'Kharif / Rabi / Summer'),
    time: t('જૂન–જુલાઈ, ઓક્ટોબર–નવેમ્બર અથવા ફેબ્રુઆરી', 'जून–जुलाई, अक्टूबर–नवंबर या फरवरी', 'June–July, Oct–Nov, or February'),
    soil: t('ફળદ્રુપ ગોરાડુ, સેન્દ્રિય ખાતરયુક્ત નિતારવાળી જમીન', 'उपजाऊ दोमट, जैविक खाद युक्त जल निकासी वाली मिट्टी', 'Fertile, organic-rich, well-drained loamy soil'),
    days: t('55–110 દિવસ', '55–110 दिन', '55–110 Days'),
    sow: t('ધરુવાડિયામાં રોપા ઉછેરી અથવા સીધી વાવણી 45–60 સેમી ગાદી પાળા પર કરવી', 'नर्सरी में पौध तैयार कर या सीधी बुवाई 45–60 सेमी उठी मेड़ पर करें', 'Transplant nursery seedlings or sow directly on 45–60 cm raised beds'),
    cut: t('તાજા, કોમળ અને યોગ્ય કદના ફળ/શાક વહેલી સવારે ઉતારીને ગ્રેડિંગ કરો', 'ताज़ी, कोमल और सही आकार की सब्ज़ी सुबह तोड़कर ग्रेडिंग करें', 'Harvest tender, market-sized produce early morning and grade cleanly'),
    uses: t('દૈનિક રસોઈ, તાજું બજાર અને પ્રોસેસિંગ ઉદ્યોગ', 'दैनिक रसोई, ताज़ा बाज़ार और प्रसंस्करण उद्योग', 'Daily kitchen use, fresh vegetable market, and food processing'),
    yield: t('60–140 ક્વિન્ટલ / એકર', '60–140 क्विंटल / एकड़', '60–140 Quintal / Acre'),
    price: t('₹1,200 – ₹4,500 / ક્વિ.', '₹1,200 – ₹4,500 / क्विं.', '₹1,200 – ₹4,500 / qtl'),
    profit: t('અંદાજિત ચોખ્ખો નફો: ₹45,000 – ₹1,10,000 / એકર', 'अनुमानित शुद्ध लाभ: ₹45,000 – ₹1,10,000 / एकड़', 'Estimated Net Profit: ₹45,000 – ₹1,10,000 / Acre'),
    diseases: t('પાનના ટપકાં (Blight), કૂકડ (Leaf Curl) અને મૂળ ગાંઠનો રોગ', 'झुलसा (Blight), पत्ता मरोड़ (Leaf Curl) और जड़ गाँठ रोग', 'Early/late blight, leaf curl virus, and root-knot nematodes'),
    pests: t('ફળ કોરી ખાનાર ઈયળ, સફેદ માખી, થ્રીપ્સ અને લાલ કરોળિયો', 'फल छेदक इल्ली, सफेद मक्खी, थ्रिप्स और लाल मकड़ी', 'Fruit borer caterpillar, whitefly, thrips, and red spider mites'),
    solution: t('મલ્ચિંગ પેપર, ટપક સિંચાઈ, પીળા-વાદળી ચીકણા ટ્રેપ અને લીમડા આધારિત છંટકાવ.', 'मल्चिंग पेपर, ड्रिप सिंचाई, पीले-नीले चिपचिपे ट्रैप और नीम आधारित छिड़काव।', 'Use plastic mulching, drip irrigation, yellow/blue sticky traps, and neem spray.')
  },
  fruit: {
    season: t('બારમાસી / મોસમી બગીચો', 'बारहमासी / मौसमी बागवानी', 'Perennial / Seasonal Orchard'),
    time: t('જુલાઈ–ઓગસ્ટ (રોપણીનો શ્રેષ્ઠ સમય)', 'जुलाई–अगस्त (रोपाई का श्रेष्ठ समय)', 'July–August (Best Planting Window)'),
    soil: t('ઊંડી ગોરાડુ, સારા નિતારવાળી અને pH 6.5–7.5 જમીન', 'गहरी दोमट, अच्छी जल निकासी और pH 6.5–7.5 मिट्टी', 'Deep well-drained loamy soil with pH 6.5–7.5'),
    days: t('વાર્ષિક ફળ ચક્ર (રોપણી પછી 1–4 વર્ષે ફળ)', 'वार्षिक फल चक्र (रोपाई के 1–4 वर्ष में फल)', 'Annual bearing cycle (1–4 years after planting)'),
    sow: t('60x60x60 સેમી ખાડા ખોદી કમ્પોસ્ટ ખાતર ભરીને કલમી રોપા રોપવા', '60x60x60 सेमी गड्ढे खोदकर कम्पोस्ट खाद भरें और कलमी पौधे लगाएँ', 'Dig 60x60x60 cm pits filled with compost and plant grafted saplings'),
    cut: t('ફળ પૂર્ણ વિકસીને રંગ બદલે ત્યારે ડાળી સાથે કાપીને કેરેટમાં પેક કરો', 'फल पूर्ण विकसित होकर रंग बदलने पर डंठल सहित काटकर क्रेट में पैक करें', 'Cut mature fruits with pedicel once color breaks and pack in crates'),
    uses: t('તાજા ફળ, રસ, જામ, નિકાસ અને ઊંચી બજાર કિંમત', 'ताजे फल, जूस, जैम, निर्यात और उच्च बाज़ार मूल्य', 'Fresh fruit market, juice/pulp processing, export, and high returns'),
    yield: t('40–120 ક્વિન્ટલ / એકર', '40–120 क्विंटल / एकड़', '40–120 Quintal / Acre'),
    price: t('₹2,500 – ₹9,000 / ક્વિ.', '₹2,500 – ₹9,000 / क्विं.', '₹2,500 – ₹9,000 / qtl'),
    profit: t('અંદાજિત ચોખ્ખો નફો: ₹70,000 – ₹2,00,000 / એકર', 'अनुमानित शुद्ध लाभ: ₹70,000 – ₹2,00,000 / एकड़', 'Estimated Net Profit: ₹70,000 – ₹2,00,000 / Acre'),
    diseases: t('ભભૂતિયો રોગ, કેન્કર, ડાઈબેક અને ફળનો સડો', 'चूर्णिल आसिता, कैंकर, डायबैक और फल सड़न', 'Powdery mildew, canker, dieback, and fruit rot'),
    pests: t('ફળમાખી (Fruit Fly), મધિયો (Hopper), થ્રીપ્સ અને છાલ ખાનાર ઈયળ', 'फल मक्खी, फुदका (Hopper), थ्रिप्स और छाल खाने वाली इल्ली', 'Fruit fly, mango/citrus hopper, thrips, and bark-eating caterpillar'),
    solution: t('ફ્રુટ ફ્લાય ટ્રેપ, નિયમિત છંટકાવ-કાપણી (Pruning) અને ટપક ખાતર વ્યવસ્થા.', 'फ्रूट फ्लाई ट्रैप, नियमित छंटाई (Pruning) और ड्रिप खाद प्रबंधन।', 'Use fruit-fly pheromone traps, timely canopy pruning, and drip fertigation.')
  },
  spice: {
    season: t('રવિ / ખરીફ', 'रबी / खरीफ', 'Rabi / Kharif'),
    time: t('ઓક્ટોબર–નવેમ્બર અથવા મે–જૂન', 'अक्टूबर–नवंबर या मई–जून', 'October–November or May–June'),
    soil: t('રેતાળ-ગોરાડુ થી મધ્યમ જમીન, પાણી ન ભરાય તેવી', 'बलुई-दोमट से मध्यम मिट्टी, जलभराव रहित', 'Well-drained sandy loam soil with zero waterlogging'),
    days: t('105–240 દિવસ', '105–240 दिन', '105–240 Days'),
    sow: t('ચાસમાં અથવા ક્યારા પદ્ધતિથી હળવી ઊંડાઈએ વાવણી અને સૂક્ષ્મ પિયત', 'कतार या क्यारी विधि से हल्की गहराई पर बुवाई व सूक्ष्म सिंचाई', 'Shallow sowing in lines or flat beds with light micro-irrigation'),
    cut: t('દાણા/ગાંઠ પૂર્ણ પાકે ત્યારે સવારે કાપણી કરીને છાંયડે કે તડકે સુકવીને સાફ કરવું', 'दाने/गाँठ पकने पर सुबह कटाई करके सुखाएँ और ग्रेडिंग करें', 'Harvest in morning at full maturity, dry cleanly, and winnow/grade'),
    uses: t('રસોઈ મસાલા, આયુર્વેદ, તેલ નિષ્કર્ષણ અને નિકાસ', 'रसोई मसाले, आयुर्वेद, तेल निष्कर्षण और निर्यात', 'Culinary spices, Ayurveda, essential oil extraction, and export'),
    yield: t('5–45 ક્વિન્ટલ / એકર (પાક મુજબ)', '5–45 क्विंटल / एकड़ (फसल अनुसार)', '5–45 Quintal / Acre (crop-dependent)'),
    price: t('₹8,000 – ₹28,000 / ક્વિ.', '₹8,000 – ₹28,000 / क्विं.', '₹8,000 – ₹28,000 / qtl'),
    profit: t('અંદાજિત ચોખ્ખો નફો: ₹50,000 – ₹1,40,000 / એકર', 'अनुमानित शुद्ध लाभ: ₹50,000 – ₹1,40,000 / एकड़', 'Estimated Net Profit: ₹50,000 – ₹1,40,000 / Acre'),
    diseases: t('ચરમી (Blight), સુકારો અને ભભૂતિયો રોગ', 'झुलसा (Blight), उकठा और चूर्णिल आसिता', 'Alternaria blight, wilt, and powdery mildew'),
    pests: t('મોલોમશી (Aphids), થ્રીપ્સ અને ગાંઠ કોરી ખાનાર ઈયળ', 'माहू (Aphids), थ्रिप्स और गाँठ छेदक इल्ली', 'Aphids, thrips, and rhizome/capsule borer caterpillar'),
    solution: t('પિયત નિયંત્રણ (વધુ ભેજ ટાળવો), પીળા ટ્રેપ અને જૈવિક ફૂગનાશક માવજત.', 'सिंचाई नियंत्रण (अधिक नमी से बचें), पीले ट्रैप व जैविक फफूंदनाशी।', 'Avoid excess humidity, install yellow traps, and use bio-fungicides.')
  },
  medicinal: {
    season: t('ખરીફ / રવિ / બારમાસી', 'खरीफ / रबी / बारहमासी', 'Kharif / Rabi / Perennial'),
    time: t('જુલાઈ–ઓગસ્ટ અથવા નવેમ્બર', 'जुलाई–अगस्त या नवंबर', 'July–August or November'),
    soil: t('હલકી, રેતાળ-ગોરાડુ અને ઓછા પાણીવાળી જમીન', 'हल्की, बलुई-दोमट और कम पानी वाली मिट्टी', 'Light, sandy loam soil suitable for low-water farming'),
    days: t('120–365 દિવસ', '120–365 दिन', '120–365 Days'),
    sow: t('સીધી વાવણી અથવા પીલા/રોપા દ્વારા ઓછા ખર્ચે વાવેતર', 'सीधी बुवाई या कंद/पौधों द्वारा कम लागत में खेती', 'Low-cost planting via direct seed or suckers/slips'),
    cut: t('પાન, મૂળ કે બીજ પૂર્ણ પરિપક્વ થાય ત્યારે સ્વચ્છ કાપણી કરીને છાંયડે સુકવવા', 'पत्तियाँ, जड़ या बीज पकने पर स्वच्छ कटाई करके छाया में सुखाएँ', 'Harvest leaves, roots, or seeds cleanly at maturity and shade-dry'),
    uses: t('આયુર્વેદિક દવાઓ, કોસ્મેટિક ઉદ્યોગ અને હર્બલ ઉત્પાદનો', 'आयुर्वेदिक दवाएँ, कॉस्मेटिक उद्योग और हर्बल उत्पाद', 'Ayurvedic medicines, cosmetics industry, and herbal products'),
    yield: t('6–120 ક્વિન્ટલ / એકર', '6–120 क्विंटल / एकड़', '6–120 Quintal / Acre'),
    price: t('₹3,000 – ₹22,000 / ક્વિ.', '₹3,000 – ₹22,000 / क्विं.', '₹3,000 – ₹22,000 / qtl'),
    profit: t('અંદાજિત ચોખ્ખો નફો: ₹40,000 – ₹1,20,000 / એકર', 'अनुमानित शुद्ध लाभ: ₹40,000 – ₹1,20,000 / एकड़', 'Estimated Net Profit: ₹40,000 – ₹1,20,000 / Acre'),
    diseases: t('મૂળ સડો અને પાનના ધાબા', 'जड़ सड़न और पत्ती धब्बा', 'Root rot and leaf spot'),
    pests: t('રસ ચૂસનાર જીવાત અને પાન ખાનાર ઈયળ (ઓછો ઉપદ્રવ)', 'रस चूसक कीट और पत्ती खाने वाली इल्ली (कम प्रकोप)', 'Sucking pests and leaf-eating caterpillar (low incidence)'),
    solution: t('જૈવિક ખેતી પદ્ધતિ, છાણિયું ખાતર અને લીમડાના અર્કનો ઉપયોગ (રસાયણ ટાળવું).', 'जैविक खेती विधि, गोबर खाद और नीम अर्क का उपयोग (रसायन से बचें)।', 'Follow organic cultivation with FYM compost and neem extract (avoid chemicals).')
  },
  other: {
    season: t('ખરીફ / રવિ / બારમાસી', 'खरीफ / रबी / बारहमासी', 'Kharif / Rabi / Perennial'),
    time: t('ચોમાસુ અથવા વર્ષભર પિયત સાથે', 'मानसून या साल भर सिंचाई के साथ', 'Monsoon or year-round with irrigation'),
    soil: t('તમામ પ્રકારની સામાન્ય થી મધ્યમ જમીન', 'सभी प्रकार की सामान्य से मध्यम मिट्टी', 'Suitable for all normal to medium soils'),
    days: t('60–365+ દિવસ (બહુવર્ષીય કાપણી)', '60–365+ दिन (बहु-कटाई)', '60–365+ Days (multi-cut)'),
    sow: t('ચાસમાં વાવણી અથવા મૂળના કટકા (Slips) થી વાવેતર', 'कतार में बुवाई या जड़ कलम (Slips) से रोपाई', 'Line sowing or root-slip planting at 45–60 cm spacing'),
    cut: t('પાક/ચારો યોગ્ય ઊંચાઈએ પહોંચે ત્યારે જમીનથી 5–10 સેમી ઊંચેથી કાપણી કરો', 'चारा/फसल उचित ऊँचाई पर आने पर ज़मीन से 5–10 सेमी ऊपर से काटें', 'Cut 5–10 cm above ground level once crop reaches ideal height'),
    uses: t('પશુધન માટે લીલો ચારો, લીલું ખાતર, બાયોમાસ અને હસ્તકલા', 'पशुओं के लिए हरा चारा, हरी खाद, बायोमास और उद्योग', 'Nutritious green fodder, green manure, biomass, and industrial fiber'),
    yield: t('150–450 ક્વિન્ટલ લીલો ચારો / એકર', '150–450 क्विंटल हरा चारा / एकड़', '150–450 Quintal green fodder / Acre'),
    price: t('₹350 – ₹1,200 / ક્વિ. (ચારો)', '₹350 – ₹1,200 / क्विं. (चारा)', '₹350 – ₹1,200 / qtl (fodder)'),
    profit: t('પશુપાલન ખર્ચમાં 40% બચત અને સ્થિર આવક', 'पशुपालन खर्च में 40% बचत व स्थिर आय', 'Saves ~40% dairy feed cost with steady year-round output'),
    diseases: t('પાનનો સુકારો અને મૂળ સડો (ખૂબ ઓછો)', 'पत्ती झुलसा व जड़ सड़न (बहुत कम)', 'Minor leaf blight and root rot'),
    pests: t('લશ્કરી ઈયળ અને મોલો', 'सैनिक इल्ली और माहू', 'Armyworm caterpillar and aphids'),
    solution: t('સમયસર કાપણી, પિયત પછી ખાતર અને લીમડાના દ્રાવણનો છંટકાવ.', 'समय पर कटाई, सिंचाई बाद खाद और नीम घोल का छिड़काव।', 'Timely cutting, post-cut irrigation + nitrogen, and neem spray if needed.')
  }
};

const SEEDS: RawCropSeed[] = [
  { id: 1, key: 'wheat', gu: 'ઘઉં', hi: 'गेहूँ', en: 'Wheat', cat: 'cereal', img: '/assets/images/crop-wheat.jpg', season: t('રવિ (શિયાળો)', 'रबी (सर्दी)', 'Rabi (Winter)'), time: t('નવેમ્બર (10–25 નવેમ્બર શ્રેષ્ઠ)', 'नवंबर (10–25 नवंबर श्रेष्ठ)', 'November (10–25 Nov ideal)'), days: t('115–125 દિવસ', '115–125 दिन', '115–125 Days'), price: t('₹2,400 – ₹3,100 / ક્વિ.', '₹2,400 – ₹3,100 / क्विं.', '₹2,400 – ₹3,100 / qtl'), yield: t('18–24 ક્વિન્ટલ / એકર', '18–24 क्विंटल / एकड़', '18–24 Quintal / Acre') },
  { id: 2, key: 'paddy', gu: 'ડાંગર', hi: 'धान', en: 'Paddy (Rice)', cat: 'cereal', img: '/assets/images/crop-rice.jpg', season: t('ખરીફ / ઉનાળુ', 'खरीफ / ग्रीष्म', 'Kharif / Summer'), time: t('જૂન–જુલાઈ (રોપણી)', 'जून–जुलाई (रोपाई)', 'June–July (Transplanting)'), days: t('120–140 દિવસ', '120–140 दिन', '120–140 Days'), price: t('₹2,300 – ₹3,500 / ક્વિ.', '₹2,300 – ₹3,500 / क्विं.', '₹2,300 – ₹3,500 / qtl'), yield: t('22–28 ક્વિન્ટલ / એકર', '22–28 क्विंटल / एकड़', '22–28 Quintal / Acre') },
  { id: 3, key: 'pearl_millet', gu: 'બાજરી', hi: 'बाजरा', en: 'Pearl Millet (Bajra)', cat: 'cereal', img: '/assets/images/crop-wheat.jpg', season: t('ખરીફ / ઉનાળુ', 'खरीफ / ग्रीष्म', 'Kharif / Summer'), days: t('80–90 દિવસ', '80–90 दिन', '80–90 Days'), price: t('₹2,400 – ₹3,000 / ક્વિ.', '₹2,400 – ₹3,000 / क्विं.', '₹2,400 – ₹3,000 / qtl') },
  { id: 4, key: 'sorghum', gu: 'જુવાર', hi: 'ज्वार', en: 'Sorghum (Jowar)', cat: 'cereal', img: '/assets/images/crop-maize.jpg', days: t('100–115 દિવસ', '100–115 दिन', '100–115 Days'), price: t('₹2,800 – ₹3,800 / ક્વિ.', '₹2,800 – ₹3,800 / क्विं.', '₹2,800 – ₹3,800 / qtl') },
  { id: 5, key: 'maize', gu: 'મકાઈ', hi: 'मक्का', en: 'Maize (Corn)', cat: 'cereal', img: '/assets/images/crop-maize.jpg', days: t('95–110 દિવસ', '95–110 दिन', '95–110 Days'), price: t('₹2,100 – ₹2,700 / ક્વિ.', '₹2,100 – ₹2,700 / क्विं.', '₹2,100 – ₹2,700 / qtl') },
  { id: 6, key: 'ragi', gu: 'રાગી', hi: 'रागी', en: 'Finger Millet (Ragi)', cat: 'cereal', img: '/assets/images/crop-wheat.jpg', price: t('₹3,500 – ₹4,500 / ક્વિ.', '₹3,500 – ₹4,500 / क्विं.', '₹3,500 – ₹4,500 / qtl') },
  { id: 7, key: 'barley', gu: 'જવ', hi: 'जौ', en: 'Barley', cat: 'cereal', img: '/assets/images/crop-wheat.jpg', season: t('રવિ (શિયાળો)', 'रबी (सर्दी)', 'Rabi (Winter)') },
  { id: 8, key: 'oats', gu: 'ઓટ્સ', hi: 'ओट्स (जई)', en: 'Oats', cat: 'cereal', img: '/assets/images/crop-wheat.jpg', season: t('રવિ (શિયાળો)', 'रबी (सर्दी)', 'Rabi (Winter)') },

  { id: 9, key: 'pigeon_pea', gu: 'તુવેર', hi: 'अरहर / तुअर', en: 'Pigeon Pea (Tur)', cat: 'pulse', img: '/assets/images/crop-groundnut.jpg', days: t('150–170 દિવસ', '150–170 दिन', '150–170 Days'), price: t('₹7,500 – ₹10,500 / ક્વિ.', '₹7,500 – ₹10,500 / क्विं.', '₹7,500 – ₹10,500 / qtl') },
  { id: 10, key: 'chickpea', gu: 'ચણા', hi: 'चना', en: 'Chickpea (Chana)', cat: 'pulse', img: '/assets/images/crop-groundnut.jpg', season: t('રવિ', 'रबी', 'Rabi'), days: t('105–115 દિવસ', '105–115 दिन', '105–115 Days'), price: t('₹5,500 – ₹7,000 / ક્વિ.', '₹5,500 – ₹7,000 / क्विं.', '₹5,500 – ₹7,000 / qtl') },
  { id: 11, key: 'green_gram', gu: 'મગ', hi: 'मूँग', en: 'Green Gram (Moong)', cat: 'pulse', img: '/assets/images/crop-groundnut.jpg', days: t('65–75 દિવસ', '65–75 दिन', '65–75 Days'), price: t('₹7,500 – ₹9,200 / ક્વિ.', '₹7,500 – ₹9,200 / क्विं.', '₹7,500 – ₹9,200 / qtl') },
  { id: 12, key: 'black_gram', gu: 'અડદ', hi: 'उड़द', en: 'Black Gram (Urad)', cat: 'pulse', img: '/assets/images/crop-groundnut.jpg', days: t('75–85 દિવસ', '75–85 दिन', '75–85 Days') },
  { id: 13, key: 'moth_bean', gu: 'મઠ', hi: 'मोठ', en: 'Moth Bean', cat: 'pulse', img: '/assets/images/crop-groundnut.jpg' },
  { id: 14, key: 'cowpea', gu: 'ચોળી', hi: 'लोबिया / चौला', en: 'Cowpea', cat: 'pulse', img: '/assets/images/crop-vegetables.jpg' },
  { id: 15, key: 'field_bean', gu: 'વાલ', hi: 'वाल / सेम', en: 'Field Bean (Val)', cat: 'pulse', img: '/assets/images/crop-vegetables.jpg' },
  { id: 16, key: 'green_pea', gu: 'વટાણા', hi: 'मटर', en: 'Peas', cat: 'pulse', img: '/assets/images/crop-vegetables.jpg' },
  { id: 17, key: 'lentil', gu: 'મસૂર', hi: 'मसूर', en: 'Lentil (Masoor)', cat: 'pulse', img: '/assets/images/crop-groundnut.jpg' },

  { id: 18, key: 'groundnut', gu: 'મગફળી', hi: 'मूँगफली', en: 'Groundnut', cat: 'oilseed', img: '/assets/images/crop-groundnut.jpg', days: t('105–120 દિવસ', '105–120 दिन', '105–120 Days'), price: t('₹5,800 – ₹7,400 / ક્વિ.', '₹5,800 – ₹7,400 / क्विं.', '₹5,800 – ₹7,400 / qtl') },
  { id: 19, key: 'sesame', gu: 'તલ', hi: 'तिल', en: 'Sesame (Til)', cat: 'oilseed', img: '/assets/images/crop-cumin.jpg', days: t('80–95 દિવસ', '80–95 दिन', '80–95 Days'), price: t('₹11,000 – ₹15,500 / ક્વિ.', '₹11,000 – ₹15,500 / क्विं.', '₹11,000 – ₹15,500 / qtl') },
  { id: 20, key: 'castor', gu: 'એરંડા', hi: 'अरंडी', en: 'Castor', cat: 'oilseed', img: '/assets/images/crop-castor.jpg', days: t('160–210 દિવસ', '160–210 दिन', '160–210 Days'), price: t('₹5,800 – ₹6,900 / ક્વિ.', '₹5,800 – ₹6,900 / क्विं.', '₹5,800 – ₹6,900 / qtl') },
  { id: 21, key: 'mustard_raydo', gu: 'રાયડો', hi: 'रायड़ा / सरसों', en: 'Mustard (Raydo)', cat: 'oilseed', img: '/assets/images/crop-cumin.jpg', season: t('રવિ', 'रबी', 'Rabi') },
  { id: 22, key: 'mustard_sarsav', gu: 'સરસવ', hi: 'सरसों', en: 'Yellow Mustard', cat: 'oilseed', img: '/assets/images/crop-cumin.jpg', season: t('રવિ', 'रबी', 'Rabi') },
  { id: 23, key: 'soybean', gu: 'સોયાબીન', hi: 'सोयाबीन', en: 'Soybean', cat: 'oilseed', img: '/assets/images/crop-castor.jpg' },
  { id: 24, key: 'sunflower', gu: 'સૂર્યમુખી', hi: 'सूरजमुखी', en: 'Sunflower', cat: 'oilseed', img: '/assets/images/crop-cumin.jpg' },
  { id: 25, key: 'linseed', gu: 'અળસી', hi: 'अलसी', en: 'Linseed (Flax)', cat: 'oilseed', img: '/assets/images/crop-cumin.jpg' },

  { id: 26, key: 'cotton', gu: 'કપાસ', hi: 'कपास', en: 'Cotton', cat: 'cash', img: '/assets/images/crop-cotton.jpg', days: t('160–180 દિવસ', '160–180 दिन', '160–180 Days'), price: t('₹7,200 – ₹8,400 / ક્વિ.', '₹7,200 – ₹8,400 / क्विं.', '₹7,200 – ₹8,400 / qtl'), pests: t('ગુલાબી ઈયળ (Pink Bollworm), સફેદ માખી, લીલી ઈયળ અને થ્રીપ્સ', 'गुलाबी सुंडी (Pink Bollworm), सफेद मक्खी, हरी इल्ली और थ्रिप्स', 'Pink bollworm, whitefly, Helicoverpa caterpillar, and thrips') },
  { id: 27, key: 'sugarcane', gu: 'શેરડી', hi: 'गन्ना', en: 'Sugarcane', cat: 'cash', img: '/assets/images/crop-maize.jpg', days: t('300–360 દિવસ', '300–360 दिन', '300–360 Days'), price: t('₹320 – ₹380 / ક્વિ. (₹3,200+/ટન)', '₹320 – ₹380 / क्विं. (₹3,200+/टन)', '₹320 – ₹380 / qtl (₹3,200+/ton)') },
  { id: 28, key: 'tobacco', gu: 'તમાકુ', hi: 'तम्बाकू', en: 'Tobacco', cat: 'cash', img: '/assets/images/crop-castor.jpg', price: t('₹8,000 – ₹14,000 / ક્વિ.', '₹8,000 – ₹14,000 / क्विं.', '₹8,000 – ₹14,000 / qtl') },
  { id: 29, key: 'cluster_bean_guvar', gu: 'ગુવાર', hi: 'ग्वार', en: 'Guar (Cluster Bean)', cat: 'cash', img: '/assets/images/crop-vegetables.jpg' },

  { id: 30, key: 'potato', gu: 'બટાકા', hi: 'आलू', en: 'Potato', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg', season: t('રવિ (શિયાળો)', 'रबी (सर्दी)', 'Rabi (Winter)'), price: t('₹1,200 – ₹2,400 / ક્વિ.', '₹1,200 – ₹2,400 / क्विं.', '₹1,200 – ₹2,400 / qtl') },
  { id: 31, key: 'tomato', gu: 'ટામેટા', hi: 'टमाटर', en: 'Tomato', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg', price: t('₹1,500 – ₹4,000 / ક્વિ.', '₹1,500 – ₹4,000 / क्विं.', '₹1,500 – ₹4,000 / qtl') },
  { id: 32, key: 'onion', gu: 'ડુંગળી', hi: 'प्याज', en: 'Onion', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg', price: t('₹1,600 – ₹3,500 / ક્વિ.', '₹1,600 – ₹3,500 / क्विं.', '₹1,600 – ₹3,500 / qtl') },
  { id: 33, key: 'garlic', gu: 'લસણ', hi: 'लहसुन', en: 'Garlic', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg', price: t('₹7,000 – ₹16,000 / ક્વિ.', '₹7,000 – ₹16,000 / क्विं.', '₹7,000 – ₹16,000 / qtl') },
  { id: 34, key: 'brinjal', gu: 'રીંગણ', hi: 'बैंगन', en: 'Brinjal', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 35, key: 'chilli_veg', gu: 'મરચાં', hi: 'हरी मिर्च', en: 'Green Chilli', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg', price: t('₹3,000 – ₹6,500 / ક્વિ.', '₹3,000 – ₹6,500 / क्विं.', '₹3,000 – ₹6,500 / qtl') },
  { id: 36, key: 'okra', gu: 'ભીંડા', hi: 'भिंडी', en: 'Okra (Bhindi)', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 37, key: 'bottle_gourd', gu: 'દૂધી', hi: 'लौकी', en: 'Bottle Gourd', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 38, key: 'ridge_gourd', gu: 'તુરીયા', hi: 'तोरई', en: 'Ridge Gourd', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 39, key: 'bitter_gourd', gu: 'કારેલા', hi: 'करेला', en: 'Bitter Gourd', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 40, key: 'cucumber', gu: 'કાકડી', hi: 'खीरा / ककड़ी', en: 'Cucumber', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 41, key: 'pumpkin', gu: 'કોળું', hi: 'कद्दू', en: 'Pumpkin', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 42, key: 'sponge_gourd', gu: 'ગલકા', hi: 'गिलकी / नेनुआ', en: 'Sponge Gourd', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 43, key: 'guar_veg', gu: 'ગવાર', hi: 'ग्वार फली', en: 'Guar Beans (Veg)', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 44, key: 'carrot', gu: 'ગાજર', hi: 'गाजर', en: 'Carrot', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 45, key: 'radish', gu: 'મૂળા', hi: 'मूली', en: 'Radish', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 46, key: 'beetroot', gu: 'બીટ', hi: 'चुकंदर', en: 'Beetroot', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 47, key: 'cabbage', gu: 'કોબીજ', hi: 'पत्ता गोभी', en: 'Cabbage', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 48, key: 'cauliflower', gu: 'ફૂલકોબી', hi: 'फूलगोभी', en: 'Cauliflower', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 49, key: 'spinach', gu: 'પાલક', hi: 'पालक', en: 'Spinach (Palak)', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 50, key: 'fenugreek_veg', gu: 'મેથી', hi: 'मेथी भाजी', en: 'Fenugreek Greens', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 51, key: 'coriander_veg', gu: 'ધાણા', hi: 'हरा धनिया', en: 'Coriander Greens', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 52, key: 'drumstick', gu: 'સરગવો', hi: 'सहजन', en: 'Drumstick (Moringa)', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 53, key: 'sweet_potato', gu: 'શક્કરિયા', hi: 'शकरकंद', en: 'Sweet Potato', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },
  { id: 54, key: 'purple_yam', gu: 'રતાળુ', hi: 'रतालू', en: 'Purple Yam (Ratalu)', cat: 'vegetable', img: '/assets/images/crop-vegetables.jpg' },

  { id: 55, key: 'mango', gu: 'કેરી', hi: 'आम', en: 'Mango', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg', price: t('₹4,500 – ₹12,000 / ક્વિ.', '₹4,500 – ₹12,000 / क्विं.', '₹4,500 – ₹12,000 / qtl') },
  { id: 56, key: 'banana', gu: 'કેળા', hi: 'केला', en: 'Banana', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg', price: t('₹1,200 – ₹2,400 / ક્વિ.', '₹1,200 – ₹2,400 / क्विं.', '₹1,200 – ₹2,400 / qtl') },
  { id: 57, key: 'pomegranate', gu: 'દાડમ', hi: 'अनार', en: 'Pomegranate', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg', price: t('₹6,000 – ₹14,000 / ક્વિ.', '₹6,000 – ₹14,000 / क्विं.', '₹6,000 – ₹14,000 / qtl') },
  { id: 58, key: 'sapota', gu: 'ચીકુ', hi: 'चीकू', en: 'Sapota (Chikoo)', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg' },
  { id: 59, key: 'guava', gu: 'જામફળ', hi: 'अमरूद', en: 'Guava', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg' },
  { id: 60, key: 'papaya', gu: 'પપૈયું', hi: 'पपीता', en: 'Papaya', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg' },
  { id: 61, key: 'lemon', gu: 'લીંબુ', hi: 'नींबू', en: 'Lemon (Kagzi)', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg' },
  { id: 62, key: 'mosambi', gu: 'મોસંબી', hi: 'मौसंबी', en: 'Sweet Lime (Mosambi)', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg' },
  { id: 63, key: 'orange', gu: 'નારંગી', hi: 'संतरा', en: 'Orange', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg' },
  { id: 64, key: 'grapes', gu: 'દ્રાક્ષ', hi: 'अंगूर', en: 'Grapes', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg' },
  { id: 65, key: 'watermelon', gu: 'તરબૂચ', hi: 'तरबूज', en: 'Watermelon', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg', season: t('ઉનાળુ', 'ग्रीष्म', 'Summer'), days: t('75–85 દિવસ', '75–85 दिन', '75–85 Days') },
  { id: 66, key: 'muskmelon', gu: 'ટેટી', hi: 'खरबूजा', en: 'Muskmelon', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg', season: t('ઉનાળુ', 'ग्रीष्म', 'Summer'), days: t('75–85 દિવસ', '75–85 दिन', '75–85 Days') },
  { id: 67, key: 'custard_apple', gu: 'સીતાફળ', hi: 'सीताफल', en: 'Custard Apple', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg' },
  { id: 68, key: 'jamun', gu: 'જાંબુ', hi: 'जामुन', en: 'Jamun', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg' },
  { id: 69, key: 'coconut', gu: 'નાળિયેર', hi: 'नारियल', en: 'Coconut', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg' },
  { id: 70, key: 'ber', gu: 'બોર', hi: 'बेर', en: 'Ber (Indian Jujube)', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg' },
  { id: 71, key: 'fig', gu: 'અંજીર', hi: 'अंजीर', en: 'Fig (Anjeer)', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg' },
  { id: 72, key: 'starfruit', gu: 'કમરખ', hi: 'कमरख', en: 'Star Fruit (Kamrakh)', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg' },
  { id: 73, key: 'jackfruit', gu: 'ફણસ', hi: 'कटहल', en: 'Jackfruit', cat: 'fruit', img: '/assets/images/crop-vegetables.jpg' },

  { id: 74, key: 'cumin', gu: 'જીરું', hi: 'जीरा', en: 'Cumin (Jeera)', cat: 'spice', img: '/assets/images/crop-cumin.jpg', season: t('રવિ (શિયાળો)', 'रबी (सर्दी)', 'Rabi (Winter)'), price: t('₹22,000 – ₹32,000 / ક્વિ.', '₹22,000 – ₹32,000 / क्विं.', '₹22,000 – ₹32,000 / qtl') },
  { id: 75, key: 'fennel', gu: 'વરિયાળી', hi: 'सौंफ', en: 'Fennel (Variyali)', cat: 'spice', img: '/assets/images/crop-cumin.jpg', price: t('₹9,000 – ₹16,000 / ક્વિ.', '₹9,000 – ₹16,000 / क्विं.', '₹9,000 – ₹16,000 / qtl') },
  { id: 76, key: 'coriander_seed', gu: 'ધાણા (મસાલા)', hi: 'सूखा धनिया', en: 'Coriander Seed', cat: 'spice', img: '/assets/images/crop-cumin.jpg' },
  { id: 77, key: 'fenugreek_seed', gu: 'મેથી (મસાલા)', hi: 'मेथी दाना', en: 'Fenugreek Seed', cat: 'spice', img: '/assets/images/crop-cumin.jpg' },
  { id: 78, key: 'turmeric', gu: 'હળદર', hi: 'हल्दी', en: 'Turmeric', cat: 'spice', img: '/assets/images/crop-cumin.jpg' },
  { id: 79, key: 'ginger', gu: 'આદુ', hi: 'अदरक', en: 'Ginger', cat: 'spice', img: '/assets/images/crop-cumin.jpg' },
  { id: 80, key: 'carom_ajwain', gu: 'અજમો', hi: 'अजवाइन', en: 'Carom Seeds (Ajwain)', cat: 'spice', img: '/assets/images/crop-cumin.jpg' },
  { id: 81, key: 'dill_suva', gu: 'સુવા', hi: 'सोया (सुवा)', en: 'Dill Seeds (Suva)', cat: 'spice', img: '/assets/images/crop-cumin.jpg' },
  { id: 82, key: 'red_chilli_spice', gu: 'મરચું', hi: 'लाल मिर्च', en: 'Red Chilli (Dry)', cat: 'spice', img: '/assets/images/crop-vegetables.jpg' },
  { id: 83, key: 'black_mustard_rai', gu: 'રાઈ', hi: 'राई', en: 'Black Mustard (Rai)', cat: 'spice', img: '/assets/images/crop-cumin.jpg' },

  { id: 84, key: 'aloe_vera', gu: 'એલોવેરા', hi: 'एलोवेरा', en: 'Aloe Vera', cat: 'medicinal', img: '/assets/images/crop-castor.jpg' },
  { id: 85, key: 'ashwagandha', gu: 'અશ્વગંધા', hi: 'अश्वगंधा', en: 'Ashwagandha', cat: 'medicinal', img: '/assets/images/crop-cumin.jpg' },
  { id: 86, key: 'isabgol', gu: 'ઇસબગુલ', hi: 'इसबगोल', en: 'Isabgol (Psyllium)', cat: 'medicinal', img: '/assets/images/crop-wheat.jpg', season: t('રવિ', 'रबी', 'Rabi'), price: t('₹12,000 – ₹17,000 / ક્વિ.', '₹12,000 – ₹17,000 / क्विं.', '₹12,000 – ₹17,000 / qtl') },
  { id: 87, key: 'tulsi', gu: 'તુલસી', hi: 'तुलसी', en: 'Holy Basil (Tulsi)', cat: 'medicinal', img: '/assets/images/crop-cumin.jpg' },
  { id: 88, key: 'shatavari', gu: 'શતાવરી', hi: 'शतावरी', en: 'Shatavari', cat: 'medicinal', img: '/assets/images/crop-castor.jpg' },
  { id: 89, key: 'safed_musli', gu: 'સફેદ મુસળી', hi: 'सफेद मूसली', en: 'Safed Musli', cat: 'medicinal', img: '/assets/images/crop-cumin.jpg' },
  { id: 90, key: 'neem', gu: 'લીમડો', hi: 'नीम', en: 'Neem', cat: 'medicinal', img: '/assets/images/crop-castor.jpg' },

  { id: 91, key: 'bamboo', gu: 'વાંસ', hi: 'बाँस', en: 'Bamboo', cat: 'other', img: '/assets/images/crop-maize.jpg' },
  { id: 92, key: 'fodder_general', gu: 'ઘાસચારો', hi: 'हरा चारा', en: 'Green Fodder', cat: 'other', img: '/assets/images/crop-maize.jpg' },
  { id: 93, key: 'lucerne', gu: 'લ્યુસર્ન (રજકો)', hi: 'रिजका (ल्यूसर्न)', en: 'Lucerne (Rajko)', cat: 'other', img: '/assets/images/crop-wheat.jpg' },
  { id: 94, key: 'fodder_jowar', gu: 'જુવારનો ચારો', hi: 'चरी ज्वार', en: 'Fodder Sorghum', cat: 'other', img: '/assets/images/crop-maize.jpg' },
  { id: 95, key: 'fodder_maize', gu: 'મકાઈનો ચારો', hi: 'मक्का चारा', en: 'Fodder Maize', cat: 'other', img: '/assets/images/crop-maize.jpg' },
  { id: 96, key: 'napier_grass', gu: 'નેપિયર ઘાસ', hi: 'नेपियर घास', en: 'Napier Grass', cat: 'other', img: '/assets/images/crop-maize.jpg' },
  { id: 97, key: 'subabul', gu: 'સુબબૂલ', hi: 'सुबबूल', en: 'Subabul', cat: 'other', img: '/assets/images/crop-castor.jpg' },
  { id: 98, key: 'dhaincha', gu: 'ધૈંચા', hi: 'ढैंचा', en: 'Dhaincha (Green Manure)', cat: 'other', img: '/assets/images/crop-castor.jpg' },
  { id: 99, key: 'sunn_hemp', gu: 'સણ', hi: 'सनई', en: 'Sunn Hemp (San)', cat: 'other', img: '/assets/images/crop-cotton.jpg' },
  { id: 100, key: 'indigo', gu: 'ગળી', hi: 'नील', en: 'Indigo (Gali)', cat: 'other', img: '/assets/images/crop-castor.jpg' }
];

export const CROP_DIRECTORY_100: CropDirectoryItem[] = SEEDS.map(s => {
  const d = CAT_DEFAULTS[s.cat];
  return {
    id: s.id,
    key: s.key,
    nameGu: s.gu,
    nameHi: s.hi,
    nameEn: s.en,
    category: s.cat,
    image: s.img,
    season: s.season ?? d.season,
    sowingTime: s.time ?? d.time,
    soilFarm: d.soil,
    durationDays: s.days ?? d.days,
    sowingMethod: d.sow,
    harvestCutMethod: d.cut,
    usesBenefits: d.uses,
    production: s.yield ?? d.yield,
    marketPrice: s.price ?? d.price,
    profitEstimate: d.profit,
    diseases: d.diseases,
    pestsEyalKitanu: s.pests ?? d.pests,
    solution: d.solution
  };
});
