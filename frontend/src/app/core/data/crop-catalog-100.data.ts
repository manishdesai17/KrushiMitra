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
  diseaseImage: string;
  pestImage: string;
  weedImage: string;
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
  climateWater: TriText;
  fertilizerDose: TriText;
  seedRateSpacing: TriText;
  cultivationCost: TriText;
  storageMethod: TriText;
  govtScheme: TriText;
}

export interface CropCategoryMeta {
  key: CropCatalogCategory | 'all';
  labelGu: string;
  labelHi: string;
  labelEn: string;
}

export const CROP_DIRECTORY_CATEGORIES: CropCategoryMeta[] = [
  { key: 'all', labelGu: 'બધા પાક', labelHi: 'सभी फसलें', labelEn: 'All Crops' },
  { key: 'cereal', labelGu: 'અનાજના પાક', labelHi: 'अनाज', labelEn: 'Cereals' },
  { key: 'pulse', labelGu: 'કઠોળના પાક', labelHi: 'दलहन', labelEn: 'Pulses' },
  { key: 'oilseed', labelGu: 'તેલીબિયાં', labelHi: 'तिलहन', labelEn: 'Oilseeds' },
  { key: 'cash', labelGu: 'રોકડિયા પાક', labelHi: 'नकदी फसल', labelEn: 'Cash Crops' },
  { key: 'vegetable', labelGu: 'શાકભાજી', labelHi: 'सब्ज़ियाँ', labelEn: 'Vegetables' },
  { key: 'fruit', labelGu: 'ફળો', labelHi: 'फल', labelEn: 'Fruits' },
  { key: 'spice', labelGu: 'મસાલા', labelHi: 'मसाले', labelEn: 'Spices' },
  { key: 'medicinal', labelGu: 'ઔષધીય', labelHi: 'औषधीय', labelEn: 'Medicinal' },
  { key: 'other', labelGu: 'ચારો અને અન્ય', labelHi: 'चारा व अन्य', labelEn: 'Fodder & Other' }
];

interface RawCropSeed {
  id: number;
  key: string;
  gu: string;
  hi: string;
  en: string;
  cat: CropCatalogCategory;
  img: string;
  diseaseImg?: string;
  pestImg?: string;
  season?: TriText;
  time?: TriText;
  days?: TriText;
  yield?: TriText;
  price?: TriText;
  pests?: TriText;
  diseases?: TriText;
  seedRate?: TriText;
  fertilizer?: TriText;
  cost?: TriText;
}

const t = (gu: string, hi: string, en: string): TriText => ({ gu, hi, en });

const CAT_DEFAULTS: Record<CropCatalogCategory, {
  diseaseImg: string; pestImg: string; weedImg: string;
  season: TriText; time: TriText; soil: TriText; days: TriText; sow: TriText; cut: TriText;
  uses: TriText; yield: TriText; price: TriText; profit: TriText; diseases: TriText; pests: TriText; solution: TriText;
  climateWater: TriText; fertilizerDose: TriText; seedRateSpacing: TriText; cultivationCost: TriText; storageMethod: TriText; govtScheme: TriText;
}> = {
  cereal: {
    diseaseImg: '/assets/images/problem-wheat-rust.jpg',
    pestImg: '/assets/images/problem-aphids-pest.jpg',
    weedImg: '/assets/images/problem-weed.jpg',
    season: t('રવિ / ખરીફ', 'रबी / खरीफ', 'Rabi / Kharif'),
    time: t('જૂન–જુલાઈ અથવા નવેમ્બર', 'जून–जुलाई या नवंबर', 'June–July or November'),
    soil: t('ગોરાડુ, મધ્યમ કાળી અને સારા નિતારવાળી જમીન (pH 6.5–7.8)', 'दोमट, मध्यम काली और जल निकासी वाली मिट्टी (pH 6.5–7.8)', 'Well-drained loamy to medium black soil (pH 6.5–7.8)'),
    days: t('100–130 દિવસ', '100–130 दिन', '100–130 Days'),
    sow: t('20–25 સેમી ચાસમાં વાવણી; બીજ માવજત પછી 4–5 સેમી ઊંડાઈએ વાવવું', '20–25 सेमी कतार में बुवाई; बीज उपचार के बाद 4–5 सेमी गहराई पर बोएँ', 'Line sowing at 20–25 cm row spacing and 4–5 cm depth after seed treatment'),
    cut: t('દાણા કઠણ થાય અને ડૂંડા સોનેરી સુકાય ત્યારે હાર્વેસ્ટર અથવા દાતરડાથી કાપણી કરો', 'दाने सख्त होने और बालियाँ सुनहरी सूखने पर हार्वेस्टर या दरांती से कटाई करें', 'Harvest with sickle or combine harvester when grains harden and ears turn golden'),
    uses: t('રોજિંદો ખોરાક, લોટ, પશુ ચારો અને ઔદ્યોગિક ઉપયોગ', 'दैनिक भोजन, आटा, पशु चारा और औद्योगिक उपयोग', 'Staple food grain, flour, livestock fodder, and industrial use'),
    yield: t('18–25 ક્વિન્ટલ / એકર', '18–25 क्विंटल / एकड़', '18–25 Quintal / Acre'),
    price: t('₹2,200 – ₹3,400 / ક્વિ.', '₹2,200 – ₹3,400 / क्विं.', '₹2,200 – ₹3,400 / qtl'),
    profit: t('અંદાજિત ચોખ્ખો નફો: ₹25,000 – ₹45,000 / એકર', 'अनुमानित शुद्ध लाभ: ₹25,000 – ₹45,000 / एकड़', 'Estimated Net Profit: ₹25,000 – ₹45,000 / Acre'),
    diseases: t('ગેરુ (Rust), પાનના ટપકાં અને મૂળનો સડો', 'रतुआ (Rust), पत्ती धब्बा और जड़ सड़न', 'Rust, leaf spot, and root rot'),
    pests: t('ગાભમારાની ઈયળ (Stem Borer), મોલોમશી અને લશ્કરી ઈયળ', 'तना छेदक इल्ली, माहू और सैनिक इल्ली', 'Stem borer caterpillar, aphids, and armyworm'),
    solution: t('પ્રમાણિત બીજ, સમયસર નીંદણ નિયંત્રણ, ફેરોમોન ટ્રેપ અને લીમડાના તેલનો છંટકાવ.', 'प्रमाणित बीज, समय पर निराई-गुड़ाई, फेरोमोन ट्रैप और नीम तेल का छिड़काव।', 'Use certified seeds, timely weeding, pheromone traps, and neem oil spray.'),
    climateWater: t('15°C–32°C તાપમાન; 450–700 mm પાણી; ફૂટ, ગાભ અને દાણા ભરાતી વખતે 4–6 પિયત.', '15°C–32°C तापमान; 450–700 mm पानी; कल्ले व दाना भरते समय 4–6 सिंचाई।', '15°C–32°C temp; 450–700 mm water; 4–6 critical irrigations at tillering & grain fill.'),
    fertilizerDose: t('એકર દીઠ 4 ટન છાણિયું ખાતર + 45 kg DAP + 80 kg યુરિયા (2 હપ્તામાં) + 20 kg પોટાશ.', 'प्रति एकड़ 4 टन गोबर खाद + 45 kg DAP + 80 kg यूरिया (2 बार) + 20 kg पोटाश।', '4 tons FYM + 45 kg DAP + 80 kg Urea (split) + 20 kg MOP per acre.'),
    seedRateSpacing: t('બીજ દર: 40–45 kg/એકર (ઘઉં/જવ) અથવા 4–6 kg/એકર (બાજરી/જુવાર); અંતર: 22.5 સેમી.', 'बीज दर: 40–45 kg/एकड़ (गेहूँ/जौ) या 4–6 kg/एकड़ (बाजरा/ज्वार); दूरी: 22.5 सेमी।', 'Seed rate: 40–45 kg/acre (wheat/barley) or 4–6 kg/acre (millet); 22.5 cm row spacing.'),
    cultivationCost: t('₹14,000 – ₹21,000 / એકર (ખેડ, બિયારણ, ખાતર, પિયત અને કાપણી સહિત).', '₹14,000 – ₹21,000 / एकड़ (जुताई, बीज, खाद, सिंचाई व कटाई सहित)।', '₹14,000 – ₹21,000 / Acre (tillage, seed, fertilizer, irrigation & harvest).'),
    storageMethod: t('દાણામાં 10–12% ભેજ રહે ત્યાં સુધી તડકે સુકવી સ્વચ્છ કોથળા કે અનાજ કોઠીમાં લીમડાના પાન સાથે સંગ્રહ કરો.', 'दानों में 10–12% नमी तक धूप में सुखाकर साफ बोरियों या कोठी में नीम की पत्तियों के साथ रखें।', 'Sun-dry grains to 10–12% moisture and store in clean gunny bags or bins with dried neem leaves.'),
    govtScheme: t('MSP ટેકાના ભાવે સરકારી ખરીદી + પ્રધાનમંત્રી ફસલ બીમા યોજના (PMFBY) પાક વીમો.', 'MSP समर्थन मूल्य पर सरकारी खरीद + प्रधानमंत्री फसल बीमा योजना (PMFBY)।', 'MSP government procurement support + PMFBY crop insurance coverage.')
  },
  pulse: {
    diseaseImg: '/assets/images/problem-powdery-mildew.jpg',
    pestImg: '/assets/images/problem-fruit-borer.jpg',
    weedImg: '/assets/images/problem-weed.jpg',
    season: t('ખરીફ / રવિ', 'खरीफ / रबी', 'Kharif / Rabi'),
    time: t('જૂન–જુલાઈ અથવા ઓક્ટોબર–નવેમ્બર', 'जून–जुलाई या अक्टूबर–नवंबर', 'June–July or October–November'),
    soil: t('હલકી થી મધ્યમ ગોરાડુ અને સારા નિતારવાળી જમીન (pH 6.5–7.5)', 'हल्की से मध्यम दोमट और जल निकासी वाली मिट्टी (pH 6.5–7.5)', 'Light to medium well-drained loamy soil (pH 6.5–7.5)'),
    days: t('75–150 દિવસ', '75–150 दिन', '75–150 Days'),
    sow: t('30–45 સેમી હારમાં વાવણી; રાઈઝોબિયમ કલ્ચરથી બીજ માવજત', '30–45 सेमी कतार में बुवाई; राइजोबियम कल्चर से बीज उपचार', 'Row sowing at 30–45 cm spacing after Rhizobium seed treatment'),
    cut: t('80% શીંગો સુકાઈને ભૂરા રંગની થાય ત્યારે સવારે કાપણી કરીને ખળામાં સુકવવું', '80% फलियां सूखकर भूरी होने पर सुबह कटाई करके सुखाएँ', 'Harvest in the morning when 80% of pods turn brown and dry'),
    uses: t('પ્રોટીનયુક્ત દાળ, જમીનમાં નાઇટ્રોજન સ્થિરીકરણ અને પશુ ચારો', 'प्रोटीन युक्त दाल, मिट्टी में नाइट्रोजन स्थिरीकरण और पशु चारा', 'Protein-rich pulses, natural soil nitrogen fixation, and fodder'),
    yield: t('6–10 ક્વિન્ટલ / એકર', '6–10 क्विंटल / एकड़', '6–10 Quintal / Acre'),
    price: t('₹6,000 – ₹9,500 / ક્વિ.', '₹6,000 – ₹9,500 / क्विं.', '₹6,000 – ₹9,500 / qtl'),
    profit: t('અંદાજિત ચોખ્ખો નફો: ₹28,000 – ₹55,000 / એકર', 'अनुमानित शुद्ध लाभ: ₹28,000 – ₹55,000 / एकड़', 'Estimated Net Profit: ₹28,000 – ₹55,000 / Acre'),
    diseases: t('સુકારો (Wilt), ભભૂતિયો રોગ અને પીળો પંચરંગિયો', 'उकठा (Wilt), चूर्णिल आसिता और पीला मोज़ेक', 'Wilt, powdery mildew, and yellow mosaic virus'),
    pests: t('શીંગ કોરી ખાનાર ઈયળ (Pod Borer), સફેદ માખી અને મોલો', 'फली छेदक इल्ली, सफेद मक्खी और माहू', 'Pod borer caterpillar, whitefly, and aphids'),
    solution: t('રોગપ્રતિકારક જાત, પીળા ચીકણા પિંજરા, લીમડાનું દ્રાવણ અને જૈવિક નિયંત્રણ.', 'रोग प्रतिरोधी किस्म, पीले चिपचिपे ट्रैप, नीम अर्क व जैविक नियंत्रण।', 'Grow resistant varieties, use yellow sticky traps, neem extract, and bio-control.'),
    climateWater: t('20°C–34°C તાપમાન; ઓછું પાણી (350–500 mm); ફૂલ અને શીંગ બેસતી વખતે 1–2 પિયત.', '20°C–34°C तापमान; कम पानी (350–500 mm); फूल व फली बनते समय 1–2 सिंचाई।', '20°C–34°C temp; low water (350–500 mm); 1–2 irrigations at flowering and pod set.'),
    fertilizerDose: t('એકર દીઠ 2–3 ટન કમ્પોસ્ટ + 40 kg DAP + 15 kg સલ્ફર (રાઈઝોબિયમ માવજતથી નાઇટ્રોજન બચત).', 'प्रति एकड़ 2–3 टन कम्पोस्ट + 40 kg DAP + 15 kg सल्फर।', '2–3 tons compost + 40 kg DAP + 15 kg Sulphur per acre with Rhizobium culture.'),
    seedRateSpacing: t('બીજ દર: 8–10 kg/એકર (મગ/અડદ/તુવેર) અથવા 25–30 kg/એકર (ચણા); અંતર: 30–45 x 10 સેમી.', 'बीज दर: 8–10 kg/एकड़ (मूँग/तुअर) या 25–30 kg/एकड़ (चना); दूरी: 30–45 x 10 सेमी।', 'Seed rate: 8–10 kg/acre (moong/tur) or 25–30 kg/acre (chana); 30–45 x 10 cm spacing.'),
    cultivationCost: t('₹12,000 – ₹18,000 / એકર (બિયારણ, માવજત, નીંદણ અને લણણી).', '₹12,000 – ₹18,000 / एकड़ (बीज, उपचार, निराई व कटाई)।', '₹12,000 – ₹18,000 / Acre (seed, treatment, weeding & harvesting).'),
    storageMethod: t('દાણાને 9–10% ભેજ સુધી સુકવીને એરટાઈટ ડબ્બા અથવા પલ્સ બેગમાં રાખો જેથી ઘૂણ ન પડે.', 'दानों को 9–10% नमी तक सुखाकर एयरटाइट बोरियों या ड्रम में रखें।', 'Dry pulses to 9–10% moisture and store in airtight bags or drums to prevent bruchids.'),
    govtScheme: t('NAFED ટેકાના ભાવે ખરીદી + રાષ્ટ્રીય ખાદ્ય સુરક્ષા મિશન (NFSM) બિયારણ સબસિડી.', 'NAFED MSP खरीद + राष्ट्रीय खाद्य सुरक्षा मिशन (NFSM) बीज सब्सिडी।', 'NAFED MSP procurement + NFSM certified pulse seed subsidy.')
  },
  oilseed: {
    diseaseImg: '/assets/images/problem-leaf-disease.jpg',
    pestImg: '/assets/images/problem-aphids-pest.jpg',
    weedImg: '/assets/images/problem-weed.jpg',
    season: t('ખરીફ / રવિ / ઉનાળુ', 'खरीफ / रबी / ग्रीष्म', 'Kharif / Rabi / Summer'),
    time: t('જૂન–જુલાઈ અથવા ઓક્ટોબર–નવેમ્બર', 'जून–जुलाई या अक्टूबर–नवंबर', 'June–July or October–November'),
    soil: t('રેતાળ-ગોરાડુ થી મધ્યમ કાળી, નિતારવાળી જમીન (pH 6.5–7.8)', 'बलुई-दोमट से मध्यम काली, अच्छी जल निकासी वाली मिट्टी', 'Well-drained sandy loam to medium black soil (pH 6.5–7.8)'),
    days: t('95–135 દિવસ', '95–135 दिन', '95–135 Days'),
    sow: t('30–60 સેમી અંતરે ચાસમાં વાવણી; સલ્ફર અને જીપ્સમ જમીનમાં આપવું', '30–60 सेमी कतार में बुवाई; मिट्टी में सल्फर व जिप्सम डालें', 'Sow in rows 30–60 cm apart; apply sulphur and gypsum to soil'),
    cut: t('પાન પીળા પડી ખરી જાય અને શીંગો/ડૂંડા પાકીને ખખડે ત્યારે કાપણી કરવી', 'पत्तियाँ पीली पड़कर झड़ने और फलियाँ पकने पर कटाई करें', 'Harvest when leaves yellow/drop and pods or capsules rattle dry'),
    uses: t('ખાદ્ય તેલ, ખોળ (પશુ આહાર) અને ઔદ્યોગિક તેલ', 'खाद्य तेल, खली (पशु आहार) और औद्योगिक उपयोग', 'Edible oil, protein-rich oilcake (cattle feed), and industrial oil'),
    yield: t('8–14 ક્વિન્ટલ / એકર', '8–14 क्विंटल / एकड़', '8–14 Quintal / Acre'),
    price: t('₹5,500 – ₹8,500 / ક્વિ.', '₹5,500 – ₹8,500 / क्विं.', '₹5,500 – ₹8,500 / qtl'),
    profit: t('અંદાજિત ચોખ્ખો નફો: ₹30,000 – ₹60,000 / એકર', 'अनुमानित शुद्ध लाभ: ₹30,000 – ₹60,000 / एकड़', 'Estimated Net Profit: ₹30,000 – ₹60,000 / Acre'),
    diseases: t('ટીક્કા રોગ, સફેદ ગેરુ અને મૂળનો કોહવારો', 'टिक्का रोग, सफेद रतुआ और जड़ सड़न', 'Tikka leaf spot, white rust, and root rot'),
    pests: t('લીલી ઈયળ, ઘોડિયા ઈયળ, થ્રીપ્સ અને મોલોમશી', 'हरी इल्ली, सेमी-लूपर इल्ली, थ्रिप्स और माहू', 'Helicoverpa caterpillar, semilooper, thrips, and aphids'),
    solution: t('ટ્રાયકોડર્મા બીજ માવજત, પ્રકાશ પિંજરા અને સમયસર નીંદણ-પિયત વ્યવસ્થા.', 'ट्राइकोडर्मा बीज उपचार, प्रकाश प्रपंच और समय पर सिंचाई-निराई।', 'Trichoderma seed treatment, light traps, and timely weeding & irrigation.'),
    climateWater: t('20°C–35°C તાપમાન; 450–650 mm પાણી; ફૂલ અને દાણા/શીંગ વિકાસ સમયે પિયત ખાસ જરૂરી.', '20°C–35°C तापमान; 450–650 mm पानी; फूल व दाना बनते समय सिंचाई जरूरी।', '20°C–35°C temp; 450–650 mm water; critical irrigation during flowering & pod filling.'),
    fertilizerDose: t('એકર દીઠ 4 ટન છાણિયું ખાતર + 40 kg DAP + 25 kg યુરિયા + 200 kg જીપ્સમ (તેલ ટકાવારી માટે).', 'प्रति एकड़ 4 टन गोबर खाद + 40 kg DAP + 25 kg यूरिया + 200 kg जिप्सम।', '4 tons FYM + 40 kg DAP + 25 kg Urea + 200 kg Gypsum per acre for higher oil content.'),
    seedRateSpacing: t('બીજ દર: મગફળી 45 kg, રાયડો/તલ 2–3 kg, સોયાબીન 30 kg/એકર; અંતર: 30–60 સેમી.', 'बीज दर: मूँगफली 45 kg, सरसों/तिल 2–3 kg, सोयाबीन 30 kg/एकड़; दूरी: 30–60 सेमी।', 'Seed rate: Groundnut 45 kg, Mustard/Til 2–3 kg, Soybean 30 kg/acre; 30–60 cm spacing.'),
    cultivationCost: t('₹16,000 – ₹24,000 / એકર (બિયારણ, જીપ્સમ, નીંદણ અને ઉપાડ/કાપણી).', '₹16,000 – ₹24,000 / एकड़ (बीज, जिप्सम, निराई व कटाई)।', '₹16,000 – ₹24,000 / Acre (seed, gypsum, weeding & harvest).'),
    storageMethod: t('બીજમાં 8–9% ભેજ રહે ત્યાં સુધી સુકવીને સૂકા, હવાઉજાસવાળા ગોદામમાં રાખો જેથી ફૂગ ન લાગે.', 'बीज में 8–9% नमी तक सुखाकर सूखे व हवादार गोदाम में सुरक्षित रखें।', 'Dry oilseeds to 8–9% moisture and store in dry ventilated bags to prevent aflatoxin/fungus.'),
    govtScheme: t('NMEO-OS તેલીબિયાં મિશન હેઠળ બિયારણ કિટ + ટેકાના ભાવે ખરીદી અને ટપક સિંચાઈ સબસિડી.', 'NMEO-OS तिलहन मिशन के तहत बीज किट + MSP खरीद व ड्रिप सब्सिडी।', 'NMEO-OS seed kit support + MSP procurement & micro-irrigation subsidy.')
  },
  cash: {
    diseaseImg: '/assets/images/problem-leaf-disease.jpg',
    pestImg: '/assets/images/problem-cotton-bollworm.jpg',
    weedImg: '/assets/images/problem-weed.jpg',
    season: t('ખરીફ / વાર્ષિક', 'खरीफ / वार्षिक', 'Kharif / Annual'),
    time: t('મે–જુલાઈ (ચોમાસાની શરૂઆત)', 'मई–जुलाई (मानसून की शुरुआत)', 'May–July (Onset of Monsoon)'),
    soil: t('ઊંડી કાળી અને મધ્યમ ગોરાડુ ફળદ્રુપ જમીન (pH 6.5–8.0)', 'गहरी काली और मध्यम दोमट उपजाऊ मिट्टी', 'Fertile deep black to medium loamy soil (pH 6.5–8.0)'),
    days: t('150–300 દિવસ', '150–300 दिन', '150–300 Days'),
    sow: t('90–120 સેમી અંતરે પાળા પદ્ધતિ અથવા ટપક સિંચાઈ સાથે વાવણી', '90–120 सेमी दूरी पर मेड़-नाली या ड्रिप सिंचाई के साथ बुवाई', 'Ridge & furrow or drip-irrigated planting at 90–120 cm spacing'),
    cut: t('પૂર્ણ પરિપક્વતાએ વીણણી / કાપણી તબક્કાવાર સૂકા હવામાનમાં કરવી', 'पूर्ण परिपक्वता पर चरणबद्ध कटाई / तुड़ाई सूखे मौसम में करें', 'Pick or cut in dry weather at full maturity across harvest rounds'),
    uses: t('કાપડ, ખાંડ, ઉદ્યોગ અને ઊંચી રોકડ આવક આપતો પાક', 'कपड़ा, चीनी, उद्योग और उच्च नकदी आय वाली फसल', 'Textile, sugar, industrial processing, and high cash income'),
    yield: t('12–400 ક્વિન્ટલ / એકર (પાક મુજબ)', '12–400 क्विंटल / एकड़ (फसल अनुसार)', '12–400 Quintal / Acre (crop-dependent)'),
    price: t('₹3,200 – ₹8,200 / ક્વિ.', '₹3,200 – ₹8,200 / क्विं.', '₹3,200 – ₹8,200 / qtl'),
    profit: t('અંદાજિત ચોખ્ખો નફો: ₹45,000 – ₹90,000 / એકર', 'अनुमानित शुद्ध लाभ: ₹45,000 – ₹90,000 / एकड़', 'Estimated Net Profit: ₹45,000 – ₹90,000 / Acre'),
    diseases: t('પાનાનો સુકારો, લાલ સડો અને મૂળનો રોગ', 'पत्ती झुलसा, लाल सड़न और जड़ रोग', 'Leaf blight, red rot, and root wilt'),
    pests: t('ગુલાબી ઈયળ, સફેદ માખી, થ્રીપ્સ અને ગાભમારાની ઈયળ', 'गुलाबी सुंडी, सफेद मक्खी, थ्रिप्स और तना छेदक इल्ली', 'Pink bollworm, whitefly, thrips, and stem borer caterpillar'),
    solution: t('ફેરોમોન ટ્રેપ, સંતુલિત ખાતર, પાક ફેરબદલી અને કૃષિ અધિકારીની સલાહ મુજબ છંટકાવ.', 'फेरोमोन ट्रैप, संतुलित खाद, फसल चक्र व कृषि अधिकारी की सलाह से छिड़काव।', 'Install pheromone traps, rotate crops, balance NPK, and consult agri officer.'),
    climateWater: t('22°C–38°C તાપમાન; 700–1200 mm પાણી; ટપક સિંચાઈથી 40% પાણી બચે અને ઉપજ વધે.', '22°C–38°C तापमान; 700–1200 mm पानी; ड्रिप सिंचाई से 40% पानी बचत व अधिक उपज।', '22°C–38°C temp; 700–1200 mm water; drip irrigation saves 40% water and boosts yield.'),
    fertilizerDose: t('એકર દીઠ 5 ટન છાણિયું ખાતર + 50 kg DAP + 90 kg યુરિયા (3 હપ્તામાં) + 30 kg પોટાશ.', 'प्रति एकड़ 5 टन गोबर खाद + 50 kg DAP + 90 kg यूरिया (3 बार) + 30 kg पोटाश।', '5 tons FYM + 50 kg DAP + 90 kg Urea (3 splits) + 30 kg MOP per acre.'),
    seedRateSpacing: t('બીજ દર: કપાસ 1.8 kg/એકર (90x45 સેમી), શેરડી 25,000 આંખના ટુકડા/એકર.', 'बीज दर: कपास 1.8 kg/एकड़ (90x45 सेमी), गन्ना 25,000 दो-आँख के टुकड़े/एकड़।', 'Seed rate: Cotton 1.8 kg/acre (90x45 cm), Sugarcane 25,000 two-bud setts/acre.'),
    cultivationCost: t('₹24,000 – ₹38,000 / એકર (બિયારણ, ટપક ખાતર, જીવાત નિયંત્રણ અને વીણણી મજૂરી).', '₹24,000 – ₹38,000 / एकड़ (बीज, खाद, कीट प्रबंधन व तुड़ाई मजदूरी)।', '₹24,000 – ₹38,000 / Acre (seed, fertigation, pest control & picking labour).'),
    storageMethod: t('સૂકા, સ્વચ્છ ગોદામમાં ભેજથી દૂર રાખવું; જમીન પર પ્લાસ્ટિક શીટ પાથરી ગાંસડી/ઢગલો કરવો.', 'सूखे, साफ गोदाम में नमी से दूर रखें; फर्श पर तिरपाल बिछाकर भंडारण करें।', 'Store dry produce off the floor on tarpaulin sheets in a ventilated, moisture-free godown.'),
    govtScheme: t('CCI કપાસ ટેકાની ખરીદી / FRP શેરડી ભાવ + ટપક સિંચાઈ (PMKSY) પર 50–70% સબસિડી.', 'CCI कपास MSP / गन्ना FRP + ड्रिप सिंचाई (PMKSY) पर 50–70% सब्सिडी।', 'CCI Cotton MSP / Sugarcane FRP + 50–70% PMKSY drip irrigation subsidy.')
  },
  vegetable: {
    diseaseImg: '/assets/images/problem-powdery-mildew.jpg',
    pestImg: '/assets/images/problem-fruit-borer.jpg',
    weedImg: '/assets/images/problem-weed.jpg',
    season: t('ખરીફ / રવિ / ઉનાળુ', 'खरीफ / रबी / ग्रीष्म', 'Kharif / Rabi / Summer'),
    time: t('જૂન–જુલાઈ, ઓક્ટોબર–નવેમ્બર અથવા ફેબ્રુઆરી', 'जून–जुलाई, अक्टूबर–नवंबर या फरवरी', 'June–July, Oct–Nov, or February'),
    soil: t('ફળદ્રુપ ગોરાડુ, સેન્દ્રિય ખાતરયુક્ત નિતારવાળી જમીન (pH 6.0–7.2)', 'उपजाऊ दोमट, जैविक खाद युक्त जल निकासी वाली मिट्टी', 'Fertile, organic-rich, well-drained loamy soil (pH 6.0–7.2)'),
    days: t('55–110 દિવસ', '55–110 दिन', '55–110 Days'),
    sow: t('ધરુવાડિયામાં રોપા ઉછેરી અથવા સીધી વાવણી 45–60 સેમી ગાદી પાળા પર કરવી', 'नर्सरी में पौध तैयार कर या सीधी बुवाई 45–60 सेमी उठी मेड़ पर करें', 'Transplant nursery seedlings or sow directly on 45–60 cm raised beds'),
    cut: t('તાજા, કોમળ અને યોગ્ય કદના ફળ/શાક વહેલી સવારે ઉતારીને ગ્રેડિંગ કરો', 'ताज़ी, कोमल और सही आकार की सब्ज़ी सुबह तोड़कर ग्रेडिंग करें', 'Harvest tender, market-sized produce early morning and grade cleanly'),
    uses: t('દૈનિક રસોઈ, તાજું બજાર અને પ્રોસેસિંગ ઉદ્યોગ', 'दैनिक रसोई, ताज़ा बाज़ार और प्रसंस्करण उद्योग', 'Daily kitchen use, fresh vegetable market, and food processing'),
    yield: t('60–140 ક્વિન્ટલ / એકર', '60–140 क्विंटल / एकड़', '60–140 Quintal / Acre'),
    price: t('₹1,200 – ₹4,500 / ક્વિ.', '₹1,200 – ₹4,500 / क्विं.', '₹1,200 – ₹4,500 / qtl'),
    profit: t('અંદાજિત ચોખ્ખો નફો: ₹45,000 – ₹1,10,000 / એકર', 'अनुमानित शुद्ध लाभ: ₹45,000 – ₹1,10,000 / एकड़', 'Estimated Net Profit: ₹45,000 – ₹1,10,000 / Acre'),
    diseases: t('પાનના ટપકાં (Blight), કૂકડ (Leaf Curl) અને મૂળ ગાંઠનો રોગ', 'झुलसा (Blight), पत्ता मरोड़ (Leaf Curl) और जड़ गाँठ रोग', 'Early/late blight, leaf curl virus, and root-knot nematodes'),
    pests: t('ફળ કોરી ખાનાર ઈયળ, સફેદ માખી, થ્રીપ્સ અને લાલ કરોળિયો', 'फल छेदक इल्ली, सफेद मक्खी, थ्रिप्स और लाल मकड़ी', 'Fruit borer caterpillar, whitefly, thrips, and red spider mites'),
    solution: t('મલ્ચિંગ પેપર, ટપક સિંચાઈ, પીળા-વાદળી ચીકણા ટ્રેપ અને લીમડા આધારિત છંટકાવ.', 'मल्चिंग पेपर, ड्रिप सिंचाई, पीले-नीले चिपचिपे ट्रैप और नीम आधारित छिड़काव।', 'Use plastic mulching, drip irrigation, yellow/blue sticky traps, and neem spray.'),
    climateWater: t('18°C–32°C તાપમાન; દર 4–6 દિવસે હળવું પિયત (ટપક પદ્ધતિ શ્રેષ્ઠ); પાણી ભરાવો ન થવો જોઈએ.', '18°C–32°C तापमान; हर 4–6 दिन में हल्की सिंचाई (ड्रिप श्रेष्ठ); जलभराव न होने दें।', '18°C–32°C temp; light irrigation every 4–6 days (drip ideal); avoid waterlogging.'),
    fertilizerDose: t('એકર દીઠ 6 ટન કમ્પોસ્ટ + 50 kg DAP + 75 kg યુરિયા + 35 kg પોટાશ + સૂક્ષ્મ પોષક તત્વો.', 'प्रति एकड़ 6 टन कम्पोस्ट + 50 kg DAP + 75 kg यूरिया + 35 kg पोटाश + सूक्ष्म पोषक तत्व।', '6 tons compost + 50 kg DAP + 75 kg Urea + 35 kg MOP + micronutrients per acre.'),
    seedRateSpacing: t('બીજ દર: 150–400 ગ્રામ/એકર (રોપા) અથવા 2–4 kg/એકર (સીધી વાવણી); અંતર: 60x45 સેમી.', 'बीज दर: 150–400 ग्राम/एकड़ (नर्सरी) या 2–4 kg/एकड़ (सीधी बुवाई); दूरी: 60x45 सेमी।', 'Seed rate: 150–400 g/acre (nursery) or 2–4 kg/acre (direct); 60x45 cm spacing.'),
    cultivationCost: t('₹25,000 – ₹42,000 / એકર (રોપા, મલ્ચિંગ, ટપક, વાંસ/તાર અને વીણણી).', '₹25,000 – ₹42,000 / एकड़ (पौध, मल्चिंग, ड्रिप, मचान व तुड़ाई)।', '₹25,000 – ₹42,000 / Acre (seedlings, mulching, drip, staking & picking).'),
    storageMethod: t('તાજા શાકભાજીને છાંયડે ઠંડા કરી હવાદાર પ્લાસ્ટિક કેરેટમાં પેક કરી 24 કલાકમાં મંડીમાં પહોંચાડો.', 'ताज़ी सब्जियों को छाया में ठंडा कर हवादार क्रेट में पैक करें और 24 घंटे में मंडी पहुँचाएँ।', 'Pre-cool in shade, pack in ventilated plastic crates, and market within 24 hours (or cold-store).'),
    govtScheme: t('રાષ્ટ્રીય બાગાયત મિશન (NHM) હેઠળ મલ્ચિંગ, પ્લાસ્ટિક કેરેટ અને હાઇબ્રિડ શાકભાજી સબસિડી.', 'राष्ट्रीय बागवानी मिशन (NHM) के तहत मल्चिंग, क्रेट व संकर बीज सब्सिडी।', 'NHM / MIDH subsidy for plastic mulching, crates, and hybrid vegetable cultivation.')
  },
  fruit: {
    diseaseImg: '/assets/images/problem-powdery-mildew.jpg',
    pestImg: '/assets/images/problem-fruit-borer.jpg',
    weedImg: '/assets/images/problem-weed.jpg',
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
    solution: t('ફ્રુટ ફ્લાય ટ્રેપ, નિયમિત છંટકાવ-કાપણી (Pruning) અને ટપક ખાતર વ્યવસ્થા.', 'फ्रूट फ्लाई ट्रैप, नियमित छंटाई (Pruning) और ड्रिप खाद प्रबंधन।', 'Use fruit-fly pheromone traps, timely canopy pruning, and drip fertigation.'),
    climateWater: t('20°C–38°C તાપમાન; ફળ બેસ્યા પછી નિયમિત ટપક પિયત; ફૂલ આવતા પહેલા પિયત તાણ આપવું.', '20°C–38°C तापमान; फल लगने के बाद नियमित ड्रिप सिंचाई; फूल से पहले हल्का तनाव दें।', '20°C–38°C temp; steady drip irrigation post fruit-set; mild stress before flowering.'),
    fertilizerDose: t('ઝાડ દીઠ 20–30 kg છાણિયું ખાતર + 500g યુરિયા + 500g DAP + 500g પોટાશ (ઉંમર મુજબ).', 'प्रति पौधा 20–30 kg गोबर खाद + 500g यूरिया + 500g DAP + 500g पोटाश।', '20–30 kg FYM + 500g Urea + 500g DAP + 500g MOP per mature tree annually.'),
    seedRateSpacing: t('રોપા અંતર: 6x6 મીટર (કેરી/ચીકુ) અથવા 2x2 મીટર (કેળા/પપૈયું); એકરે 110–1,000 રોપા.', 'पौध दूरी: 6x6 मीटर (आम/चीकू) या 2x2 मीटर (केला/पपीता); प्रति एकड़ 110–1,000 पौधे।', 'Spacing: 6x6 m (mango/sapota) or 2x2 m (banana/papaya); 110–1,000 plants/acre.'),
    cultivationCost: t('₹35,000 – ₹65,000 / એકર (રોપા, ખાડા, ટપક અને બગીચાની જાળવણી).', '₹35,000 – ₹65,000 / एकड़ (पौधे, गड्ढे, ड्रिप व बाग देखभाल)।', '₹35,000 – ₹65,000 / Acre (saplings, pits, drip & orchard care).'),
    storageMethod: t('ફળને ડાઘ પડ્યા વિના છાંયડે ગ્રેડિંગ કરી કુશન કરેલા બોક્સ/કેરેટમાં 10°C–14°C પર સંગ્રહ કરો.', 'फलों को खरोंच रहित ग्रेडिंग कर गद्देदार क्रेट/बॉक्स में ठंडे स्थान पर रखें।', 'Grade gently without bruising, pack in cushioned boxes/crates, and store cool at 10–14°C.'),
    govtScheme: t('બાગાયત ખાતાની ફળઝાડ વાવેતર સહાય, ફ્રુટ કવર સબસિડી અને પેક-હાઉસ યોજના.', 'बागवानी विभाग फलरोपण अनुदान, फ्रूट कवर सब्सिडी व पैक-हाउस योजना।', 'Horticulture orchard establishment grant, fruit-bagging & pack-house subsidies.')
  },
  spice: {
    diseaseImg: '/assets/images/problem-powdery-mildew.jpg',
    pestImg: '/assets/images/problem-aphids-pest.jpg',
    weedImg: '/assets/images/problem-weed.jpg',
    season: t('રવિ / ખરીફ', 'रबी / खरीफ', 'Rabi / Kharif'),
    time: t('ઓક્ટોબર–નવેમ્બર અથવા મે–જૂન', 'अक्टूबर–नवंबर या मई–जून', 'October–November or May–June'),
    soil: t('રેતાળ-ગોરાડુ થી મધ્યમ જમીન, પાણી ન ભરાય તેવી (pH 6.5–7.8)', 'बलुई-दोमट से मध्यम मिट्टी, जलभराव रहित', 'Well-drained sandy loam soil with zero waterlogging (pH 6.5–7.8)'),
    days: t('105–240 દિવસ', '105–240 दिन', '105–240 Days'),
    sow: t('ચાસમાં અથવા ક્યારા પદ્ધતિથી હળવી ઊંડાઈએ વાવણી અને સૂક્ષ્મ પિયત', 'कतार या क्यारी विधि से हल्की गहराई पर बुवाई व सूक्ष्म सिंचाई', 'Shallow sowing in lines or flat beds with light micro-irrigation'),
    cut: t('દાણા/ગાંઠ પૂર્ણ પાકે ત્યારે સવારે કાપણી કરીને છાંયડે કે તડકે સુકવીને સાફ કરવું', 'दाने/गाँठ पकने पर सुबह कटाई करके सुखाएँ और ग्रेडिंग करें', 'Harvest in morning at full maturity, dry cleanly, and winnow/grade'),
    uses: t('રસોઈ મસાલા, આયુર્વેદ, તેલ નિષ્કર્ષણ અને નિકાસ', 'रसोई मसाले, आयुर्वेद, तेल निष्कर्षण और निर्यात', 'Culinary spices, Ayurveda, essential oil extraction, and export'),
    yield: t('5–45 ક્વિન્ટલ / એકર (પાક મુજબ)', '5–45 क्विंटल / एकड़ (फसल अनुसार)', '5–45 Quintal / Acre (crop-dependent)'),
    price: t('₹8,000 – ₹28,000 / ક્વિ.', '₹8,000 – ₹28,000 / क्विं.', '₹8,000 – ₹28,000 / qtl'),
    profit: t('અંદાજિત ચોખ્ખો નફો: ₹50,000 – ₹1,40,000 / એકર', 'अनुमानित शुद्ध लाभ: ₹50,000 – ₹1,40,000 / एकड़', 'Estimated Net Profit: ₹50,000 – ₹1,40,000 / Acre'),
    diseases: t('ચરમી (Blight), સુકારો અને ભભૂતિયો રોગ', 'झुलसा (Blight), उकठा और चूर्णिल आसिता', 'Alternaria blight, wilt, and powdery mildew'),
    pests: t('મોલોમશી (Aphids), થ્રીપ્સ અને ગાંઠ કોરી ખાનાર ઈયળ', 'माहू (Aphids), थ्रिप्स और गाँठ छेदक इल्ली', 'Aphids, thrips, and rhizome/capsule borer caterpillar'),
    solution: t('પિયત નિયંત્રણ (વધુ ભેજ ટાળવો), પીળા ટ્રેપ અને જૈવિક ફૂગનાશક માવજત.', 'सिंचाई नियंत्रण (अधिक नमी से बचें), पीले ट्रैप व जैविक फफूंदनाशी।', 'Avoid excess humidity, install yellow traps, and use bio-fungicides.'),
    climateWater: t('15°C–30°C ઠંડું-સૂકું વાતાવરણ (રવિ મસાલા માટે); વધુ ઝાકળ કે વાદળછાયા વાતાવરણમાં પિયત ટાળવું.', '15°C–30°C ठंडा-शुष्क मौसम; अधिक ओस या बादल होने पर सिंचाई टालें।', '15°C–30°C cool dry climate; skip irrigation during heavy dew or cloudy weather.'),
    fertilizerDose: t('એકર દીઠ 3–4 ટન સારું કમ્પોસ્ટ + 35 kg DAP + 35 kg યુરિયા + 15 kg પોટાશ.', 'प्रति एकड़ 3–4 टन पकी खाद + 35 kg DAP + 35 kg यूरिया + 15 kg पोटाश।', '3–4 tons compost + 35 kg DAP + 35 kg Urea + 15 kg MOP per acre.'),
    seedRateSpacing: t('બીજ દર: જીરું/વરિયાળી/અજમો 4–5 kg/એકર, ધાણા 8–10 kg/એકર, હળદર/આદુ 600–800 kg ગાંઠ.', 'बीज दर: जीरा/सौंफ 4–5 kg/एकड़, धनिया 8–10 kg/एकड़, हल्दी/अदरक 600–800 kg कंद।', 'Seed rate: Cumin/Fennel 4–5 kg, Coriander 8–10 kg, Turmeric/Ginger 600–800 kg rhizomes/acre.'),
    cultivationCost: t('₹18,000 – ₹35,000 / એકર (બિયારણ, ફૂગ નિયંત્રણ, નીંદણ અને સફાઈ).', '₹18,000 – ₹35,000 / एकड़ (बीज, फफूंद नियंत्रण, निराई व सफाई)।', '₹18,000 – ₹35,000 / Acre (seed, blight protection, weeding & grading).'),
    storageMethod: t('મસાલા બીજને 8–9% ભેજ સુધી છાંયડે સુકવી સુગંધ જળવાય તે રીતે એરટાઈટ બેગમાં સંગ્રહ કરો.', 'मसाला बीजों को 8–9% नमी तक छाया में सुखाकर खुशबू सुरक्षित रखने हेतु एयरटाइट बोरी में रखें।', 'Shade-dry spices to 8–9% moisture and pack in moisture-proof bags to preserve aroma.'),
    govtScheme: t('સ્પાઇસીસ બોર્ડ અને રાજ્ય મસાલા વિકાસ યોજના હેઠળ ફુવારા પિયત અને પ્લાસ્ટિક શીટ સબસિડી.', 'मसाला बोर्ड व राज्य मसाला विकास योजना के तहत फव्वारा सिंचाई व तिरपाल सब्सिडी।', 'Spices Board & state spice mission subsidies for sprinklers and drying tarpaulins.')
  },
  medicinal: {
    diseaseImg: '/assets/images/problem-leaf-disease.jpg',
    pestImg: '/assets/images/problem-aphids-pest.jpg',
    weedImg: '/assets/images/problem-weed.jpg',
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
    solution: t('જૈવિક ખેતી પદ્ધતિ, છાણિયું ખાતર અને લીમડાના અર્કનો ઉપયોગ (રસાયણ ટાળવું).', 'जैविक खेती विधि, गोबर खाद और नीम अर्क का उपयोग (रसायन से बचें)।', 'Follow organic cultivation with FYM compost and neem extract (avoid chemicals).'),
    climateWater: t('20°C–38°C સૂકું-ગરમ હવામાન; ખૂબ ઓછું પાણી (વર્ષમાં માત્ર 2–4 પિયત પૂરતા).', '20°C–38°C शुष्क-गर्म मौसम; बहुत कम पानी (साल में केवल 2–4 सिंचाई पर्याप्त)।', '20°C–38°C warm dry climate; very low water (only 2–4 irrigations needed).'),
    fertilizerDose: t('100% જૈવિક: એકર દીઠ 4 ટન વર્મી-કમ્પોસ્ટ અથવા છાણિયું ખાતર + જીવામૃત.', '100% जैविक: प्रति एकड़ 4 टन वर्मी-कम्पोस्ट या गोबर खाद + जीवामृत।', '100% organic: 4 tons vermicompost or FYM + Jeevamrut per acre.'),
    seedRateSpacing: t('બીજ દર: ઇસબગુલ/અશ્વગંધા 4 kg/એકર, એલોવેરા 5,000 પીલા/એકર (60x45 સેમી).', 'बीज दर: इसबगोल/अश्वगंधा 4 kg/एकड़, एलोवेरा 5,000 पौधे/एकड़ (60x45 सेमी)।', 'Seed rate: Isabgol/Ashwagandha 4 kg/acre, Aloe Vera 5,000 suckers/acre (60x45 cm).'),
    cultivationCost: t('₹12,000 – ₹22,000 / એકર (રોપા/બીજ, જૈવિક ખાતર અને લણણી).', '₹12,000 – ₹22,000 / एकड़ (पौधे/बीज, जैविक खाद व कटाई)।', '₹12,000 – ₹22,000 / Acre (planting material, organic manure & harvest).'),
    storageMethod: t('મૂળ કે પાનને છાંયડે સુકવી ભેજરહિત જ્યુટની બોરીમાં રાખો જેથી ઔષધીય ગુણ જળવાઈ રહે.', 'जड़ या पत्तियों को छाया में सुखाकर सूखे जूट के बोरों में रखें ताकि औषधीय गुण बने रहें।', 'Shade-dry roots/leaves and store in dry jute bags to retain active medicinal alkaloids.'),
    govtScheme: t('રાષ્ટ્રીય ઔષધીય વનસ્પતિ બોર્ડ (NMPB) હેઠળ 30–50% વાવેતર સબસિડી.', 'राष्ट्रीय औषधीय पादप बोर्ड (NMPB) के तहत 30–50% खेती सब्सिडी।', 'National Medicinal Plants Board (NMPB) 30–50% cultivation subsidy.')
  },
  other: {
    diseaseImg: '/assets/images/problem-leaf-disease.jpg',
    pestImg: '/assets/images/problem-aphids-pest.jpg',
    weedImg: '/assets/images/problem-weed.jpg',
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
    solution: t('સમયસર કાપણી, પિયત પછી ખાતર અને લીમડાના દ્રાવણનો છંટકાવ.', 'समय पर कटाई, सिंचाई बाद खाद और नीम घोल का छिड़काव।', 'Timely cutting, post-cut irrigation + nitrogen, and neem spray if needed.'),
    climateWater: t('20°C–38°C તાપમાન; દરેક કાપણી પછી હળવું પિયત આપવાથી નવી ફૂટ ઝડપથી આવે છે.', '20°C–38°C तापमान; हर कटाई के बाद हल्की सिंचाई से तेजी से बढ़वार होती है।', '20°C–38°C temp; light irrigation after every cut gives rapid regrowth.'),
    fertilizerDose: t('એકર દીઠ 4 ટન છાણિયું ખાતર + દરેક કાપણી પછી 15–20 kg યુરિયા.', 'प्रति एकड़ 4 टन गोबर खाद + हर कटाई के बाद 15–20 kg यूरिया।', '4 tons FYM at planting + 15–20 kg Urea after each cut per acre.'),
    seedRateSpacing: t('બીજ દર: રજકો/જુવાર 10–15 kg/એકર, નેપિયર 10,000 કટકા/એકર (60x45 સેમી).', 'बीज दर: रिजका/ज्वार 10–15 kg/एकड़, नेपियर 10,000 कलम/एकड़ (60x45 सेमी)।', 'Seed rate: Lucerne/Fodder 10–15 kg/acre, Napier 10,000 root slips/acre (60x45 cm).'),
    cultivationCost: t('₹8,000 – ₹15,000 / એકર (ઓછા ખર્ચે વારંવાર કાપણી).', '₹8,000 – ₹15,000 / एकड़ (कम लागत में बार-बार कटाई)।', '₹8,000 – ₹15,000 / Acre (low cost with multiple harvests).'),
    storageMethod: t('વધારાના લીલા ચારાને સૂકવીને હે (Hay) અથવા સાયલેજ (Silage) બનાવી સંગ્રહ કરો.', 'अतिरिक्त हरे चारे को सुखाकर हे (Hay) या साइलेज (Silage) बनाकर रखें।', 'Convert surplus green fodder into dry hay or airtight silage for lean months.'),
    govtScheme: t('રાષ્ટ્રીય પશુધન મિશન (NLM) હેઠળ ચારા બિયારણ અને ચાફ-કટર સબસિડી.', 'राष्ट्रीय पशुधन मिशन (NLM) के तहत चारा बीज व चारा काटने की मशीन पर सब्सिडी।', 'National Livestock Mission (NLM) fodder seed & chaff-cutter subsidy.')
  }
};

const SEEDS: RawCropSeed[] = [
  { id: 1, key: 'wheat', gu: 'ઘઉં', hi: 'गेहूँ', en: 'Wheat', cat: 'cereal', img: '/assets/images/crop-wheat.jpg', diseaseImg: '/assets/images/problem-wheat-rust.jpg', season: t('રવિ (શિયાળો)', 'रबी (सर्दी)', 'Rabi (Winter)'), time: t('નવેમ્બર (10–25 નવેમ્બર શ્રેષ્ઠ)', 'नवंबर (10–25 नवंबर श्रेष्ठ)', 'November (10–25 Nov ideal)'), days: t('115–125 દિવસ', '115–125 दिन', '115–125 Days'), price: t('₹2,400 – ₹3,100 / ક્વિ.', '₹2,400 – ₹3,100 / क्विं.', '₹2,400 – ₹3,100 / qtl'), yield: t('18–24 ક્વિન્ટલ / એકર', '18–24 क्विंटल / एकड़', '18–24 Quintal / Acre') },
  { id: 2, key: 'paddy', gu: 'ડાંગર', hi: 'धान', en: 'Paddy (Rice)', cat: 'cereal', img: '/assets/images/crop-rice.jpg', diseaseImg: '/assets/images/problem-leaf-disease.jpg', season: t('ખરીફ / ઉનાળુ', 'खरीफ / ग्रीष्म', 'Kharif / Summer'), time: t('જૂન–જુલાઈ (રોપણી)', 'जून–जुलाई (रोपाई)', 'June–July (Transplanting)'), days: t('120–140 દિવસ', '120–140 दिन', '120–140 Days'), price: t('₹2,300 – ₹3,500 / ક્વિ.', '₹2,300 – ₹3,500 / क्विं.', '₹2,300 – ₹3,500 / qtl'), yield: t('22–28 ક્વિન્ટલ / એકર', '22–28 क्विंटल / एकड़', '22–28 Quintal / Acre'), diseases: t('બ્લાસ્ટ (કરમોડી), બેક્ટેરિયલ લીફ બ્લાઇટ અને શીથ બ્લાઇટ', 'ब्लास्ट रोग, जीवाणु झुलसा और शीथ ब्लाइट', 'Rice blast, bacterial leaf blight, and sheath blight') },
  { id: 3, key: 'pearl_millet', gu: 'બાજરી', hi: 'बाजरा', en: 'Pearl Millet (Bajra)', cat: 'cereal', img: '/assets/images/crop-bajra.jpg', season: t('ખરીફ / ઉનાળુ', 'खरीफ / ग्रीष्म', 'Kharif / Summer'), days: t('80–90 દિવસ', '80–90 दिन', '80–90 Days'), price: t('₹2,400 – ₹3,000 / ક્વિ.', '₹2,400 – ₹3,000 / क्विं.', '₹2,400 – ₹3,000 / qtl') },
  { id: 4, key: 'sorghum', gu: 'જુવાર', hi: 'ज्वार', en: 'Sorghum (Jowar)', cat: 'cereal', img: '/assets/images/crop-jowar.jpg', days: t('100–115 દિવસ', '100–115 दिन', '100–115 Days'), price: t('₹2,800 – ₹3,800 / ક્વિ.', '₹2,800 – ₹3,800 / क्विं.', '₹2,800 – ₹3,800 / qtl') },
  { id: 5, key: 'maize', gu: 'મકાઈ', hi: 'मक्का', en: 'Maize (Corn)', cat: 'cereal', img: '/assets/images/crop-maize.jpg', pestImg: '/assets/images/problem-cotton-bollworm.jpg', days: t('95–110 દિવસ', '95–110 दिन', '95–110 Days'), price: t('₹2,100 – ₹2,700 / ક્વિ.', '₹2,100 – ₹2,700 / क्विं.', '₹2,100 – ₹2,700 / qtl') },
  { id: 6, key: 'ragi', gu: 'રાગી', hi: 'रागी', en: 'Finger Millet (Ragi)', cat: 'cereal', img: '/assets/images/crop-ragi.jpg', price: t('₹3,500 – ₹4,500 / ક્વિ.', '₹3,500 – ₹4,500 / क्विं.', '₹3,500 – ₹4,500 / qtl') },
  { id: 7, key: 'barley', gu: 'જવ', hi: 'जौ', en: 'Barley', cat: 'cereal', img: '/assets/images/crop-barley.jpg', season: t('રવિ (શિયાળો)', 'रबी (सर्दी)', 'Rabi (Winter)') },
  { id: 8, key: 'oats', gu: 'ઓટ્સ', hi: 'ओट्स (जई)', en: 'Oats', cat: 'cereal', img: '/assets/images/crop-oats.jpg', season: t('રવિ (શિયાળો)', 'रबी (सर्दी)', 'Rabi (Winter)') },

  { id: 9, key: 'pigeon_pea', gu: 'તુવેર', hi: 'अरहर / तुअर', en: 'Pigeon Pea (Tur)', cat: 'pulse', img: '/assets/images/crop-pigeon-pea.jpg', days: t('150–170 દિવસ', '150–170 दिन', '150–170 Days'), price: t('₹7,500 – ₹10,500 / ક્વિ.', '₹7,500 – ₹10,500 / क्विं.', '₹7,500 – ₹10,500 / qtl') },
  { id: 10, key: 'chickpea', gu: 'ચણા', hi: 'चना', en: 'Chickpea (Chana)', cat: 'pulse', img: '/assets/images/crop-chickpea.jpg', season: t('રવિ', 'रबी', 'Rabi'), days: t('105–115 દિવસ', '105–115 दिन', '105–115 Days'), price: t('₹5,500 – ₹7,000 / ક્વિ.', '₹5,500 – ₹7,000 / क्विं.', '₹5,500 – ₹7,000 / qtl') },
  { id: 11, key: 'green_gram', gu: 'મગ', hi: 'मूँग', en: 'Green Gram (Moong)', cat: 'pulse', img: '/assets/images/crop-green-gram.jpg', days: t('65–75 દિવસ', '65–75 दिन', '65–75 Days'), price: t('₹7,500 – ₹9,200 / ક્વિ.', '₹7,500 – ₹9,200 / क्विं.', '₹7,500 – ₹9,200 / qtl') },
  { id: 12, key: 'black_gram', gu: 'અડદ', hi: 'उड़द', en: 'Black Gram (Urad)', cat: 'pulse', img: '/assets/images/crop-black-gram.jpg', days: t('75–85 દિવસ', '75–85 दिन', '75–85 Days') },
  { id: 13, key: 'moth_bean', gu: 'મઠ', hi: 'मोठ', en: 'Moth Bean', cat: 'pulse', img: '/assets/images/crop-pulses.jpg' },
  { id: 14, key: 'cowpea', gu: 'ચોળી', hi: 'लोबिया / चौला', en: 'Cowpea', cat: 'pulse', img: '/assets/images/crop-cowpea.jpg' },
  { id: 15, key: 'field_bean', gu: 'વાલ', hi: 'वाल / सेम', en: 'Field Bean (Val)', cat: 'pulse', img: '/assets/images/crop-pulses.jpg' },
  { id: 16, key: 'green_pea', gu: 'વટાણા', hi: 'मटर', en: 'Peas', cat: 'pulse', img: '/assets/images/crop-peas.jpg' },
  { id: 17, key: 'lentil', gu: 'મસૂર', hi: 'मसूर', en: 'Lentil (Masoor)', cat: 'pulse', img: '/assets/images/crop-lentil.jpg' },

  { id: 18, key: 'groundnut', gu: 'મગફળી', hi: 'मूँगफली', en: 'Groundnut', cat: 'oilseed', img: '/assets/images/crop-groundnut.jpg', days: t('105–120 દિવસ', '105–120 दिन', '105–120 Days'), price: t('₹5,800 – ₹7,400 / ક્વિ.', '₹5,800 – ₹7,400 / क्विं.', '₹5,800 – ₹7,400 / qtl') },
  { id: 19, key: 'sesame', gu: 'તલ', hi: 'तिल', en: 'Sesame (Til)', cat: 'oilseed', img: '/assets/images/crop-sesame.jpg', days: t('80–95 દિવસ', '80–95 दिन', '80–95 Days'), price: t('₹11,000 – ₹15,500 / ક્વિ.', '₹11,000 – ₹15,500 / क्विं.', '₹11,000 – ₹15,500 / qtl') },
  { id: 20, key: 'castor', gu: 'એરંડા', hi: 'अरंडी', en: 'Castor', cat: 'oilseed', img: '/assets/images/crop-castor.jpg', days: t('160–210 દિવસ', '160–210 दिन', '160–210 Days'), price: t('₹5,800 – ₹6,900 / ક્વિ.', '₹5,800 – ₹6,900 / क्विं.', '₹5,800 – ₹6,900 / qtl') },
  { id: 21, key: 'mustard_raydo', gu: 'રાયડો', hi: 'रायड़ा / सरसों', en: 'Mustard (Raydo)', cat: 'oilseed', img: '/assets/images/crop-mustard.jpg', season: t('રવિ', 'रबी', 'Rabi') },
  { id: 22, key: 'mustard_sarsav', gu: 'સરસવ', hi: 'सरसों', en: 'Yellow Mustard', cat: 'oilseed', img: '/assets/images/crop-mustard.jpg', season: t('રવિ', 'रबी', 'Rabi') },
  { id: 23, key: 'soybean', gu: 'સોયાબીન', hi: 'सोयाबीन', en: 'Soybean', cat: 'oilseed', img: '/assets/images/crop-soybean.jpg' },
  { id: 24, key: 'sunflower', gu: 'સૂર્યમુખી', hi: 'सूरजमुखी', en: 'Sunflower', cat: 'oilseed', img: '/assets/images/crop-sunflower.jpg' },
  { id: 25, key: 'linseed', gu: 'અળસી', hi: 'अलसी', en: 'Linseed (Flax)', cat: 'oilseed', img: '/assets/images/crop-linseed.jpg' },

  { id: 26, key: 'cotton', gu: 'કપાસ', hi: 'कपास', en: 'Cotton', cat: 'cash', img: '/assets/images/crop-cotton.jpg', pestImg: '/assets/images/problem-cotton-bollworm.jpg', days: t('160–180 દિવસ', '160–180 दिन', '160–180 Days'), price: t('₹7,200 – ₹8,400 / ક્વિ.', '₹7,200 – ₹8,400 / क्विं.', '₹7,200 – ₹8,400 / qtl'), pests: t('ગુલાબી ઈયળ (Pink Bollworm), સફેદ માખી, લીલી ઈયળ અને થ્રીપ્સ', 'गुलाबी सुंडी (Pink Bollworm), सफेद मक्खी, हरी इल्ली और थ्रिप्स', 'Pink bollworm, whitefly, Helicoverpa caterpillar, and thrips') },
  { id: 27, key: 'sugarcane', gu: 'શેરડી', hi: 'गन्ना', en: 'Sugarcane', cat: 'cash', img: '/assets/images/crop-sugarcane.jpg', days: t('300–360 દિવસ', '300–360 दिन', '300–360 Days'), price: t('₹320 – ₹380 / ક્વિ. (₹3,200+/ટન)', '₹320 – ₹380 / क्विं. (₹3,200+/टन)', '₹320 – ₹380 / qtl (₹3,200+/ton)') },
  { id: 28, key: 'tobacco', gu: 'તમાકુ', hi: 'तम्बाकू', en: 'Tobacco', cat: 'cash', img: '/assets/images/crop-tobacco.jpg', price: t('₹8,000 – ₹14,000 / ક્વિ.', '₹8,000 – ₹14,000 / क्विं.', '₹8,000 – ₹14,000 / qtl') },
  { id: 29, key: 'cluster_bean_guvar', gu: 'ગુવાર', hi: 'ग्वार', en: 'Guar (Cluster Bean)', cat: 'cash', img: '/assets/images/crop-green-gram.jpg' },

  { id: 30, key: 'potato', gu: 'બટાકા', hi: 'आलू', en: 'Potato', cat: 'vegetable', img: '/assets/images/crop-potato.jpg', diseaseImg: '/assets/images/problem-leaf-disease.jpg', season: t('રવિ (શિયાળો)', 'रबी (सर्दी)', 'Rabi (Winter)'), price: t('₹1,200 – ₹2,400 / ક્વિ.', '₹1,200 – ₹2,400 / क्विं.', '₹1,200 – ₹2,400 / qtl') },
  { id: 31, key: 'tomato', gu: 'ટામેટા', hi: 'टमाटर', en: 'Tomato', cat: 'vegetable', img: '/assets/images/crop-tomato.jpg', pestImg: '/assets/images/problem-fruit-borer.jpg', price: t('₹1,500 – ₹4,000 / ક્વિ.', '₹1,500 – ₹4,000 / क्विं.', '₹1,500 – ₹4,000 / qtl') },
  { id: 32, key: 'onion', gu: 'ડુંગળી', hi: 'प्याज', en: 'Onion', cat: 'vegetable', img: '/assets/images/crop-onion.jpg', pestImg: '/assets/images/problem-aphids-pest.jpg', price: t('₹1,600 – ₹3,500 / ક્વિ.', '₹1,600 – ₹3,500 / क्विं.', '₹1,600 – ₹3,500 / qtl') },
  { id: 33, key: 'garlic', gu: 'લસણ', hi: 'लहसुन', en: 'Garlic', cat: 'vegetable', img: '/assets/images/crop-garlic.jpg', pestImg: '/assets/images/problem-aphids-pest.jpg', price: t('₹7,000 – ₹16,000 / ક્વિ.', '₹7,000 – ₹16,000 / क्विं.', '₹7,000 – ₹16,000 / qtl') },
  { id: 34, key: 'brinjal', gu: 'રીંગણ', hi: 'बैंगन', en: 'Brinjal', cat: 'vegetable', img: '/assets/images/crop-brinjal.jpg', pestImg: '/assets/images/problem-fruit-borer.jpg' },
  { id: 35, key: 'chilli_veg', gu: 'મરચાં', hi: 'हरी मिर्च', en: 'Green Chilli', cat: 'vegetable', img: '/assets/images/crop-chilli.jpg', price: t('₹3,000 – ₹6,500 / ક્વિ.', '₹3,000 – ₹6,500 / क्विं.', '₹3,000 – ₹6,500 / qtl') },
  { id: 36, key: 'okra', gu: 'ભીંડા', hi: 'भिंडी', en: 'Okra (Bhindi)', cat: 'vegetable', img: '/assets/images/crop-okra.jpg' },
  { id: 37, key: 'bottle_gourd', gu: 'દૂધી', hi: 'लौकी', en: 'Bottle Gourd', cat: 'vegetable', img: '/assets/images/crop-bottle-gourd.jpg' },
  { id: 38, key: 'ridge_gourd', gu: 'તુરીયા', hi: 'तोरई', en: 'Ridge Gourd', cat: 'vegetable', img: '/assets/images/crop-ridge-gourd.jpg' },
  { id: 39, key: 'bitter_gourd', gu: 'કારેલા', hi: 'करेला', en: 'Bitter Gourd', cat: 'vegetable', img: '/assets/images/crop-bitter-gourd.jpg' },
  { id: 40, key: 'cucumber', gu: 'કાકડી', hi: 'खीरा / ककड़ी', en: 'Cucumber', cat: 'vegetable', img: '/assets/images/crop-cucumber.jpg' },
  { id: 41, key: 'pumpkin', gu: 'કોળું', hi: 'कद्दू', en: 'Pumpkin', cat: 'vegetable', img: '/assets/images/crop-pumpkin.jpg' },
  { id: 42, key: 'sponge_gourd', gu: 'ગલકા', hi: 'गिलकी / नेनुआ', en: 'Sponge Gourd', cat: 'vegetable', img: '/assets/images/crop-ridge-gourd.jpg' },
  { id: 43, key: 'guar_veg', gu: 'ગવાર', hi: 'ग्वार फली', en: 'Guar Beans (Veg)', cat: 'vegetable', img: '/assets/images/crop-cowpea.jpg' },
  { id: 44, key: 'carrot', gu: 'ગાજર', hi: 'गाजर', en: 'Carrot', cat: 'vegetable', img: '/assets/images/crop-carrot.jpg' },
  { id: 45, key: 'radish', gu: 'મૂળા', hi: 'मूली', en: 'Radish', cat: 'vegetable', img: '/assets/images/crop-radish.jpg' },
  { id: 46, key: 'beetroot', gu: 'બીટ', hi: 'चुकंदर', en: 'Beetroot', cat: 'vegetable', img: '/assets/images/crop-beetroot.jpg' },
  { id: 47, key: 'cabbage', gu: 'કોબીજ', hi: 'पत्ता गोभी', en: 'Cabbage', cat: 'vegetable', img: '/assets/images/crop-cabbage.jpg' },
  { id: 48, key: 'cauliflower', gu: 'ફૂલકોબી', hi: 'फूलगोभी', en: 'Cauliflower', cat: 'vegetable', img: '/assets/images/crop-cauliflower.jpg' },
  { id: 49, key: 'spinach', gu: 'પાલક', hi: 'पालक', en: 'Spinach (Palak)', cat: 'vegetable', img: '/assets/images/crop-spinach.jpg' },
  { id: 50, key: 'fenugreek_veg', gu: 'મેથી', hi: 'मेथी भाजी', en: 'Fenugreek Greens', cat: 'vegetable', img: '/assets/images/crop-fenugreek.jpg' },
  { id: 51, key: 'coriander_veg', gu: 'ધાણા', hi: 'हरा धनिया', en: 'Coriander Greens', cat: 'vegetable', img: '/assets/images/crop-coriander.jpg' },
  { id: 52, key: 'drumstick', gu: 'સરગવો', hi: 'सहजन', en: 'Drumstick (Moringa)', cat: 'vegetable', img: '/assets/images/crop-drumstick.jpg' },
  { id: 53, key: 'sweet_potato', gu: 'શક્કરિયા', hi: 'शकरकंद', en: 'Sweet Potato', cat: 'vegetable', img: '/assets/images/crop-sweet-potato.jpg' },
  { id: 54, key: 'purple_yam', gu: 'રતાળુ', hi: 'रतालू', en: 'Purple Yam (Ratalu)', cat: 'vegetable', img: '/assets/images/crop-sweet-potato.jpg' },

  { id: 55, key: 'mango', gu: 'કેરી', hi: 'आम', en: 'Mango', cat: 'fruit', img: '/assets/images/crop-mango.jpg', price: t('₹4,500 – ₹12,000 / ક્વિ.', '₹4,500 – ₹12,000 / क्विं.', '₹4,500 – ₹12,000 / qtl') },
  { id: 56, key: 'banana', gu: 'કેળા', hi: 'केला', en: 'Banana', cat: 'fruit', img: '/assets/images/crop-banana.jpg', price: t('₹1,200 – ₹2,400 / ક્વિ.', '₹1,200 – ₹2,400 / क्विं.', '₹1,200 – ₹2,400 / qtl') },
  { id: 57, key: 'pomegranate', gu: 'દાડમ', hi: 'अनार', en: 'Pomegranate', cat: 'fruit', img: '/assets/images/crop-pomegranate.jpg', price: t('₹6,000 – ₹14,000 / ક્વિ.', '₹6,000 – ₹14,000 / क्विं.', '₹6,000 – ₹14,000 / qtl') },
  { id: 58, key: 'sapota', gu: 'ચીકુ', hi: 'चीकू', en: 'Sapota (Chikoo)', cat: 'fruit', img: '/assets/images/crop-sapota.jpg' },
  { id: 59, key: 'guava', gu: 'જામફળ', hi: 'अमरूद', en: 'Guava', cat: 'fruit', img: '/assets/images/crop-guava.jpg' },
  { id: 60, key: 'papaya', gu: 'પપૈયું', hi: 'पपीता', en: 'Papaya', cat: 'fruit', img: '/assets/images/crop-papaya.jpg' },
  { id: 61, key: 'lemon', gu: 'લીંબુ', hi: 'नींबू', en: 'Lemon (Kagzi)', cat: 'fruit', img: '/assets/images/crop-lemon.jpg' },
  { id: 62, key: 'mosambi', gu: 'મોસંબી', hi: 'मौसंबी', en: 'Sweet Lime (Mosambi)', cat: 'fruit', img: '/assets/images/crop-orange.jpg' },
  { id: 63, key: 'orange', gu: 'નારંગી', hi: 'संतरा', en: 'Orange', cat: 'fruit', img: '/assets/images/crop-orange.jpg' },
  { id: 64, key: 'grapes', gu: 'દ્રાક્ષ', hi: 'अंगूर', en: 'Grapes', cat: 'fruit', img: '/assets/images/crop-grapes.jpg' },
  { id: 65, key: 'watermelon', gu: 'તરબૂચ', hi: 'तरबूज', en: 'Watermelon', cat: 'fruit', img: '/assets/images/crop-watermelon.jpg', season: t('ઉનાળુ', 'ग्रीष्म', 'Summer'), days: t('75–85 દિવસ', '75–85 दिन', '75–85 Days') },
  { id: 66, key: 'muskmelon', gu: 'ટેટી', hi: 'खरबूजा', en: 'Muskmelon', cat: 'fruit', img: '/assets/images/crop-muskmelon.jpg', season: t('ઉનાળુ', 'ग्रीष्म', 'Summer'), days: t('75–85 દિવસ', '75–85 दिन', '75–85 Days') },
  { id: 67, key: 'custard_apple', gu: 'સીતાફળ', hi: 'सीताफल', en: 'Custard Apple', cat: 'fruit', img: '/assets/images/crop-custard-apple.jpg' },
  { id: 68, key: 'jamun', gu: 'જાંબુ', hi: 'जामुन', en: 'Jamun', cat: 'fruit', img: '/assets/images/crop-jamun.jpg' },
  { id: 69, key: 'coconut', gu: 'નાળિયેર', hi: 'नारियल', en: 'Coconut', cat: 'fruit', img: '/assets/images/crop-coconut.jpg' },
  { id: 70, key: 'ber', gu: 'બોર', hi: 'बेर', en: 'Ber (Indian Jujube)', cat: 'fruit', img: '/assets/images/crop-ber.jpg' },
  { id: 71, key: 'fig', gu: 'અંજીર', hi: 'अंजीर', en: 'Fig (Anjeer)', cat: 'fruit', img: '/assets/images/crop-fig.jpg' },
  { id: 72, key: 'starfruit', gu: 'કમરખ', hi: 'कमरख', en: 'Star Fruit (Kamrakh)', cat: 'fruit', img: '/assets/images/crop-guava.jpg' },
  { id: 73, key: 'jackfruit', gu: 'ફણસ', hi: 'कटहल', en: 'Jackfruit', cat: 'fruit', img: '/assets/images/crop-jackfruit.jpg' },

  { id: 74, key: 'cumin', gu: 'જીરું', hi: 'जीरा', en: 'Cumin (Jeera)', cat: 'spice', img: '/assets/images/crop-cumin.jpg', season: t('રવિ (શિયાળો)', 'रबी (सर्दी)', 'Rabi (Winter)'), price: t('₹22,000 – ₹32,000 / ક્વિ.', '₹22,000 – ₹32,000 / क्विं.', '₹22,000 – ₹32,000 / qtl') },
  { id: 75, key: 'fennel', gu: 'વરિયાળી', hi: 'सौंफ', en: 'Fennel (Variyali)', cat: 'spice', img: '/assets/images/crop-fennel.jpg', price: t('₹9,000 – ₹16,000 / ક્વિ.', '₹9,000 – ₹16,000 / क्विं.', '₹9,000 – ₹16,000 / qtl') },
  { id: 76, key: 'coriander_seed', gu: 'ધાણા (મસાલા)', hi: 'सूखा धनिया', en: 'Coriander Seed', cat: 'spice', img: '/assets/images/crop-coriander.jpg' },
  { id: 77, key: 'fenugreek_seed', gu: 'મેથી (મસાલા)', hi: 'मेथी दाना', en: 'Fenugreek Seed', cat: 'spice', img: '/assets/images/crop-fenugreek.jpg' },
  { id: 78, key: 'turmeric', gu: 'હળદર', hi: 'हल्दी', en: 'Turmeric', cat: 'spice', img: '/assets/images/crop-turmeric.jpg' },
  { id: 79, key: 'ginger', gu: 'આદુ', hi: 'अदरक', en: 'Ginger', cat: 'spice', img: '/assets/images/crop-ginger.jpg' },
  { id: 80, key: 'carom_ajwain', gu: 'અજમો', hi: 'अजवाइन', en: 'Carom Seeds (Ajwain)', cat: 'spice', img: '/assets/images/crop-fennel.jpg' },
  { id: 81, key: 'dill_suva', gu: 'સુવા', hi: 'सोया (सुवा)', en: 'Dill Seeds (Suva)', cat: 'spice', img: '/assets/images/crop-fennel.jpg' },
  { id: 82, key: 'red_chilli_spice', gu: 'મરચું', hi: 'लाल मिर्च', en: 'Red Chilli (Dry)', cat: 'spice', img: '/assets/images/crop-chilli.jpg' },
  { id: 83, key: 'black_mustard_rai', gu: 'રાઈ', hi: 'राई', en: 'Black Mustard (Rai)', cat: 'spice', img: '/assets/images/crop-mustard.jpg' },

  { id: 84, key: 'aloe_vera', gu: 'એલોવેરા', hi: 'एलोवेरा', en: 'Aloe Vera', cat: 'medicinal', img: '/assets/images/crop-aloe-vera.jpg' },
  { id: 85, key: 'ashwagandha', gu: 'અશ્વગંધા', hi: 'अश्वगंधा', en: 'Ashwagandha', cat: 'medicinal', img: '/assets/images/crop-ashwagandha.jpg' },
  { id: 86, key: 'isabgol', gu: 'ઇસબગુલ', hi: 'इसबगोल', en: 'Isabgol (Psyllium)', cat: 'medicinal', img: '/assets/images/crop-isabgol.jpg', season: t('રવિ', 'रबी', 'Rabi'), price: t('₹12,000 – ₹17,000 / ક્વિ.', '₹12,000 – ₹17,000 / क्विं.', '₹12,000 – ₹17,000 / qtl') },
  { id: 87, key: 'tulsi', gu: 'તુલસી', hi: 'तुलसी', en: 'Holy Basil (Tulsi)', cat: 'medicinal', img: '/assets/images/crop-tulsi.jpg' },
  { id: 88, key: 'shatavari', gu: 'શતાવરી', hi: 'शतावरी', en: 'Shatavari', cat: 'medicinal', img: '/assets/images/crop-ashwagandha.jpg' },
  { id: 89, key: 'safed_musli', gu: 'સફેદ મુસળી', hi: 'सफेद मूसली', en: 'Safed Musli', cat: 'medicinal', img: '/assets/images/crop-medicinal.jpg' },
  { id: 90, key: 'neem', gu: 'લીમડો', hi: 'नीम', en: 'Neem', cat: 'medicinal', img: '/assets/images/crop-neem.jpg' },

  { id: 91, key: 'bamboo', gu: 'વાંસ', hi: 'बाँस', en: 'Bamboo', cat: 'other', img: '/assets/images/crop-bamboo.jpg' },
  { id: 92, key: 'fodder_general', gu: 'ઘાસચારો', hi: 'हरा चारा', en: 'Green Fodder', cat: 'other', img: '/assets/images/crop-maize.jpg' },
  { id: 93, key: 'lucerne', gu: 'લ્યુસર્ન (રજકો)', hi: 'रिजका (ल्यूसर्न)', en: 'Lucerne (Rajko)', cat: 'other', img: '/assets/images/crop-fenugreek.jpg' },
  { id: 94, key: 'fodder_jowar', gu: 'જુવારનો ચારો', hi: 'चरी ज्वार', en: 'Fodder Sorghum', cat: 'other', img: '/assets/images/crop-jowar.jpg' },
  { id: 95, key: 'fodder_maize', gu: 'મકાઈનો ચારો', hi: 'मक्का चारा', en: 'Fodder Maize', cat: 'other', img: '/assets/images/crop-maize.jpg' },
  { id: 96, key: 'napier_grass', gu: 'નેપિયર ઘાસ', hi: 'नेपियर घास', en: 'Napier Grass', cat: 'other', img: '/assets/images/crop-sugarcane.jpg' },
  { id: 97, key: 'subabul', gu: 'સુબબૂલ', hi: 'सुबबूल', en: 'Subabul', cat: 'other', img: '/assets/images/crop-castor.jpg' },
  { id: 98, key: 'dhaincha', gu: 'ધૈંચા', hi: 'ढैंचा', en: 'Dhaincha (Green Manure)', cat: 'other', img: '/assets/images/crop-green-gram.jpg' },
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
    diseaseImage: s.diseaseImg ?? d.diseaseImg,
    pestImage: s.pestImg ?? d.pestImg,
    weedImage: d.weedImg,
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
    diseases: s.diseases ?? d.diseases,
    pestsEyalKitanu: s.pests ?? d.pests,
    solution: d.solution,
    climateWater: d.climateWater,
    fertilizerDose: s.fertilizer ?? d.fertilizerDose,
    seedRateSpacing: s.seedRate ?? d.seedRateSpacing,
    cultivationCost: s.cost ?? d.cultivationCost,
    storageMethod: d.storageMethod,
    govtScheme: d.govtScheme
  };
});
