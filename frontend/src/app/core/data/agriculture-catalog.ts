import type { LanguageCode } from '../i18n/language.service';

export type LocalizedText = Record<LanguageCode, string>;

export interface CropGuideItem {
  id: string;
  image: string;
  marketQuery: string;
  defaultCycleDays: number;
  name: LocalizedText;
  overview: LocalizedText;
  suitableSoil: LocalizedText;
  sowingSeason: LocalizedText;
  seedGuidance: LocalizedText;
  fertilizerSchedule: LocalizedText;
  npkAndMicronutrients: LocalizedText;
  waterRequirement: LocalizedText;
  growthStages: LocalizedText;
  pestPrevention: LocalizedText;
  safetyPrecautions: LocalizedText;
  waitingPeriod: LocalizedText;
  harvestGuidance: LocalizedText;
}

export interface GovtSchemeItem {
  id: string;
  name: LocalizedText;
  benefits: LocalizedText;
  eligibility: LocalizedText;
  documents: LocalizedText;
  process: LocalizedText;
  officialUrl: string;
  officialLabel: string;
  updatedDate: string;
}

export interface SupportFaqItem {
  question: LocalizedText;
  answer: LocalizedText;
}

export const CROP_GUIDES: CropGuideItem[] = [
  {
    id: 'cotton',
    image: '/assets/images/crop-cotton.jpg',
    marketQuery: 'Cotton',
    defaultCycleDays: 150,
    name: { gu: 'કપાસ', hi: 'कपास', en: 'Cotton' },
    overview: {
      gu: 'કપાસ ગુજરાતનો મુખ્ય રોકડિયો પાક છે. યોગ્ય જાત અને સમયસર નીંદામણથી સારી ઉપજ મળે છે.',
      hi: 'कपास प्रमुख नकदी फसल है। सही किस्म और समय पर निराई से अच्छी उपज मिलती है।',
      en: 'Cotton is a major cash crop. Timely weeding and balanced nutrition improve boll yield.'
    },
    suitableSoil: {
      gu: 'સારી નિતારવાળી કાળી અને મધ્યમ કાળી જમીન (pH 6.5 થી 8.0).',
      hi: 'अच्छे जल निकास वाली काली और मध्यम काली मिट्टी (pH 6.5 से 8.0)।',
      en: 'Well-drained deep to medium black cotton soil (pH 6.5–8.0).'
    },
    sowingSeason: {
      gu: 'ચોમાસાની શરૂઆતમાં (જૂન – જુલાઈ). પિયત વિસ્તારમાં મે અંતમાં વાવણી થાય છે.',
      hi: 'मानसून की शुरुआत में (जून – जुलाई)। सिंचित क्षेत्र में मई अंत में बुवाई होती है।',
      en: 'Onset of monsoon (June–July); late May where pre-monsoon irrigation is available.'
    },
    seedGuidance: {
      gu: 'પ્રમાણિત બીટી (Bt) અથવા વિસ્તાર મુજબ ભલામણ કરેલ જાતના બીજ વાપરો; બીજ માવજત કરીને વાવવું.',
      hi: 'प्रमाणित और क्षेत्र-अनुशंसित किस्म के बीज चुनें; बुवाई से पहले बीज उपचार करें।',
      en: 'Use certified region-recommended varieties and treat seeds before sowing.'
    },
    fertilizerSchedule: {
      gu: 'માટી પરીક્ષણ મુજબ પાયામાં ફોસ્ફરસ-પોટાશ અને નાઇટ્રોજન 2 થી 3 હપ્તામાં (વાવણી, 30 અને 60 દિવસે) આપો.',
      hi: 'मिट्टी जाँच के अनुसार आधार में फॉस्फोरस-पोटाश और नाइट्रोजन 2–3 किस्तों में दें।',
      en: 'Apply phosphorus and potash as basal dose per soil test, and split nitrogen across 2–3 stages.'
    },
    npkAndMicronutrients: {
      gu: 'NPK સંતુલન સાથે ફૂલ-જીંડવા અવસ્થામાં જરૂર મુજબ ઝિંક અને મેગ્નેશિયમ માટે કૃષિ અધિકારીની સલાહ લો.',
      hi: 'NPK संतुलन के साथ फूल-टिंडे अवस्था में आवश्यकता अनुसार ज़िंक और मैग्नीशियम की जाँच करें।',
      en: 'Maintain balanced NPK; check zinc and magnesium needs with soil test reports during boll formation.'
    },
    waterRequirement: {
      gu: 'ફૂલ આવવા અને જીંડવા ભરાવાની અવસ્થાએ ભેજ જાળવો; ખેતરમાં પાણી ભરાઈ ન રહેવા દો.',
      hi: 'फूल आने और टिंडे बनते समय नमी बनाए रखें; जलभराव न होने दें।',
      en: 'Maintain soil moisture at flowering and boll filling; avoid waterlogging.'
    },
    growthStages: {
      gu: 'અંકુરણ (1–15 દિવસ) → ડાળી વૃદ્ધિ (16–55) → ફૂલ-ડોડવા (56–105) → જીંડવા ફૂટવા અને વીણી (106–150).',
      hi: 'अंकुरण (1–15 दिन) → बढ़वार (16–55) → फूल-टिंडे (56–105) → कटाई/चुनाई (106–150)।',
      en: 'Emergence (1–15d) → Vegetative (16–55d) → Flowering & Bolls (56–105d) → Picking (106–150d).'
    },
    pestPrevention: {
      gu: 'ગુલાબી ઇયળ અને સફેદ માખી માટે ફેરોમોન ટ્રેપ અને પીળા ચીકણા પટ્ટા લગાવો.',
      hi: 'गुलाबी सुंडी और सफ़ेद मक्खी के लिए फेरोमोन ट्रैप और पीले चिपचिपे कार्ड लगाएँ।',
      en: 'Use pheromone traps and yellow sticky traps for pink bollworm and whitefly monitoring.'
    },
    safetyPrecautions: {
      gu: 'છંટકાવ વખતે મોજા, માસ્ક પહેરો, પવનની દિશામાં ન છાંટો અને માત્ર ભલામણ કરેલ લેબલ મુજબ જ વાપરો.',
      hi: 'छिड़काव के समय दस्ताने व मास्क पहनें, तेज़ हवा में छिड़काव न करें और उत्पाद लेबल का पालन करें।',
      en: 'Wear protective gear, avoid spraying in high winds or rain, and strictly follow product label instructions.'
    },
    waitingPeriod: {
      gu: 'દવાના છંટકાવ પછી લેબલ પર લખેલા સલામત દિવસો (7–14 દિવસ) સુધી વીણી કરવી નહીં.',
      hi: 'दवा छिड़काव के बाद लेबल पर लिखे सुरक्षित दिनों (7–14 दिन) तक चुनाई न करें।',
      en: 'Observe the product label pre-harvest interval (typically 7–14 days) before picking.'
    },
    harvestGuidance: {
      gu: 'જીંડવા પૂરેપૂરા ખૂલી જાય પછી સૂકા અને સ્વચ્છ હવામાનમાં અલગ-અલગ વીણી કરો.',
      hi: 'टिंडे पूरी तरह खिलने के बाद सूखे मौसम में साफ़ चुनाई करें।',
      en: 'Pick clean, dry open bolls in clear weather and store away from moisture.'
    }
  },
  {
    id: 'groundnut',
    image: '/assets/images/crop-groundnut.jpg',
    marketQuery: 'Groundnut',
    defaultCycleDays: 110,
    name: { gu: 'મગફળી', hi: 'मूँगफली', en: 'Groundnut' },
    overview: {
      gu: 'મગફળી ગુજરાતનો મુખ્ય તેલીબિયાં પાક છે જે સૌરાષ્ટ્ર અને ઉત્તર ગુજરાતમાં મોટા પાયે થાય છે.',
      hi: 'मूँगफली प्रमुख तिलहन फसल है जो हल्की और दोमट मिट्टी में अच्छी होती है।',
      en: 'Groundnut is a major oilseed crop thriving in well-drained sandy loam soils.'
    },
    suitableSoil: {
      gu: 'સારી નિતારવાળી રેતાળ-ગોરાડુ અને મધ્યમ કાળી જમીન (કેલ્શિયમ યુક્ત).',
      hi: 'हल्की दोमट और अच्छे जल निकास वाली रेतीली दोमट मिट्टी।',
      en: 'Loose, well-drained sandy loam to medium loam soils rich in calcium.'
    },
    sowingSeason: {
      gu: 'ખરીફ (જૂન – જુલાઈ) અને ઉનાળુ (જાન્યુઆરી – ફેબ્રુઆરી).',
      hi: 'खरीफ़ (जून – जुलाई) और ग्रीष्मकालीन (जनवरी – फ़रवरी)।',
      en: 'Kharif (June–July) and Summer (January–February).'
    },
    seedGuidance: {
      gu: 'પુખ્ત અને રોગમુક્ત સીંગના દાણા વાવતા પહેલાં રાઇઝોબિયમ અને ફૂગનાશક માવજત આપો.',
      hi: 'स्वस्थ दाने चुनें और बुवाई से पहले राइज़ोबियम व बीज उपचार करें।',
      en: 'Select plump, disease-free kernels and treat with Rhizobium and recommended seed protectant.'
    },
    fertilizerSchedule: {
      gu: 'માટી પરીક્ષણ મુજબ વાવણી સમયે ખાતર અને ફૂલ-સૂયા ઉતરતી વખતે જિપ્સમની જરૂરિયાત તપાસો.',
      hi: 'बुवाई पर आधार खाद और सूइयाँ बनते समय मिट्टी जाँच अनुसार जिप्सम पर सलाह लें।',
      en: 'Apply basal NPK as per soil test and check gypsum need during pegging for pod filling.'
    },
    npkAndMicronutrients: {
      gu: 'નાઇટ્રોજન ઓછો પરંતુ ફોસ્ફરસ, સલ્ફર અને કેલ્શિયમ સીંગના ભરાવ માટે અત્યંત ઉપયોગી છે.',
      hi: 'तिलहन होने से फॉस्फोरस, सल्फ़र और कैल्शियम फली भरने में सहायक होते हैं।',
      en: 'Phosphorus, sulfur, and calcium play a key role in healthy pod development.'
    },
    waterRequirement: {
      gu: 'સૂયા જમીનમાં ઉતરતી વખતે (35–55 દિવસ) અને સીંગ ભરાતી વખતે નિયમિત હળવું પિયત આપો.',
      hi: 'सूइयाँ बनते समय (35–55 दिन) और फली भरते समय नियमित हल्की सिंचाई करें।',
      en: 'Critical watering stages are pegging (35–55 days) and pod filling.'
    },
    growthStages: {
      gu: 'અંકુરણ (1–12) → વૃદ્ધિ (13–32) → ફૂલ અને સૂયા (33–60) → સીંગ વિકાસ (61–95) → લણણી (96–110).',
      hi: 'अंकुरण (1–12) → बढ़वार (13–32) → फूल-सूइयाँ (33–60) → फली विकास (61–95) → खुदाई (96–110)।',
      en: 'Emergence (1–12d) → Leafy (13–32d) → Flowering/Pegging (33–60d) → Pods (61–95d) → Harvest (96–110d).'
    },
    pestPrevention: {
      gu: 'ટીક્કા રોગ (પાનના ટપકા) અને મુંડા માટે પાક ફેરબદલી અને નીંદામણ નિયંત્રણ રાખો.',
      hi: 'टिक्का रोग और सफ़ेद लट से बचाव के लिए फसल चक्र और साफ़ खेत रखें।',
      en: 'Practice crop rotation and timely weeding to reduce tikka leaf spot and white grub risk.'
    },
    safetyPrecautions: {
      gu: 'દવાના છંટકાવ સમયે પૂરતું રક્ષણ રાખો અને ભલામણ વગર મિશ્રણ ન કરો.',
      hi: 'दवा छिड़काव में सुरक्षा रखें और बिना सलाह दो रसायन न मिलाएँ।',
      en: 'Never mix unverified chemicals; use protective equipment while spraying.'
    },
    waitingPeriod: {
      gu: 'લણણી પહેલાં 10–15 દિવસ પહેલાં પિયત બંધ કરો અને છંટકાવનો સલામત સમય પાળો.',
      hi: 'खुदाई से 10–15 दिन पहले सिंचाई रोकें और दवा का सुरक्षित अंतराल मानें।',
      en: 'Stop irrigation 10–15 days prior to lifting and follow label waiting periods.'
    },
    harvestGuidance: {
      gu: '80% સીંગના અંદરના ભાગમાં કાળા-ભૂરા ડાઘ દેખાય ત્યારે ઉપાડીને તડકામાં સૂકવો.',
      hi: '80% फलियों के अंदर भूरे निशान दिखने पर उखाड़कर अच्छी तरह सुखाएँ।',
      en: 'Harvest when ~80% of pods show dark inner shell markings; sun-dry thoroughly before storage.'
    }
  },
  {
    id: 'wheat',
    image: '/assets/images/crop-wheat.jpg',
    marketQuery: 'Wheat',
    defaultCycleDays: 120,
    name: { gu: 'ઘઉં', hi: 'गेहूँ', en: 'Wheat' },
    overview: {
      gu: 'ઘઉં રવિ ઋતુનો મુખ્ય અનાજ પાક છે જે ઠંડા વાતાવરણમાં ઉત્તમ ઉત્પાદન આપે છે.',
      hi: 'गेहूँ रबी मौसम की मुख्य अनाज फसल है जो ठंडे मौसम में अच्छा उत्पादन देती है।',
      en: 'Wheat is a primary Rabi cereal crop performing best in cool winters.'
    },
    suitableSoil: {
      gu: 'મધ્યમ કાળી અને ગોરાડુ ફળદ્રુપ જમીન, સારા નિતાર સાથે.',
      hi: 'दोमट और अच्छी जल निकासी वाली उपजाऊ मिट्टी।',
      en: 'Fertile clay loam to medium black soil with good drainage.'
    },
    sowingSeason: {
      gu: 'નવેમ્બરનો પ્રથમથી ત્રીજો અઠવાડિયું (સમયસર વાવણી માટે શ્રેષ્ઠ).',
      hi: 'नवंबर का पहला से तीसरा सप्ताह (समय पर बुवाई के लिए श्रेष्ठ)।',
      en: 'First to third week of November for optimal winter tillering.'
    },
    seedGuidance: {
      gu: 'લોકવન, GW-496 કે વિસ્તાર મુજબ ગેરુ પ્રતિરોધક પ્રમાણિત જાત પસંદ કરો.',
      hi: 'क्षेत्र के अनुसार रतुआ-रोधी प्रमाणित किस्म के बीज चुनें।',
      en: 'Choose certified rust-resistant varieties recommended for your region.'
    },
    fertilizerSchedule: {
      gu: 'પાયામાં ફોસ્ફરસ-પોટાશ અને નાઇટ્રોજન વાવણી તથા પ્રથમ પિયત (CRI અવસ્થા) પછી વહેંચીને આપો.',
      hi: 'आधार में फॉस्फोरस-पोटाश और नाइट्रोजन पहली व दूसरी सिंचाई पर बाँटकर दें।',
      en: 'Split nitrogen between sowing and crown-root initiation irrigation per soil test.'
    },
    npkAndMicronutrients: {
      gu: 'માટીમાં ઝિંક કે આયર્નની ઉણપ હોય તો પાન પીળા પડતા અટકાવવા કૃષિ સલાહ મુજબ પૂર્તિ કરો.',
      hi: 'मिट्टी में ज़िंक या लोहे की कमी होने पर कृषि सलाह अनुसार सूक्ष्म पोषक दें।',
      en: 'Address zinc or iron deficiency based on soil test guidance if yellowing occurs.'
    },
    waterRequirement: {
      gu: 'વાવણી પછી 20–21 દિવસે (તાજ મૂળ અવસ્થા), કંટી નીકળતી વખતે અને દાણા ભરાતી વખતે પિયત ખાસ જરૂરી છે.',
      hi: 'बुवाई के 20–21 दिन बाद (ताज जड़ अवस्था), बाली निकलते और दाने भरते समय सिंचाई ज़रूरी है।',
      en: 'Crucial irrigations: Crown root stage (20–21 days), flowering, and milk/dough grain stages.'
    },
    growthStages: {
      gu: 'અંકુરણ (1–15) → ફૂટ (16–45) → કંટી નીકળવી (46–80) → દાણા ભરાવા (81–105) → પાકવું (106–120).',
      hi: 'अंकुरण (1–15) → कल्ले (16–45) → बालियाँ (46–80) → दाना भराव (81–105) → कटाई (106–120)।',
      en: 'Emergence (1–15d) → Tillering (16–45d) → Heading (46–80d) → Grain fill (81–105d) → Harvest (106–120d).'
    },
    pestPrevention: {
      gu: 'ગેરુ અને મોલોમશી પર નિયમિત નજર રાખો; સંતુલિત નાઇટ્રોજનથી રોગ ઓછો થાય છે.',
      hi: 'रतुआ और माहू की निगरानी करें; संतुलित नाइट्रोजन से रोग कम लगते हैं।',
      en: 'Monitor for rust pustules and aphids; avoid excessive nitrogen.'
    },
    safetyPrecautions: {
      gu: 'નીંદામણનાશક કે ફૂગનાશક વાપરતા પહેલાં યોગ્ય નોઝલ અને સલામતી સાધનો વાપરો.',
      hi: 'खरपतवारनाशी या फफूँदनाशी के समय सही नोज़ल और सुरक्षा उपकरण उपयोग करें।',
      en: 'Use flat-fan nozzles for weedicides and follow label safety guidance.'
    },
    waitingPeriod: {
      gu: 'લણણી પહેલાં 15 દિવસ પિયત બંધ કરો અને દાણામાં ભેજ 12% થી ઓછો રહે ત્યારે કાપો.',
      hi: 'कटाई से 15 दिन पहले सिंचाई बंद करें और दाने सूखने पर कटाई करें।',
      en: 'Stop watering 15 days before harvest; harvest when grain moisture drops safely.'
    },
    harvestGuidance: {
      gu: 'દાણા કઠણ અને ડૂંડા સોનેરી થાય ત્યારે કાપણી કરી ભેજમુક્ત સંગ્રહ કરો.',
      hi: 'बालियाँ सुनहरी और दाने सख्त होने पर कटाई कर सूखे स्थान पर रखें।',
      en: 'Harvest when ears turn golden and grains harden; store in dry ventilated bins.'
    }
  },
  {
    id: 'rice',
    image: '/assets/images/crop-rice.jpg',
    marketQuery: 'Paddy(Dhan)(Common)',
    defaultCycleDays: 120,
    name: { gu: 'ડાંગર (ચોખા)', hi: 'धान (चावल)', en: 'Rice (Paddy)' },
    overview: {
      gu: 'ડાંગર ખરીફ ઋતુનો મુખ્ય અનાજ પાક છે જે વધુ ભેજવાળી જમીનમાં સારો થાય છે.',
      hi: 'धान खरीफ़ मौसम की मुख्य फसल है जो नमी वाली चिकनी मिट्टी में अच्छी होती है।',
      en: 'Rice is a key Kharif staple suited to moisture-retentive clay loam fields.'
    },
    suitableSoil: {
      gu: 'પાણી પકડી રાખે તેવી કાળી, ચીકણી અને ગોરાડુ જમીન.',
      hi: 'जल धारण क्षमता वाली चिकनी दोमट और काली मिट्टी।',
      en: 'Clay to clay-loam soils capable of holding standing water.'
    },
    sowingSeason: {
      gu: 'ધરુવાડિયું જૂનમાં તૈયાર કરી જુલાઈમાં રોપણી કરવામાં આવે છે.',
      hi: 'नर्सरी जून में तैयार कर जुलाई में रोपाई की जाती है।',
      en: 'Nursery in June followed by transplanting in July.'
    },
    seedGuidance: {
      gu: 'ગુજરાત-17, ગુર્જરી કે સ્થાનિક સુધારેલી જાતોનું મીઠાના પાણીથી બીજ પસંદગી કરી વાવો.',
      hi: 'सुधारित रोग-रोधी किस्में चुनें और नमक घोल से स्वस्थ बीज अलग करें।',
      en: 'Use certified disease-tolerant varieties and select heavy seeds before nursery sowing.'
    },
    fertilizerSchedule: {
      gu: 'રોપણી સમયે પાયાનું ખાતર અને ફૂટ તથા કંટી બનતી વખતે નાઇટ્રોજન હપ્તામાં આપો.',
      hi: 'रोपाई पर आधार खाद तथा कल्ले और बाली बनते समय नाइट्रोजन की किस्तें दें।',
      en: 'Apply basal P & K at transplanting and split N at tillering and panicle initiation.'
    },
    npkAndMicronutrients: {
      gu: 'ખૈરા રોગ અટકાવવા માટી પરીક્ષણ મુજબ ઝિંક સલ્ફેટની જરૂરિયાત તપાસો.',
      hi: 'खैरा रोग से बचाव के लिए मिट्टी जाँच अनुसार ज़िंक की जाँच करें।',
      en: 'Monitor zinc status to prevent Khaira leaf bronzing.'
    },
    waterRequirement: {
      gu: 'રોપણીથી ફૂલ અવસ્થા સુધી 2–5 સે.મી. છીછરું પાણી જાળવી રાખો, કાપણી પહેલાં પાણી કાઢો.',
      hi: 'रोपाई से फूल अवस्था तक 2–5 सेमी पानी बनाए रखें; कटाई से पहले खेत सुखाएँ।',
      en: 'Maintain shallow 2–5 cm water during vegetative/flowering; drain 10–15 days before harvest.'
    },
    growthStages: {
      gu: 'ધરુ (1–25) → રોપણી અને ફૂટ (26–60) → કંટી નીકળવી (61–90) → દાણા પાકવા (91–120).',
      hi: 'नर्सरी (1–25) → रोपाई-कल्ले (26–60) → बाली (61–90) → कटाई (91–120)।',
      en: 'Nursery (1–25d) → Tillering (26–60d) → Panicle/Flowering (61–90d) → Maturity (91–120d).'
    },
    pestPrevention: {
      gu: 'પાન વાળનાર ઇયળ, મચ્છી અને કરમોડી માટે ખેતરની પાળીઓ સાફ રાખો.',
      hi: 'पत्ती लपेटक, फुदका और झुलसा से बचाव के लिए मेड़ साफ़ रखें।',
      en: 'Keep bunds weed-free and monitor for leaf folder, stem borer, and BPH.'
    },
    safetyPrecautions: {
      gu: 'જળસંચયિત ખેતરમાં માછલી કે પર્યાવરણને નુકસાન ન થાય તેવી સલામત પદ્ધતિ અપનાવો.',
      hi: 'पानी भरे खेत में पर्यावरण सुरक्षित व अनुशंसित उपाय ही अपनाएँ।',
      en: 'Protect field water ecosystems by avoiding unnecessary chemical runoff.'
    },
    waitingPeriod: {
      gu: 'લણણીના 15 દિવસ પહેલાં તમામ છંટકાવ અને પાણી બંધ કરો.',
      hi: 'कटाई से 15 दिन पहले सिंचाई व छिड़काव बंद करें।',
      en: 'Cease spraying and drain water at least 15 days prior to harvesting.'
    },
    harvestGuidance: {
      gu: '80–85% ડૂંડા સોનેરી પીળા થાય ત્યારે કાપણી કરી ઝૂડીને સૂકવો.',
      hi: '80–85% बालियाँ सुनहरी होने पर कटाई कर दाने सुखाएँ।',
      en: 'Harvest when 80–85% of panicles turn golden straw color.'
    }
  },
  {
    id: 'maize',
    image: '/assets/images/crop-maize.jpg',
    marketQuery: 'Maize',
    defaultCycleDays: 100,
    name: { gu: 'મકાઈ', hi: 'मक्का', en: 'Maize' },
    overview: {
      gu: 'મકાઈ અનાજ અને પશુ આહાર બંને માટે અત્યંત ઉપયોગી અને ઝડપી તૈયાર થતો પાક છે.',
      hi: 'मक्का दाने और हरे चारे दोनों के लिए उपयोगी व तेज़ी से तैयार होने वाली फसल है।',
      en: 'Maize is a versatile grain and fodder crop with quick returns.'
    },
    suitableSoil: {
      gu: 'સારી નિતારવાળી ફળદ્રુપ ગોરાડુ કે મધ્યમ કાળી જમીન (પાણી ભરાતું ન હોવું જોઈએ).',
      hi: 'अच्छे जल निकास वाली दोमट या मध्यम काली मिट्टी (जलभराव न हो)।',
      en: 'Well-drained fertile loam soils; highly sensitive to waterlogging.'
    },
    sowingSeason: {
      gu: 'ખરીફ (જૂન – જુલાઈ) અને રવિ/ઉનાળુ પિયત વિસ્તારમાં.',
      hi: 'खरीफ़ (जून – जुलाई) तथा सिंचित क्षेत्रों में रबी/ग्रीष्म।',
      en: 'Kharif (June–July) and Rabi/Spring with irrigation.'
    },
    seedGuidance: {
      gu: 'હાઇબ્રિડ કે સંકર જાતના પ્રમાણિત બીજ પાળા પર વાવવાથી સારો ઉગાવો થાય છે.',
      hi: 'प्रमाणित संकर किस्म के बीज मेड़ों पर बोने से अच्छी बढ़वार होती है।',
      en: 'Sow certified hybrid seeds on ridges for better drainage and root anchorage.'
    },
    fertilizerSchedule: {
      gu: 'વાવણી સમયે પાયાનું ખાતર અને ઘૂંટણ ઊંચી અવસ્થાએ તથા ચમરી નીકળતી વખતે નાઇટ્રોજન આપો.',
      hi: 'बुवाई पर आधार खाद तथा घुटने बराबर ऊँचाई और नर मंजरी अवस्था पर नाइट्रोजन दें।',
      en: 'Split nitrogen across basal, knee-high, and tasseling stages per soil test.'
    },
    npkAndMicronutrients: {
      gu: 'મકાઈમાં ઝિંકની ઉણપથી સફેદ પટ્ટા પડી શકે છે—માટી તપાસ મુજબ પૂર્તિ કરો.',
      hi: 'मक्का में ज़िंक की कमी से पत्तियों पर सफ़ेद धारियाँ आती हैं—जाँच अनुसार पूर्ति करें।',
      en: 'Check zinc availability early to prevent white bud leaf striping.'
    },
    waterRequirement: {
      gu: 'ઘૂંટણ ઊંચી અવસ્થા, ચમરી-ડૂંડા આવતી વખતે અને દૂધિયા દાણા વખતે પાણી ખૂબ જરૂરી.',
      hi: 'घुटने की ऊँचाई, नर मंजरी-भुट्टा और दूधिया दाने की अवस्था में सिंचाई ज़रूरी।',
      en: 'Critical watering during knee-high, tasseling/silking, and grain filling.'
    },
    growthStages: {
      gu: 'અંકુરણ (1–12) → પાન વૃદ્ધિ (13–45) → ચમરી-ડૂંડા (46–70) → દાણા ભરાવા (71–90) → લણણી (91–100).',
      hi: 'अंकुरण (1–12) → बढ़वार (13–45) → मंजरी-भुट्टा (46–70) → दाना भराव (71–90) → कटाई (91–100)।',
      en: 'Emergence (1–12d) → Vegetative (13–45d) → Tasseling (46–70d) → Grain Fill (71–90d) → Harvest (91–100d).'
    },
    pestPrevention: {
      gu: 'લશ્કરી ઇયળ (Fall Armyworm) માટે શરૂઆતથી ભૂંગળી તપાસો અને ટ્રેપ વાપરો.',
      hi: 'फॉल आर्मीवर्म की शुरुआती पहचान के लिए पौधे की गोभ की जाँच करें।',
      en: 'Inspect central whorls early for fall armyworm and install pheromone traps.'
    },
    safetyPrecautions: {
      gu: 'જો લીલા ચારા માટે કાપણી કરવાની હોય તો કોઈ પણ દવાનો સલામત સમય ખાસ જુઓ.',
      hi: 'यदि हरे चारे के लिए कटाई करनी हो तो दवा के सुरक्षित अंतराल का विशेष ध्यान रखें।',
      en: 'Verify strict fodder waiting periods before feeding green stover to cattle.'
    },
    waitingPeriod: {
      gu: 'દાણા માટે ડૂંડાના ફોતરા સૂકાય અને દવાનો સલામત સમય પૂર્ણ થાય પછી કાપો.',
      hi: 'भुट्टे का छिलका सूखने और दवा का अंतराल पूरा होने पर कटाई करें।',
      en: 'Harvest after husks dry and pre-harvest chemical intervals have elapsed.'
    },
    harvestGuidance: {
      gu: 'ડૂંડાના ફોતરા પીળા-સૂકા થાય અને દાણા કઠણ બને ત્યારે કાપણી કરો.',
      hi: 'भुट्टों के छिलके सूखकर पीले होने और दाने सख्त होने पर कटाई करें।',
      en: 'Harvest when cobs turn dry yellow and kernels show a hard black layer.'
    }
  },
  {
    id: 'cumin',
    image: '/assets/images/crop-cumin.jpg',
    marketQuery: 'Cummin Seed(Jeera)',
    defaultCycleDays: 105,
    name: { gu: 'જીરું', hi: 'जीरा', en: 'Cumin (Jeera)' },
    overview: {
      gu: 'જીરું ગુજરાત અને રાજસ્થાનનો ખૂબ ઊંચા મૂલ્યનો રવિ મસાલા પાક છે. હવામાન અને રોગ નિયંત્રણ મહત્વનું છે.',
      hi: 'जीरा रबी मौसम की उच्च मूल्य वाली मसाला फसल है। मौसम व रोग नियंत्रण अत्यंत आवश्यक है।',
      en: 'Cumin is a high-value Rabi spice crop sensitive to humidity and fungal blight.'
    },
    suitableSoil: {
      gu: 'સારી નિતારવાળી રેતાળ ગોરાડુ કે મધ્યમ કાળી જમીન.',
      hi: 'अच्छे जल निकास वाली रेतीली दोमट मिट्टी।',
      en: 'Well-drained sandy loam to medium loam soils.'
    },
    sowingSeason: {
      gu: 'નવેમ્બરનો મધ્યથી ડિસેમ્બર પ્રથમ સપ્તાહ (ઠંડું અને સૂકું હવામાન).',
      hi: 'नवंबर मध्य से दिसंबर प्रथम सप्ताह (ठंडा व शुष्क मौसम)।',
      en: 'Mid-November to early December in cool, dry weather.'
    },
    seedGuidance: {
      gu: 'ગુજરાત જીરું-4 (GC-4) જેવી સુકારા પ્રતિરોધક પ્રમાણિત જાત પસંદ કરો.',
      hi: 'GC-4 जैसी उखटा-रोधी प्रमाणित किस्म का बीज उपचार कर बोएँ।',
      en: 'Choose wilt-tolerant certified varieties like GC-4 with proper seed treatment.'
    },
    fertilizerSchedule: {
      gu: 'જીરામાં વધુ નાઇટ્રોજન આપવાનું ટાળો; માટી મુજબ હળવું પાયાનું ખાતર આપો.',
      hi: 'जीरे में अधिक नाइट्रोजन न दें; मिट्टी जाँच अनुसार हल्की आधार खाद दें।',
      en: 'Avoid excess nitrogen (which increases blight susceptibility); apply modest basal nutrients.'
    },
    npkAndMicronutrients: {
      gu: 'સલ્ફર અને સડેલું છાણિયું ખાતર જમીનની ગુણવત્તા અને દાણાની સુગંધ વધારે છે.',
      hi: 'सड़ी गोबर की खाद व संतुलित पोषक दाने की गुणवत्ता बढ़ाते हैं।',
      en: 'Well-composted organic manure and balanced phosphorus support strong aroma.'
    },
    waterRequirement: {
      gu: 'માત્ર હળવું પિયત આપો; વાદળછાયા કે ધુમ્મસવાળા વાતાવરણમાં પિયત આપવાનું ટાળો.',
      hi: 'केवल हल्की सिंचाई दें; बादल या कोहरे वाले दिनों में सिंचाई से बचें।',
      en: 'Apply light controlled irrigations; avoid watering on cloudy or foggy days.'
    },
    growthStages: {
      gu: 'અંકુરણ (1–14) → પાન વૃદ્ધિ (15–45) → ફૂલ-છત્રી (46–75) → દાણા પાકવા (76–95) → લણણી (96–105).',
      hi: 'अंकुरण (1–14) → बढ़वार (15–45) → फूल (46–75) → दाना (76–95) → कटाई (96–105)।',
      en: 'Emergence (1–14d) → Leafy (15–45d) → Umbel Flowering (46–75d) → Seed Set (76–95d) → Harvest (96–105d).'
    },
    pestPrevention: {
      gu: 'કાળીયો (ચરમી/Blight), ભૂકી છારો અને મોલોમશી માટે વાદળછાયા દિવસોમાં ખાસ તપાસ રાખો.',
      hi: 'झुलसा (कालियो), चूर्णिल आसिता और माहू के लिए बादल वाले दिनों में नियमित जाँच करें।',
      en: 'Inspect daily for blight, powdery mildew, and aphids especially during cloudy spells.'
    },
    safetyPrecautions: {
      gu: 'નિકાસ ગુણવત્તા જળવાય તે માટે બિનજરૂરી દવા ન છાંટો અને કૃષિ અધિકારીની સલાહ લો.',
      hi: 'निर्यात गुणवत्ता बनाए रखने के लिए अनावश्यक रसायन से बचें और सलाह लेकर ही छिड़काव करें।',
      en: 'Minimize unnecessary sprays to maintain spice residue safety and export quality.'
    },
    waitingPeriod: {
      gu: 'લણણી પહેલાં ઓછામાં ઓછા 20 દિવસ સુધી કોઈ રાસાયણિક છંટકાવ ન કરવો.',
      hi: 'कटाई से कम से कम 20 दिन पहले किसी भी रसायन का छिड़काव न करें।',
      en: 'Maintain at least 20 days spray-free period before harvesting spice seeds.'
    },
    harvestGuidance: {
      gu: 'છોડ પીળા-ભૂરા થાય ત્યારે સવારના સમયે કાપીને છાંયડામાં સૂકવી ઝૂડી લો.',
      hi: 'पौधे पीले-भूरे होने पर सुबह कटाई कर साफ़ खलिहान में सुखाकर झड़ाई करें।',
      en: 'Harvest in early morning when plants turn yellowish-brown to avoid seed shattering.'
    }
  },
  {
    id: 'castor',
    image: '/assets/images/crop-castor.jpg',
    marketQuery: 'Castor Seed',
    defaultCycleDays: 180,
    name: { gu: 'એરંડા', hi: 'अरंडी', en: 'Castor' },
    overview: {
      gu: 'એરંડા ગુજરાતનો મહત્વનો દુષ્કાળ-સહિષ્ણુ તેલીબિયાં પાક છે જે ઓછા પાણીમાં પણ સારું વળતર આપે છે.',
      hi: 'अरंडी कम पानी में भी अच्छी आमदनी देने वाली सहनशील तिलहन फसल है।',
      en: 'Castor is a resilient oilseed crop well suited to arid and semi-arid farming.'
    },
    suitableSoil: {
      gu: 'ઊંડી રેતાળ ગોરાડુથી મધ્યમ કાળી જમીન (પાણી ભરાવું ન જોઈએ).',
      hi: 'गहरी रेतीली दोमट से मध्यम काली मिट्टी (जल निकास अच्छा हो)।',
      en: 'Deep sandy loam to medium soils with good drainage.'
    },
    sowingSeason: {
      gu: 'જુલાઈ – ઓગસ્ટ (ખરીફ વાવણી).',
      hi: 'जुलाई – अगस्त (खरीफ़ बुवाई)।',
      en: 'July to August during Kharif season.'
    },
    seedGuidance: {
      gu: 'GCH-7 કે GCH-8 જેવી સુધારેલી સંકર જાતો વાપરો.',
      hi: 'GCH-7 या GCH-8 जैसी उन्नत संकर किस्मों का चयन करें।',
      en: 'Select improved wilt-resistant hybrid varieties like GCH-7 or GCH-8.'
    },
    fertilizerSchedule: {
      gu: 'પાયામાં અને માળ નીકળતી વખતે માટી પરીક્ષણ મુજબ નાઇટ્રોજન હપ્તામાં આપો.',
      hi: 'बुवाई पर और स्पाइक निकलते समय मिट्टी जाँच अनुसार नाइट्रोजन दें।',
      en: 'Apply basal P & K and split nitrogen at spike initiation stages.'
    },
    npkAndMicronutrients: {
      gu: 'સલ્ફર યુક્ત ખાતર તેલની ટકાવારી અને દાણાની ગુણવત્તા વધારે છે.',
      hi: 'सल्फ़र से बीजों में तेल की मात्रा और गुणवत्ता बढ़ती है।',
      en: 'Sulfur supports higher seed weight and oil content.'
    },
    waterRequirement: {
      gu: 'શરૂઆતમાં ઓછું પાણી પરંતુ માળ નીકળતી અને કેપ્સ્યુલ ભરાતી વખતે નિયમિત પિયત લાભદાયક.',
      hi: 'प्रारंभ में कम पानी, पर स्पाइक व फली भरते समय सिंचाई लाभदायक होती है।',
      en: 'Irrigation at spike formation and capsule filling boosts yields significantly.'
    },
    growthStages: {
      gu: 'અંકુરણ (1–15) → વૃદ્ધિ (16–55) → મુખ્ય માળ (56–95) → ક્રમશઃ વીણી (96–180).',
      hi: 'अंकुरण (1–15) → बढ़वार (16–55) → स्पाइक (56–95) → क्रमशः तुड़ाई (96–180)।',
      en: 'Emergence (1–15d) → Vegetative (16–55d) → Spike/Capsules (56–95d) → Sequential Pickings (96–180d).'
    },
    pestPrevention: {
      gu: 'ઘોડિયા ઇયળ (Semilooper) અને સુકારા પર નજર રાખો; ઊંડી ખેડ ફાયદાકારક.',
      hi: 'सेमीलूपर इल्ली और उखटा की निगरानी करें; गहरी जुताई लाभदायक है।',
      en: 'Monitor for castor semilooper and capsule borer; deep summer ploughing helps.'
    },
    safetyPrecautions: {
      gu: 'ઊંચા છોડ પર છંટકાવ સમયે આંખો અને ચહેરાનું પૂરતું રક્ષણ રાખો.',
      hi: 'ऊँचे पौधों पर छिड़काव के समय आँखों और चेहरे की सुरक्षा रखें।',
      en: 'Protect eyes and face from spray drift on tall castor canopies.'
    },
    waitingPeriod: {
      gu: 'દરેક માળની વીણી પહેલાં દવા છંટકાવનો સલામત સમય પાળો.',
      hi: 'हर तुड़ाई से पहले दवा का सुरक्षित अंतराल पूरा करें।',
      en: 'Respect pre-harvest waiting periods before each sequential spike harvest.'
    },
    harvestGuidance: {
      gu: 'જ્યારે માળના 80% કેપ્સ્યુલ પીળા-સૂકા થાય ત્યારે જ કાપણી કરો (કાચી માળ ન કાપો).',
      hi: 'स्पाइक की 80% फलियां पीली-सूखी होने पर ही तुड़ाई करें।',
      en: 'Harvest spikes individually when ~80% of capsules turn yellow-brown.'
    }
  },
  {
    id: 'vegetables',
    image: '/assets/images/crop-vegetables.jpg',
    marketQuery: 'Tomato',
    defaultCycleDays: 90,
    name: { gu: 'શાકભાજી (ટામેટા વગેરે)', hi: 'सब्ज़ियाँ (टमाटर आदि)', en: 'Vegetables (Tomato, etc.)' },
    overview: {
      gu: 'શાકભાજી પાકો (ટામેટા, મરચા, રીંગણ) ટૂંકા ગાળામાં નિયમિત આવક આપે છે.',
      hi: 'सब्ज़ियाँ (टमाटर, मिर्च, बैंगन) कम समय में नियमित आमदनी देती हैं।',
      en: 'Vegetables like tomato, chili, and brinjal provide steady short-cycle income.'
    },
    suitableSoil: {
      gu: 'સેન્દ્રિય તત્વોથી ભરપૂર ગોરાડુ અને સારી નિતારવાળી જમીન.',
      hi: 'जैविक खाद से भरपूर दोमट व अच्छे जल निकास वाली मिट्टी।',
      en: 'Organic-rich, well-drained loam soil.'
    },
    sowingSeason: {
      gu: 'ખરીફ (જૂન–જુલાઈ), રવિ (સપ્ટેમ્બર–ઓક્ટોબર) અને ઉનાળુ (જાન્યુઆરી).',
      hi: 'खरीफ़, रबी (सितंबर–अक्टूबर) और ग्रीष्म (जनवरी)।',
      en: 'Year-round across Kharif, Rabi, and Summer with nursery raising.'
    },
    seedGuidance: {
      gu: 'ટ્રેમાં રોગમુક્ત રોપા તૈયાર કરીને મલ્ચિંગ અને ટપક પદ્ધતિથી રોપણી કરો.',
      hi: 'प्रो-ट्रे में स्वस्थ पौध तैयार कर मल्चिंग व ड्रिप के साथ रोपाई करें।',
      en: 'Raise healthy nursery seedlings in pro-trays; mulch and drip improve quality.'
    },
    fertilizerSchedule: {
      gu: 'ટપક સિંચાઈ દ્વારા પાણીમાં દ્રાવ્ય ખાતર તબક્કાવાર આપવા માટે કૃષિ અધિકારીની સલાહ લો.',
      hi: 'ड्रिप सिंचाई से घुलनशील खाद चरणवार देने के लिए कृषि सलाह लें।',
      en: 'Use balanced basal compost and stage-wise fertigation as per local guidance.'
    },
    npkAndMicronutrients: {
      gu: 'ફળ આવતી વખતે કેલ્શિયમ અને બોરોનની ઉણપથી ફળ ફાટતા અટકાવવા તપાસ કરો.',
      hi: 'फल बनते समय कैल्शियम व बोरॉन की जाँच से फल फटने की समस्या कम होती है।',
      en: 'Calcium and boron balance helps prevent blossom-end rot and fruit cracking.'
    },
    waterRequirement: {
      gu: 'નિયમિત પરંતુ મર્યાદિત પિયત; વધુ પડતું કે અનિયમિત પાણી ફળ ફાટવાનું કારણ બને છે.',
      hi: 'नियमित पर संतुलित सिंचाई दें; अनियमित पानी से फल फट सकते हैं।',
      en: 'Maintain uniform soil moisture; erratic watering causes fruit cracking.'
    },
    growthStages: {
      gu: 'રોપણી (1–15) → વૃદ્ધિ અને ટેકા (16–35) → ફૂલ (36–55) → ફળ અને વીણી (56–90).',
      hi: 'रोपाई (1–15) → बढ़वार (16–35) → फूल (36–55) → फल व तुड़ाई (56–90)।',
      en: 'Transplant (1–15d) → Staking (16–35d) → Flowering (36–55d) → Harvest (56–90d).'
    },
    pestPrevention: {
      gu: 'કોકડવા (વાયરસ), ફળ કોરી ખાનાર ઇયળ અને આગોતરા સુકારા માટે પીળા-વાદળી ટ્રેપ વાપરો.',
      hi: 'पत्ती मरोड़, फल छेदक और झुलसा से बचाव के लिए ट्रैप व साफ़ पौध रखें।',
      en: 'Use yellow/blue sticky traps and remove virus-affected plants early.'
    },
    safetyPrecautions: {
      gu: 'શાકભાજી દરરોજ ખાવામાં વપરાતા હોવાથી માત્ર ટૂંકા સલામત સમયવાળી અને માન્ય દવા જ નિષ્ણાત સલાહથી વાપરો.',
      hi: 'सब्ज़ियों में केवल विशेषज्ञ सलाह से सुरक्षित और कम प्रतीक्षा अवधि वाली दवा उपयोग करें।',
      en: 'Use only approved low-residue interventions under advisor guidance for edible produce.'
    },
    waitingPeriod: {
      gu: 'તાજા શાકભાજીની વીણી પહેલાં દવા પર દર્શાવેલ સલામત દિવસો અવશ્ય પૂરા કરો.',
      hi: 'तुड़ाई से पहले दवा लेबल पर लिखा प्रतीक्षा समय अवश्य पूरा करें।',
      en: 'Strictly observe the waiting period before picking fresh vegetables.'
    },
    harvestGuidance: {
      gu: 'પાકેલા તાજા ફળ સવાર-સાંજ ઠંડકમાં તોડી ગ્રેડિંગ કરીને બજારમાં મોકલો.',
      hi: 'ताज़े फल सुबह या शाम की ठंडक में तोड़कर ग्रेडिंग करके मंडी भेजें।',
      en: 'Pick in cool morning/evening hours and grade cleanly before transport.'
    }
  },
  {
    id: 'potato',
    image: '/assets/images/promo-sprout.jpg',
    marketQuery: 'Potato',
    defaultCycleDays: 90,
    name: { gu: 'બટાકા', hi: 'आलू', en: 'Potato' },
    overview: {
      gu: 'બટાકા બનાસકાંઠા સહિત ગુજરાતનો અત્યંત મહત્વનો ટૂંકા ગાળાનો રોકડિયો પાક છે.',
      hi: 'आलू कम अवधि में अच्छी उपज देने वाली प्रमुख कंद फसल है।',
      en: 'Potato is a major 90-day high-yielding tuber crop.'
    },
    suitableSoil: {
      gu: 'ઊંડી પોચી રેતાળ-ગોરાડુ જમીન જ્યાં ગાંઠો સારી રીતે ફૂલી શકે.',
      hi: 'भुरभुरी, अच्छी जल निकासी वाली रेतीली दोमट मिट्टी।',
      en: 'Loose, well-aerated sandy loam soil for uniform tuber expansion.'
    },
    sowingSeason: {
      gu: 'ઓક્ટોબર અંતથી નવેમ્બર (ઠંડું હવામાન ગાંઠ વિકાસ માટે શ્રેષ્ઠ).',
      hi: 'अक्टूबर अंत से नवंबर (कंद विकास के लिए ठंडा मौसम श्रेष्ठ)।',
      en: 'Late October to November for cool tuber bulking.'
    },
    seedGuidance: {
      gu: 'રોગમુક્ત પ્રમાણિત બિયારણના બટાકા (30–50 ગ્રામ) યોગ્ય અંતરે વાવો અને પાળા ચઢાવો.',
      hi: 'रोग-रहित प्रमाणित बीज कंद उचित दूरी पर लगाएँ और समय पर मिट्टी चढ़ाएँ।',
      en: 'Plant certified disease-free seed tubers and earth up ridges timely.'
    },
    fertilizerSchedule: {
      gu: 'પાયામાં ફોસ્ફરસ-પોટાશ અને 25–30 દિવસે પાળા ચઢાવતી વખતે નાઇટ્રોજન હપ્તો આપો.',
      hi: 'आधार खाद के बाद 25–30 दिन पर मिट्टी चढ़ाते समय नाइट्रोजन की दूसरी किस्त दें।',
      en: 'Apply basal NPK and top-dress nitrogen during earthing-up at 25–30 days.'
    },
    npkAndMicronutrients: {
      gu: 'ગાંઠોના કદ અને ચમક માટે પોટાશ અને મેગ્નેશિયમ અત્યંત મહત્વનું છે.',
      hi: 'कंद के आकार और गुणवत्ता के लिए पोटाश अत्यंत उपयोगी है।',
      en: 'Potash plays a major role in tuber size, weight, and storability.'
    },
    waterRequirement: {
      gu: 'ટપક અથવા હળવું પિયત નિયમિત આપો; કાપણી પહેલાં 10–12 દિવસ પાણી બંધ કરો.',
      hi: 'नियमित हल्की सिंचाई दें; खुदाई से 10–12 दिन पहले पानी बंद करें।',
      en: 'Keep uniform moisture via drip/furrow; stop watering 10–12 days before harvest.'
    },
    growthStages: {
      gu: 'અંકુરણ (1–15) → પાન વૃદ્ધિ (16–32) → ગાંઠ બંધાવી અને વિકાસ (33–72) → પાકવું/ખોદવું (73–90).',
      hi: 'अंकुरण (1–15) → बढ़वार (16–32) → कंद विकास (33–72) → खुदाई (73–90)।',
      en: 'Emergence (1–15d) → Canopy (16–32d) → Tuber Bulking (33–72d) → Maturity & Digging (73–90d).'
    },
    pestPrevention: {
      gu: 'આગોતરો અને પાછોતરો સુકારો (ઝાળ) તથા મોલોમશી માટે પાન તપાસતા રહો; ગાંઠ ખુલ્લી ન રહેવા દો.',
      hi: 'अगेती व पछेती झुलसा तथा माहू से बचाव के लिए पत्तों की नियमित जाँच करें।',
      en: 'Scout leaves for early/late blight lesions and keep tubers covered with soil.'
    },
    safetyPrecautions: {
      gu: 'દવાનો છંટકાવ ભલામણ મુજબ જ કરો અને બટાકાની છાલ મજબૂત થાય પછી જ ખોદકામ કરો.',
      hi: 'छिड़काव केवल अनुशंसा अनुसार करें और छिलका पकने पर ही खुदाई करें।',
      en: 'Follow safe label directions; allow skin curing before harvesting.'
    },
    waitingPeriod: {
      gu: 'વેલા કાપ્યા પછી 7–10 દિવસ બટાકા જમીનમાં રાખી છાલ પાકી થાય પછી ખોદો.',
      hi: 'पौधे सूखने के 7–10 दिन बाद छिलका सख्त होने पर खुदाई करें।',
      en: 'Wait 7–10 days after haulm cut for skin set before digging.'
    },
    harvestGuidance: {
      gu: 'સૂકી જમીનમાંથી બટાકા ખોદી છાંયડામાં ઠંડા પાડી ગ્રેડિંગ કરો.',
      hi: 'सूखी मिट्टी में खुदाई कर छाया में सुखाकर ग्रेडिंग और भंडारण करें।',
      en: 'Dig in dry soil, cure in shade, grade, and move to cool storage.'
    }
  }
];

export const GOVT_SCHEMES: GovtSchemeItem[] = [
  {
    id: 'pm-kisan',
    name: {
      gu: 'PM-KISAN (પ્રધાનમંત્રી કિસાન સન્માન નિધિ)',
      hi: 'PM-KISAN (प्रधानमंत्री किसान सम्मान निधि)',
      en: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)'
    },
    benefits: {
      gu: 'પાત્ર ખેડૂત પરિવારને દર વર્ષે ₹6,000 (ત્રણ હપ્તામાં ₹2,000 સીધા બેંક ખાતામાં DBT દ્વારા).',
      hi: 'पात्र किसान परिवार को प्रति वर्ष ₹6,000 (तीन किस्तों में ₹2,000 सीधे बैंक खाते में)।',
      en: '₹6,000 per year in three ₹2,000 installments directly via DBT to eligible landholding farmer families.'
    },
    eligibility: {
      gu: 'પોતાની ખેતીની જમીન ધરાવતા નાના અને સીમાંત/પાત્ર ખેડૂત પરિવારો (e-KYC પૂર્ણ હોવી જરૂરી).',
      hi: 'कृषि भूमि वाले पात्र किसान परिवार (e-KYC व आधार-बैंक लिंकिंग आवश्यक)।',
      en: 'Landholding farmer families meeting scheme norms with completed e-KYC and Aadhaar-linked bank account.'
    },
    documents: {
      gu: 'આધાર કાર્ડ, જમીનના દસ્તાવેજ (7/12 ઉતારો), બેંક પાસબુક અને મોબાઇલ નંબર.',
      hi: 'आधार कार्ड, भूमि अभिलेख (खतौनी/7-12), बैंक पासबुक और मोबाइल नंबर।',
      en: 'Aadhaar card, land record (7/12 extract), bank passbook, and active mobile number.'
    },
    process: {
      gu: 'સત્તાવાર PM-KISAN પોર્ટલ પર જઈ "New Farmer Registration" અથવા નજીકના CSC/તલાટી દ્વારા e-KYC અને નોંધણી કરાવો.',
      hi: 'आधिकारिक PM-KISAN पोर्टल पर ऑनलाइन या नज़दीकी CSC केंद्र से पंजीकरण व e-KYC कराएँ।',
      en: 'Register online on the official PM-KISAN portal or through your nearest CSC center and complete e-KYC.'
    },
    officialUrl: 'https://pmkisan.gov.in/',
    officialLabel: 'pmkisan.gov.in',
    updatedDate: '2026'
  },
  {
    id: 'pmfby',
    name: {
      gu: 'PMFBY (પ્રધાનમંત્રી ફસલ બીમા યોજના)',
      hi: 'PMFBY (प्रधानमंत्री फसल बीमा योजना)',
      en: 'PMFBY (Pradhan Mantri Fasal Bima Yojana)'
    },
    benefits: {
      gu: 'કુદરતી આફત, અતિવૃષ્ટિ, દુષ્કાળ કે રોગ-જીવાતથી થતા પાક નુકસાન સામે વીમા સુરક્ષા.',
      hi: 'प्राकृतिक आपदा, सूखा, अतिवृष्टि या कीट-रोग से फसल नुकसान पर बीमा सुरक्षा।',
      en: 'Comprehensive crop insurance against natural calamities, drought, excess rain, and pest loss.'
    },
    eligibility: {
      gu: 'અધિસૂચિત વિસ્તારમાં અધિસૂચિત પાક વાવતા લોનધારક અને બિન-લોનધારક ખેડૂતો.',
      hi: 'अधिसूचित क्षेत्र में अधिसूचित फसल उगाने वाले ऋणी व गैर-ऋणी किसान।',
      en: 'All farmers growing notified crops in notified areas (loanee and non-loanee).'
    },
    documents: {
      gu: '7/12 અને 8-અ ઉતારો, વાવણીનું પ્રમાણપત્ર, આધાર કાર્ડ અને બેંક ખાતાની વિગત.',
      hi: 'भूमि प्रमाणपत्र, बुवाई घोषणा, आधार कार्ड और बैंक खाता विवरण।',
      en: 'Land record, sowing declaration, Aadhaar card, and bank passbook.'
    },
    process: {
      gu: 'દરેક ઋતુની અંતિમ તારીખ પહેલાં PMFBY પોર્ટલ, બેંક અથવા CSC કેન્દ્ર પરથી અરજી કરો.',
      hi: 'अंतिम तिथि से पहले PMFBY पोर्टल, बैंक या CSC केंद्र से आवेदन करें।',
      en: 'Apply before seasonal cut-off dates via PMFBY portal, your bank branch, or CSC.'
    },
    officialUrl: 'https://pmfby.gov.in/',
    officialLabel: 'pmfby.gov.in',
    updatedDate: '2026'
  },
  {
    id: 'ikhedut',
    name: {
      gu: 'i-Khedut Portal (આઈ-ખેડૂત ગુજરાત સરકાર યોજનાઓ)',
      hi: 'i-Khedut Portal (आइ-खेडूत गुजरात कृषि योजनाएँ)',
      en: 'i-Khedut Portal (Gujarat Agriculture Subsidies)'
    },
    benefits: {
      gu: 'ટ્રેક્ટર, રોટાવેટર, ટપક સિંચાઈ, ગોડાઉન, બિયારણ અને બાગાયત માટે સરકારી સબસિડી.',
      hi: 'ट्रैक्टर, कृषि यंत्र, ड्रिप सिंचाई, गोदाम, बीज और बागवानी पर सरकारी सब्सिडी।',
      en: 'State subsidies for tractors, farm machinery, drip irrigation, storage, seeds, and horticulture.'
    },
    eligibility: {
      gu: 'ગુજરાતના જમીનધારક ખેડૂતો (દરેક ઘટક મુજબ અલગ નિયમો).',
      hi: 'गुजरात के भूमिधर किसान (योजना घटक अनुसार पात्रता)।',
      en: 'Farmers in Gujarat holding agricultural land records per component norms.'
    },
    documents: {
      gu: '8-અ ઉતારો, આધાર કાર્ડ, બેંક ખાતાની વિગત અને રેશનકાર્ડ.',
      hi: '8-अ भूमि अभिलेख, आधार कार्ड, बैंक पासबुक।',
      en: '8-A land record, Aadhaar card, bank details, and mobile number.'
    },
    process: {
      gu: 'ikhedut.gujarat.gov.in પર અરજી ઓપન થાય ત્યારે ઓનલાઇન ફોર્મ ભરી પ્રિન્ટ ગ્રામસેવકને જમા કરાવો.',
      hi: 'ikhedut.gujarat.gov.in पर आवेदन खुलने पर ऑनलाइन फॉर्म भरकर ग्रामसेवक के पास जमा करें।',
      en: 'Submit online application on ikhedut.gujarat.gov.in during open windows and submit print to Gram Sevak.'
    },
    officialUrl: 'https://ikhedut.gujarat.gov.in/',
    officialLabel: 'ikhedut.gujarat.gov.in',
    updatedDate: '2026'
  },
  {
    id: 'soil-health-card',
    name: {
      gu: 'Soil Health Card (સોઇલ હેલ્થ કાર્ડ યોજના)',
      hi: 'Soil Health Card (मृदा स्वास्थ्य कार्ड योजना)',
      en: 'Soil Health Card Scheme'
    },
    benefits: {
      gu: 'ખેતરની માટીનું મફત/સરકારી પરીક્ષણ અને પાક મુજબ ખાતર ભલામણ કાર્ડ.',
      hi: 'खेत की मिट्टी की जाँच और फसल के अनुसार संतुलित उर्वरक सिफारिश कार्ड।',
      en: 'Soil nutrient status report and crop-wise fertilizer recommendation card.'
    },
    eligibility: {
      gu: 'ભારતના તમામ ખેડૂતો.',
      hi: 'देश के सभी किसान।',
      en: 'All farmers across India.'
    },
    documents: {
      gu: 'જમીનની વિગત, આધાર કાર્ડ અને મોબાઇલ નંબર.',
      hi: 'ज़मीन का विवरण, आधार कार्ड और मोबाइल नंबर।',
      en: 'Farm plot details, Aadhaar card, and mobile number.'
    },
    process: {
      gu: 'નજીકની કૃષિ કચેરી/કૃષિ વિજ્ઞાન કેન્દ્રમાં માટીનો નમૂનો આપો અથવા પોર્ટલ પરથી કાર્ડ ડાઉનલોડ કરો.',
      hi: 'नज़दीकी कृषि केंद्र में मिट्टी का नमूना दें या आधिकारिक पोर्टल से कार्ड डाउनलोड करें।',
      en: 'Submit soil sample at local agriculture office / KVK or download card from the portal.'
    },
    officialUrl: 'https://soilhealth.dac.gov.in/',
    officialLabel: 'soilhealth.dac.gov.in',
    updatedDate: '2026'
  },
  {
    id: 'enam',
    name: {
      gu: 'e-NAM (રાષ્ટ્રીય કૃષિ બજાર – ઓનલાઇન મંડી)',
      hi: 'e-NAM (राष्ट्रीय कृषि बाज़ार)',
      en: 'e-NAM (National Agriculture Market)'
    },
    benefits: {
      gu: 'પારદર્શક ઓનલાઇન હરાજી દ્વારા દેશભરના ખરીદદારો પાસેથી પાકનો યોગ્ય ભાવ મેળવો.',
      hi: 'पारदर्शी ऑनलाइन नीलामी से देशभर के खरीदारों के साथ बेहतर मंडी भाव।',
      en: 'Transparent online bidding across APMC mandis for better price discovery.'
    },
    eligibility: {
      gu: 'e-NAM સાથે જોડાયેલી APMC મંડીના તમામ ખેડૂતો.',
      hi: 'e-NAM से जुड़ी APMC मंडी के सभी किसान।',
      en: 'All farmers selling through e-NAM integrated APMC mandis.'
    },
    documents: {
      gu: 'આધાર કાર્ડ, બેંક ખાતું અને મોબાઇલ નંબર.',
      hi: 'आधार कार्ड, बैंक खाता और मोबाइल नंबर।',
      en: 'Aadhaar card, bank account details, and mobile number.'
    },
    process: {
      gu: 'enam.gov.in પર અથવા APMC મંડીના ગેટ પર મફત ખેડૂત નોંધણી કરાવો.',
      hi: 'enam.gov.in पर या APMC मंडी गेट पर निःशुल्क पंजीकरण कराएँ।',
      en: 'Register free at enam.gov.in or at your local APMC mandi gate.'
    },
    officialUrl: 'https://www.enam.gov.in/',
    officialLabel: 'enam.gov.in',
    updatedDate: '2026'
  }
];

export const SUPPORT_FAQS: SupportFaqItem[] = [
  {
    question: {
      gu: 'માઈક બટન દબાવીને ગુજરાતીમાં પ્રશ્ન કેવી રીતે પૂછવો?',
      hi: 'माइक बटन दबाकर हिंदी या गुजराती में सवाल कैसे पूछें?',
      en: 'How do I ask a question using voice?'
    },
    answer: {
      gu: 'હોમ સ્ક્રીન પર વચ્ચે આપેલું લીલું માઈક બટન દબાવો અને સ્પષ્ટ અવાજમાં બોલો. એપ તમારા પ્રશ્નને સમજીને જવાબ બોલીને પણ સંભળાવશે.',
      hi: 'होम स्क्रीन पर बीच का बड़ा हरा माइक बटन दबाएँ और साफ़ आवाज़ में बोलें। ऐप जवाब लिखकर और बोलकर दोनों तरह से बताएगा।',
      en: 'Tap the large green microphone button on Home or in AI Assistant and speak clearly. Enable Auto-Voice to hear replies read aloud.'
    }
  },
  {
    question: {
      gu: 'પાકના રોગ માટે ફોટો કેવી રીતે તપાસવો?',
      hi: 'फसल की बीमारी की जाँच के लिए फोटो कैसे भेजें?',
      en: 'How do I scan a plant photo for disease?'
    },
    answer: {
      gu: '"ફોટો તપાસ" બટન દબાવો, રોગવાળા પાનનો સાફ અને અજવાળાવાળો ફોટો પાડો કે ગેલેરીમાંથી પસંદ કરો, પાકનું નામ લખો અને તપાસ શરૂ કરો. દવા છાંટતા પહેલાં કૃષિ અધિકારી પાસે ખાતરી કરવી.',
      hi: '"फोटो जाँच" दबाएँ, प्रभावित पत्ते की साफ़ रोशनी वाली तस्वीर लें, फसल चुनें और जाँच भेजें। दवा डालने से पहले कृषि अधिकारी से पुष्टि करें।',
      en: 'Tap "Scan Crop", take or upload a bright close-up photo of the affected leaf, select the crop, and submit. Always verify treatments with an agricultural officer.'
    }
  },
  {
    question: {
      gu: 'હવામાન અને બજાર ભાવ ક્યાંથી આવે છે?',
      hi: 'मौसम और मंडी भाव की जानकारी कहाँ से आती है?',
      en: 'Where do weather and market prices come from?'
    },
    answer: {
      gu: 'હવામાન સીધું Open-Meteo લાઇવ સેવામાંથી અને બજાર ભાવ સત્તાવાર સરકારી મંડી સ્ત્રોત (Agmarknet / Data.gov.in) માંથી આવે છે. કોઈ પણ ભાવ બનાવીને બતાવવામાં આવતો નથી.',
      hi: 'मौसम लाइव Open-Meteo से और मंडी भाव आधिकारिक सरकारी स्रोत (Agmarknet / Data.gov.in) से आते हैं। कोई भी नकली भाव नहीं दिखाया जाता।',
      en: 'Weather comes live from Open-Meteo, and market prices come from official government mandi data (Agmarknet / Data.gov.in).'
    }
  },
  {
    question: {
      gu: 'ખેતીનો ખર્ચ અને નફો કેવી રીતે ગણવો?',
      hi: 'खेती का खर्च और मुनाफा कैसे जोड़ें?',
      en: 'How do I track farm expenses and profit?'
    },
    answer: {
      gu: '"ખર્ચ અને નફો" વિભાગમાં બિયારણ, ખાતર, દવા, મજૂરી, સિંચાઈ જેવા ખર્ચ અને વેચાણની આવક ઉમેરો. એપ આપોઆપ કુલ ખર્ચ અને ચોખ્ખો નફો કે નુકસાન બતાવશે.',
      hi: '"खर्च और लाभ" पेज पर बीज, खाद, दवा, मजदूरी और बिक्री आय जोड़ें। ऐप अपने आप कुल खर्च और शुद्ध लाभ या हानि दिखाएगा।',
      en: 'Open the Expense & Profit Calculator, log seed/fertilizer/labour/irrigation expenses and sales income per crop to see net profit or loss.'
    }
  }
];
