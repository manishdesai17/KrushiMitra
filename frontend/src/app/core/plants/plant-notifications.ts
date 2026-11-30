import { cropDayForDate } from '../crops/crop-lifecycle';
import type { LocalizedText } from '../data/agriculture-catalog';
import type { LanguageCode } from '../i18n/language.service';
import type { PlantWeatherDetail } from '../weather/weather.service';
import type { PlantNotificationItem, PlantRecord } from './plant-journey.data';

export type PlantDailyFocusMap = Record<'early' | 'vegetative' | 'flowering' | 'maturity', LocalizedText>;

export interface PlantFocusProfile {
  key: string;
  defaultCycleDays: number;
  name: LocalizedText;
  dailyFocus: PlantDailyFocusMap;
}

export const STAGE_META: Array<{ order: number; startPct: number; endPct: number; title: LocalizedText }> = [
  { order: 1, startPct: 0, endPct: 0.02, title: { gu: 'જમીન તૈયારી', hi: 'भूमि तैयारी', en: 'Land Preparation' } },
  { order: 2, startPct: 0.02, endPct: 0.04, title: { gu: 'બીજ પસંદગી અને માવજત', hi: 'बीज चयन व उपचार', en: 'Seed Selection & Treatment' } },
  { order: 3, startPct: 0.04, endPct: 0.07, title: { gu: 'વાવણી / રોપણી', hi: 'बुवाई / रोपाई', en: 'Sowing / Planting' } },
  { order: 4, startPct: 0.07, endPct: 0.14, title: { gu: 'અંકુરણ તબક્કો', hi: 'अंकुरण चरण', en: 'Germination' } },
  { order: 5, startPct: 0.14, endPct: 0.28, title: { gu: 'રોપા વૃદ્ધિ તબક્કો', hi: 'पौध बढ़वार चरण', en: 'Seedling Growth' } },
  { order: 6, startPct: 0.28, endPct: 0.50, title: { gu: 'વાનસ્પતિક વૃદ્ધિ', hi: 'वानस्पतिक बढ़वार', en: 'Vegetative Growth' } },
  { order: 7, startPct: 0.50, endPct: 0.68, title: { gu: 'ફૂલ અવસ્થા', hi: 'फूल अवस्था', en: 'Flowering' } },
  { order: 8, startPct: 0.68, endPct: 0.86, title: { gu: 'ફળ / દાણા વિકાસ', hi: 'फल / दाना विकास', en: 'Fruit / Grain Development' } },
  { order: 9, startPct: 0.86, endPct: 0.95, title: { gu: 'પરિપક્વતા તબક્કો', hi: 'परिपक्वता चरण', en: 'Maturity' } },
  { order: 10, startPct: 0.95, endPct: 1, title: { gu: 'કાપણી / લણણી', hi: 'कटाई / तुड़ाई', en: 'Harvesting' } }
];

export const PLANT_FOCUS_PROFILES: Record<string, PlantFocusProfile> = {
  cotton: {
    key: 'cotton',
    defaultCycleDays: 150,
    name: { gu: 'કપાસ', hi: 'कपास', en: 'Cotton' },
    dailyFocus: {
      early: { gu: 'અંકુર અને કુમળા પાન પર ચૂસિયાં જીવાત અને ભેજ તપાસો.', hi: 'अंकुर और कोमल पत्तियों पर रस चूसक कीट व नमी जाँचें।', en: 'Check seedlings for moisture balance and early sucking pests.' },
      vegetative: { gu: 'પાનની નીચે સફેદ માખી, મોલો અને લીલી ઇયળ માટે તપાસ કરો.', hi: 'पत्तियों के नीचे सफ़ेद मक्खी, माहू और इल्ली की जाँच करें।', en: 'Inspect undersides of cotton leaves for whitefly, aphids, and bollworm eggs.' },
      flowering: { gu: 'ભમરી/ફૂલ ખરવા ન દેવા જમીનમાં પૂરતો ભેજ અને ગુલાબી ઇયળ ટ્રેપ તપાસો.', hi: 'कली/फूल झड़ने से बचाने हेतु नमी व गुलाबी सुंडी फेरोमोन ट्रैप जाँचें।', en: 'Check pheromone traps for pink bollworm and keep steady soil moisture during flowering.' },
      maturity: { gu: 'ખૂલેલા સૂકા જીંડવાની સ્વચ્છ વીણી અને ભેજમુક્ત સંગ્રહની તૈયારી કરો.', hi: 'सूखे खिले टिंडों की साफ़ चुनाई और सुरक्षित भंडारण की तैयारी करें।', en: 'Prepare for clean dry cotton picking and keep harvested lint dry.' }
    }
  },
  groundnut: {
    key: 'groundnut',
    defaultCycleDays: 110,
    name: { gu: 'મગફળી', hi: 'मूँगफली', en: 'Groundnut' },
    dailyFocus: {
      early: { gu: 'જમીન પોચી અને હળવા ભેજવાળી રાખો જેથી અંકુરણ સરખું થાય.', hi: 'मिट्टी भुरभुरी व हल्की नम रखें ताकि अंकुरण समान हो।', en: 'Keep soil loose and gently moist for uniform groundnut emergence.' },
      vegetative: { gu: 'નીંદામણ દૂર કરો અને પાન પર ટીક્કા રોગના ટપકા તપાસો.', hi: 'निराई करें और पत्तियों पर टिक्का रोग के धब्बे जाँचें।', en: 'Keep field weed-free and check lower leaves for tikka spot lesions.' },
      flowering: { gu: 'સૂયા જમીનમાં સરળતાથી ઉતરે તે માટે માટી પોચી રાખો અને જિપ્સમ તપાસો.', hi: 'सूइयाँ आसानी से ज़मीन में जाएँ इसलिए मिट्टी भुरभुरी रखें और कैल्शियम जाँचें।', en: 'Maintain soft topsoil for pegging and verify calcium/gypsum schedule.' },
      maturity: { gu: 'અંદરના દાણા તપાસી પાકેલી સીંગ ઉપાડવાની તૈયારી કરો.', hi: 'दाने की पकाई जाँचकर खुदाई की तैयारी करें।', en: 'Check pod maturity ratio before stopping irrigation and lifting.' }
    }
  },
  wheat: {
    key: 'wheat',
    defaultCycleDays: 120,
    name: { gu: 'ઘઉં', hi: 'गेहूँ', en: 'Wheat' },
    dailyFocus: {
      early: { gu: '20–21 દિવસે તાજ મૂળ (CRI) પિયત માટે ખેતરની તૈયારી તપાસો.', hi: '20–21 दिन पर ताज जड़ (CRI) सिंचाई की तैयारी जाँचें।', en: 'Check crown-root initiation moisture around 20–21 days.' },
      vegetative: { gu: 'ફૂટની સંખ્યા અને નાઇટ્રોજન હપ્તાનું સંતુલન તપાસો.', hi: 'कल्लों की बढ़वार और संतुलित नाइट्रोजन किस्त की जाँच करें।', en: 'Monitor tillering density and avoid excess nitrogen.' },
      flowering: { gu: 'ડૂંડા પર મોલોમશી કે પાન પર ગેરુના પીળા-ભૂરા ડાઘ તપાસો.', hi: 'बालियों पर माहू और पत्तियों पर रतुआ के धब्बे देखें।', en: 'Scout heads for aphids and leaves for yellow/brown rust.' },
      maturity: { gu: 'કાપણી પહેલાં પિયત બંધ કરો અને દાણામાં ભેજ તપાસો.', hi: 'कटाई से पहले सिंचाई बंद करें और दाने की नमी जाँचें।', en: 'Stop irrigation 15 days pre-harvest and check grain hardness.' }
    }
  },
  rice: {
    key: 'rice',
    defaultCycleDays: 120,
    name: { gu: 'ડાંગર (ચોખા)', hi: 'धान (चावल)', en: 'Rice' },
    dailyFocus: {
      early: { gu: 'છોડના થડ પાસે 2–3 સે.મી. છીછરું પાણી જાળવો.', hi: 'पौध के पास 2–3 सेमी हल्का पानी बनाए रखें।', en: 'Keep shallow water depth around newly established rice seedlings.' },
      vegetative: { gu: 'પાન વાળનાર ઇયળ અને મચ્છી માટે પાળીઓ તપાસો.', hi: 'पत्ती लपेटक व फुदका की जाँच के लिए मेड़ साफ़ रखें।', en: 'Inspect leaf tips and tillers for stem borer or brown planthopper.' },
      flowering: { gu: 'કંટી નીકળતી વખતે પાણીની અછત ન રહે અને રોગના ડાઘ ન હોય તે જુઓ.', hi: 'बाली निकलते समय नमी बनाए रखें और झुलसा रोग की जाँच करें।', en: 'Maintain steady field water during panicle flowering and watch for blast spots.' },
      maturity: { gu: 'લણણીના 10–15 દિવસ પહેલાં ખેતરમાંથી વધારાનું પાણી કાઢો.', hi: 'कटाई से 10–15 दिन पहले खेत से अतिरिक्त पानी निकाल दें।', en: 'Drain field water 10–15 days ahead of harvesting.' }
    }
  },
  tomato: {
    key: 'tomato',
    defaultCycleDays: 90,
    name: { gu: 'ટામેટા', hi: 'टमाटर', en: 'Tomato' },
    dailyFocus: {
      early: { gu: 'રોપણી પછી છોડ સીધા રહે અને ભેજ જળવાય તે તપાસો.', hi: 'रोपाई के बाद पौधे सीधे रहें और हल्की नमी बनी रहे।', en: 'Check transplanted tomato seedlings for damping-off and steady moisture.' },
      vegetative: { gu: 'નીચેના પીળા કે ડાઘવાળા પાન તપાસો (Early Blight) અને સફેદ માખી નિયંત્રણ જુઓ.', hi: 'निचली पत्तियों पर झुलसा के धब्बे और सफ़ेद मक्खी की जाँच करें।', en: 'Inspect lower leaves for early blight spots and monitor whitefly curl.' },
      flowering: { gu: 'ફૂલ ખરતા અટકાવવા નિયમિત ભેજ જાળવો અને ફળ કોરી ખાનાર ઇયળ તપાસો.', hi: 'फूल झड़ना रोकने हेतु नियमित नमी रखें और फल छेदक देखें।', en: 'Keep uniform irrigation to prevent blossom drop and scout fruit borer.' },
      maturity: { gu: 'સવાર કે સાંજ ઠંડકમાં પાકેલા ટામેટા તોડી ગ્રેડિંગ કરો.', hi: 'सुबह या शाम की ठंडक में पके टमाटर तोड़कर ग्रेडिंग करें।', en: 'Pick ripe tomatoes in cool morning hours and grade for mandi.' }
    }
  },
  potato: {
    key: 'potato',
    defaultCycleDays: 90,
    name: { gu: 'બટાકા', hi: 'आलू', en: 'Potato' },
    dailyFocus: {
      early: { gu: 'પાળામાં ભેજ એકસરખો રાખો પરંતુ પાણી ભરાઈ ન રહેવા દો.', hi: 'मेड़ों में समान नमी रखें, जलभराव न होने दें।', en: 'Maintain uniform ridge moisture without waterlogging.' },
      vegetative: { gu: '25–30 દિવસે પાળા ચઢાવવાનું આયોજન અને પાન પર ઝાળ (Blight) તપાસ.', hi: '25–30 दिन पर मिट्टी चढ़ाने और पत्तियों पर झुलसा की जाँच।', en: 'Plan earthing-up around day 25–30 and scout leaves for blight.' },
      flowering: { gu: 'જમીનમાં તિરાડ પડે તો બટાકા ઢાંકી દો અને ઠંડી-ધુમ્મસમાં ઝાળ તપાસો.', hi: 'दरार दिखने पर कंद मिट्टी से ढकें और कोहरे में झुलसा जाँचें।', en: 'Cover exposed tubers and monitor foliage closely in humid fog.' },
      maturity: { gu: 'ખોદકામના 10–12 દિવસ પહેલાં પાણી બંધ કરો જેથી છાલ મજબૂત થાય.', hi: 'खुदाई से 10–12 दिन पहले पानी बंद कर दें ताकि छिलका पक्का हो।', en: 'Stop irrigation 10–12 days before digging for firm skin set.' }
    }
  },
  onion: {
    key: 'onion',
    defaultCycleDays: 115,
    name: { gu: 'ડુંગળી', hi: 'प्याज', en: 'Onion' },
    dailyFocus: {
      early: { gu: 'રોપણી પછી હળવું પિયત અને થ્રીપ્સ (ચૂસિયાં) માટે પાન તપાસો.', hi: 'रोपाई के बाद हल्की सिंचाई और थ्रिप्स के लिए पत्तियाँ जाँचें।', en: 'Keep shallow roots moist and check leaf tips for thrips.' },
      vegetative: { gu: 'સલ્ફર યુક્ત સંતુલિત ખાતર અને જાંબલી ડાઘ (Purple Blotch) તપાસો.', hi: 'सल्फ़र व पत्तियों पर बैंगनी धब्बा (पर्पल ब्लॉच) जाँचें।', en: 'Check leaves for purple blotch and maintain weeding.' },
      flowering: { gu: 'ગાંઠ બંધાતી વખતે હળવું પિયત આપો; વધુ પાણીથી સડો થઈ શકે.', hi: 'कंद बनते समय हल्की सिंचाई दें; अधिक पानी से सड़न हो सकती है।', en: 'Give light irrigation during bulking; avoid heavy flooding.' },
      maturity: { gu: '50–70% ડોક નમી જાય ત્યારે પાણી બંધ કરી ક્યુરિંગ માટે તૈયાર કરો.', hi: '50–70% गर्दन झुकने पर सिंचाई बंद करें और सुखाने की तैयारी करें।', en: 'Stop irrigation when necks soften and cure bulbs in shade.' }
    }
  },
  chilli: {
    key: 'chilli',
    defaultCycleDays: 130,
    name: { gu: 'મરચા', hi: 'मिर्च', en: 'Chilli' },
    dailyFocus: {
      early: { gu: 'રોપણી પછી ભેજ અને વાયરસ ફેલાવતા જીવાતથી રક્ષણ રાખો.', hi: 'रोपाई के बाद नमी और पत्ती मरोड़ कीट से सुरक्षा रखें।', en: 'Protect young chilli seedlings from thrips and mites.' },
      vegetative: { gu: 'પાન ઉપર કે નીચે વળી જતા (કોકડવા) હોય તો થ્રીપ્સ/કથીરી તપાસો.', hi: 'पत्ते ऊपर या नीचे मुड़ रहे हों तो थ्रिप्स/माइट की जाँच करें।', en: 'Check upward curl (thrips) or downward curl (mites) on leaves.' },
      flowering: { gu: 'ફૂલ ખરતા અટકાવવા ભેજ જાળવો અને ફળ કોરી ખાનાર ઇયળ તપાસો.', hi: 'फूल झड़ना रोकने को नमी रखें और फल छेदक जाँचें।', en: 'Maintain steady watering and check pods for anthracnose/borer.' },
      maturity: { gu: 'વીણી પહેલાં દવાનો સલામત સમય પૂરો કરી તાજા મરચા તોડો.', hi: 'तुड़ाई से पहले दवा प्रतीक्षा समय पूरा होने पर मिर्च तोड़ें।', en: 'Verify spray waiting interval before each harvest picking.' }
    }
  },
  brinjal: {
    key: 'brinjal',
    defaultCycleDays: 120,
    name: { gu: 'રીંગણ', hi: 'बैंगन', en: 'Brinjal' },
    dailyFocus: {
      early: { gu: 'છોડના મૂળ પાસે ભેજ અને અંકુર સુકાતા હોય તો તપાસો.', hi: 'रोपाई के बाद जड़ के पास नमी और मुरझाना जाँचें।', en: 'Monitor soil moisture and bacterial wilt signs.' },
      vegetative: { gu: 'ડૂંખ કોરી ખાનાર ઇયળ (Shoot Borer) માટે નમી ગયેલી ડૂંખ કાપી દૂર કરો.', hi: 'तना छेदक से मुड़ी हुई कोमल टहनी को काटकर नष्ट करें।', en: 'Prune and destroy wilted shoots caused by shoot borer.' },
      flowering: { gu: 'ફળ કોરી ખાનાર ઇયળ માટે ફેરોમોન ટ્રેપ અને નીચે પડેલા ફળ દૂર કરો.', hi: 'फल छेदक हेतु फेरोमोन ट्रैप लगाएँ और खराब फल हटाएँ।', en: 'Check fruit borer pheromone traps and remove damaged fruits.' },
      maturity: { gu: 'રીંગણ કોમળ અને ચમકદાર હોય ત્યારે જ સમયસર વીણી કરો.', hi: 'बैंगन नरम व चमकदार होने पर समय से तुड़ाई करें।', en: 'Pick glossy tender fruits every 3–4 days.' }
    }
  },
  cumin: {
    key: 'cumin',
    defaultCycleDays: 105,
    name: { gu: 'જીરું', hi: 'जीरा', en: 'Cumin' },
    dailyFocus: {
      early: { gu: 'ખૂબ હળવું પિયત આપો; જમીન પર પોપડી ન બને તે જુઓ.', hi: 'बहुत हल्की सिंचाई दें; मिट्टी की पपड़ी न बनने दें।', en: 'Keep topsoil lightly moist for slow cumin germination.' },
      vegetative: { gu: 'વાદળછાયા વાતાવરણમાં પિયત ટાળો અને સુકારો તપાસો.', hi: 'बादल वाले मौसम में सिंचाई टालें और उखटा की जाँच करें।', en: 'Avoid watering on cloudy days and scout for wilt.' },
      flowering: { gu: 'કાળીયો (ચરમી/Blight), ભૂકી છારો અને મોલોમશીની ખાસ દેખરેખ રાખો.', hi: 'झुलसा (कालियो), चूर्णिल आसिता और माहू की रोज़ाना जाँच करें।', en: 'Inspect umbels daily for blight, powdery mildew, and aphids.' },
      maturity: { gu: 'લણણી પહેલાં રસાયણ મુક્ત રાખો અને વહેલી સવારે કાપણી કરો.', hi: 'कटाई से पहले रसायन मुक्त रखें और सुबह जल्दी कटाई करें।', en: 'Keep spray-free pre-harvest and cut early morning to prevent shattering.' }
    }
  },
  mango: {
    key: 'mango',
    defaultCycleDays: 160,
    name: { gu: 'કેરી (આંબો)', hi: 'आम', en: 'Mango' },
    dailyFocus: {
      early: { gu: 'થાળા સાફ રાખો અને માટીમાં સેન્દ્રિય ખાતર-ભેજ તપાસો.', hi: 'थाला साफ़ रखें और जैविक खाद व नमी की जाँच करें।', en: 'Keep tree basins clean and check root-zone moisture.' },
      vegetative: { gu: 'નવી કૂંપળો પર ભૂકી છારો કે મધિયો (Hopper) તપાસો.', hi: 'नई पत्तियों पर चूर्णिल आसिता और मधुआ कीट जाँचें।', en: 'Scout tender flush for hoppers and leaf webbing.' },
      flowering: { gu: 'મોર ખીલેલો હોય ત્યારે બિનજરૂરી છંટકાવ ટાળો જેથી મધમાખી બચી શકે.', hi: 'बौर खिले होने पर अनावश्यक छिड़काव से बचें ताकि मधुमक्खियाँ बची रहें।', en: 'Avoid harsh sprays at full bloom to protect pollinators; watch powdery mildew.' },
      maturity: { gu: 'ખૂબ પવનમાં ફળ ખરતા અટકાવવા ભેજ જાળવો અને ડીંટા સાથે કેરી ઉતારો.', hi: 'फल झड़ने से रोकने हेतु संतुलित नमी रखें और डंठल सहित तुड़ाई करें।', en: 'Maintain light moisture against fruit drop and harvest with pedicel attached.' }
    }
  },
  banana: {
    key: 'banana',
    defaultCycleDays: 300,
    name: { gu: 'કેળા', hi: 'केला', en: 'Banana' },
    dailyFocus: {
      early: { gu: 'ટપક સિંચાઈ તપાસો અને વધારાના પીલા દૂર કરો.', hi: 'ड्रिप सिंचाई जाँचें और अनावश्यक कल्ले (सकर्स) हटाएँ।', en: 'Check drip emitters and remove unwanted side suckers.' },
      vegetative: { gu: 'પાન પર સીગાટોકાના પીળા-ભૂરા ડાઘ અને પોટાશ જરૂરિયાત તપાસો.', hi: 'पत्तियों पर सिगाटोका धब्बे और पोटाश आवश्यकता की जाँच करें।', en: 'Scout leaves for Sigatoka spots and follow fertigation schedule.' },
      flowering: { gu: 'લૂમના વજનથી છોડ નમી ન પડે તે માટે ટેકો (Propping) આપો.', hi: 'घौद के वज़न से पौधा न गिरे इसलिए सहारा (प्रॉपिंग) लगाएँ।', en: 'Provide bamboo/rope propping support as bunches emerge.' },
      maturity: { gu: 'લૂમની ધાર ગોળ થાય ત્યારે કાપીને કાળજીપૂર્વક પેકિંગ કરો.', hi: 'फल की धारियाँ गोल होने पर घौद काटकर सावधानी से पैक करें।', en: 'Harvest bunches once ridges fill out and handle gently.' }
    }
  },
  papaya: {
    key: 'papaya',
    defaultCycleDays: 240,
    name: { gu: 'પપૈયા', hi: 'पपीता', en: 'Papaya' },
    dailyFocus: {
      early: { gu: 'થડ પાસે પાણી ભરાઈ ન રહે (Collar Rot અટકાવવા) તેનું ખાસ ધ્યાન રાખો.', hi: 'तने के पास पानी जमा न होने दें ताकि जड़ गलन न हो।', en: 'Never let water stand against the papaya collar to prevent rot.' },
      vegetative: { gu: 'પાન પર મોઝેક/કોકડવા વાયરસ કે મીલીબગ તપાસો.', hi: 'पत्तियों पर मोज़ेक वायरस या मिलीबग की जाँच करें।', en: 'Check crown leaves for ring-spot mosaic and mealybugs.' },
      flowering: { gu: 'ફળ બેસતી વખતે બોરોન-પોટાશ સંતુલન અને ભેજ તપાસો.', hi: 'फल बनते समय बोरॉन-पोटाश संतुलन और नमी जाँचें।', en: 'Keep steady drip moisture and check micronutrient balance.' },
      maturity: { gu: 'ફળ પર હળવો પીળો રંગ દેખાય ત્યારે કાળજીથી તોડી લો.', hi: 'फल पर हल्का पीला रंग दिखने पर सावधानी से तोड़ें।', en: 'Harvest fruits at first yellow stripe without bruising skin.' }
    }
  },
  other: {
    key: 'other',
    defaultCycleDays: 90,
    name: { gu: 'અન્ય પાક / છોડ', hi: 'अन्य फसल / पौधा', en: 'Other Plant / Crop' },
    dailyFocus: {
      early: { gu: 'જમીનમાં હળવો ભેજ અને સરખું અંકુરણ તપાસો.', hi: 'मिट्टी में हल्की नमी और समान अंकुरण जाँचें।', en: 'Check topsoil moisture and even germination.' },
      vegetative: { gu: 'નીંદામણ દૂર કરો અને પાન પર જીવાત તપાસો.', hi: 'निराई करें और पत्तियों पर कीट जाँचें।', en: 'Keep weeds clear and inspect leaves for pests.' },
      flowering: { gu: 'ફૂલ સમયે પાણીની અછત ન પડવા દો.', hi: 'फूल आने पर पानी की कमी न होने दें।', en: 'Maintain steady moisture during flowering.' },
      maturity: { gu: 'લણણી પહેલાં રાહ જોવાનો સમય પૂરો કરી કાપણી કરો.', hi: 'कटाई से पहले प्रतीक्षा अवधि पूरी कर कटाई करें।', en: 'Confirm readiness and harvest in dry weather.' }
    }
  }
};

export function findPlantFocusProfile(cropKeyOrName: string): PlantFocusProfile {
  const normalized = cropKeyOrName.trim().toLocaleLowerCase();
  const list = Object.values(PLANT_FOCUS_PROFILES);
  return list.find(p =>
    p.key === normalized
    || p.name.en.toLocaleLowerCase() === normalized
    || p.name.gu === cropKeyOrName.trim()
    || p.name.hi === cropKeyOrName.trim()
  ) ?? PLANT_FOCUS_PROFILES['other'];
}

export function buildPlantDailyNotification(
  plant: PlantRecord,
  lang: LanguageCode,
  weather: PlantWeatherDetail | null,
  readIds: string[],
  dateStr: string
): PlantNotificationItem {
  const profile = findPlantFocusProfile(plant.cropKey || plant.name);
  const age = Math.max(1, cropDayForDate(plant.sowingDate));
  const total = Math.max(15, plant.cycleDays || profile.defaultCycleDays);
  const progress = Math.min(1, age / total);
  const stage = STAGE_META.find(s => progress <= s.endPct) ?? STAGE_META[STAGE_META.length - 1];
  const focusKey = stage.order <= 4 ? 'early' : stage.order <= 6 ? 'vegetative' : stage.order <= 8 ? 'flowering' : 'maturity';
  const id = `${plant.id}:${dateStr}`;

  const weatherNote = weather
    ? (weather.rainProbability >= 50
      ? (lang === 'gu' ? `વરસાદની ${weather.rainProbability}% શક્યતા છે.` : lang === 'hi' ? `बारिश की ${weather.rainProbability}% संभावना है।` : `${weather.rainProbability}% rain chance today.`)
      : (lang === 'gu' ? `તાપમાન ${weather.temperature}°C, પવન ${weather.windSpeed} km/h.` : lang === 'hi' ? `तापमान ${weather.temperature}°C, हवा ${weather.windSpeed} km/h.` : `Temp ${weather.temperature}°C, wind ${weather.windSpeed} km/h.`))
    : '';

  const title = lang === 'gu'
    ? `${plant.name} · દિવસ ${age} (${stage.title.gu})`
    : lang === 'hi'
      ? `${plant.name} · दिन ${age} (${stage.title.hi})`
      : `${plant.name} · Day ${age} (${stage.title.en})`;

  const message = `${profile.dailyFocus[focusKey][lang]} ${weatherNote}`.trim();
  const category = stage.order <= 4 ? 'growth' : stage.order <= 6 ? 'pest' : stage.order <= 8 ? 'irrigation' : 'fertilizer';

  return {
    id,
    plantId: plant.id,
    plantName: plant.name,
    date: dateStr,
    category,
    title,
    message,
    read: readIds.includes(id)
  };
}
