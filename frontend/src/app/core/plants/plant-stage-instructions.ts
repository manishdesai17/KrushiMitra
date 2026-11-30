import type { LanguageCode } from '../i18n/language.service';
import type { PlantWeatherDetail } from '../weather/weather.service';
import type { ComputedPlantStage, PlantRecord } from './plant-journey.data';

export interface StageInstructionDetail {
  stageId: string;
  stageName: string;
  stageDescription: string;
  cropAgeText: string;
  expectedDuration: string;
  whatHappens: string;
  whatFarmerNeedsToDo: string;
  steps: string[];
  materialsAndTools: string;
  waterRequirements: string;
  nutrientGuidance: string;
  commonProblems: string;
  preventionMethods: string;
  imageCaption: string;
  healthySign: string;
  problemSign: string;
  precautions: string;
  nextStageInfo: string;
  voiceScript: string[];
}

export interface PlantWeatherAlert {
  kind: 'rain' | 'heat' | 'wind' | 'humidity' | 'safe';
  title: string;
  message: string;
  action: string;
}

interface CropAgronomySpecs {
  rowSpacing: string;
  seedSpacing: string;
  sowingDepth: string;
  suitableSoil: string;
  seedNote: { gu: string; hi: string; en: string };
  pollinationNote: { gu: string; hi: string; en: string };
  harvestSigns: { gu: string; hi: string; en: string };
  storageNote: { gu: string; hi: string; en: string };
}

const AGRONOMY_SPECS: Record<string, CropAgronomySpecs> = {
  tomato: {
    rowSpacing: '60–75 cm',
    seedSpacing: '45–60 cm (plant to plant)',
    sowingDepth: '1–1.5 cm (nursery) / 3–4 cm transplant',
    suitableSoil: 'Well-drained sandy loam to medium black (pH 6.0–7.0)',
    seedNote: {
      gu: 'વિશ્વસનીય KVK/કૃષિ યુનિવર્સિટી પ્રમાણિત જાત અને રોગમુક્ત તંદુરસ્ત ધરુ પસંદ કરો.',
      hi: 'कृषि विश्वविद्यालय / KVK प्रमाणित किस्म व रोगमुक्त स्वस्थ पौध चुनें।',
      en: 'Select SAU/KVK recommended wilt-tolerant hybrid or certified nursery seedlings.'
    },
    pollinationNote: {
      gu: 'સવારના સમયે હળવો પવન અને મધમાખી ફૂલ ફળમાં ફેરવવામાં મદદ કરે છે; ફૂલ સમયે હળવો ભેજ રાખો.',
      hi: 'सुबह की हल्की हवा और मधुमक्खियाँ परागण में मदद करती हैं; फूल समय नमी बनाए रखें।',
      en: 'Morning breeze and pollinators support fruit set; avoid moisture stress or harsh sprays at bloom.'
    },
    harvestSigns: {
      gu: 'ફળ પર પીળો-લાલ રંગ (color break / ripe stage) દેખાય ત્યારે ડીંટા સાથે વીણી કરો.',
      hi: 'फल पर पीला-लाल रंग आते ही डंठल सहित तुड़ाई शुरू करें।',
      en: 'Harvest at breaker to firm-red stage depending on local or distant mandi distance.'
    },
    storageNote: {
      gu: 'છાંયડામાં ક્રેટમાં ગ્રેડિંગ કરો; કાપેલા કે સડેલા ફળ અલગ રાખો.',
      hi: 'छाया में क्रेट में ग्रेडिंग करें; कटे-गले फल अलग कर दें।',
      en: 'Grade in shade into ventilated crates and separate bruised fruits immediately.'
    }
  },
  wheat: {
    rowSpacing: '20–22.5 cm',
    seedSpacing: 'Continuous drilling in lines',
    sowingDepth: '4–5 cm in moist furrow',
    suitableSoil: 'Loam to clay loam with good drainage (pH 6.5–7.5)',
    seedNote: {
      gu: 'GW 496 / LOK-1 / GW 451 જેવી વિસ્તાર મુજબની પ્રમાણિત જાત અને ભારે તંદુરસ્ત દાણા પસંદ કરો.',
      hi: 'क्षेत्र के अनुसार प्रमाणित गेहूँ किस्म व साफ़-सुथरे भारी दाने चुनें।',
      en: 'Choose region-recommended certified wheat seed free of weed seeds and shriveled grain.'
    },
    pollinationNote: {
      gu: 'ઘઉં સ્વ-પરાગિત પાક છે; કંટી નીકળતી વખતે તાપમાન વધારે હોય તો જમીનમાં ભેજ જાળવો.',
      hi: 'गेहूँ स्व-परागित फसल है; बाली निकलते समय नमी बनाए रखें।',
      en: 'Wheat is largely self-pollinating; avoid moisture stress at ear emergence and milking.'
    },
    harvestSigns: {
      gu: 'છોડ અને ડૂંડા સોનેરી-પીળા થઈ જાય અને દાણો દાંત નીચે કડક લાગે ત્યારે કાપણી કરો.',
      hi: 'बालियाँ सुनहरी होने और दाना सख्त होने पर कटाई करें।',
      en: 'Stems and ears turn golden straw-yellow and grain becomes hard to dent.'
    },
    storageNote: {
      gu: 'દાણાને 10–12% થી ઓછા ભેજ સુધી સૂકવીને સ્વચ્છ સૂકા કોઠાર/બોરીમાં ભરો.',
      hi: 'दाने को 10–12% से कम नमी तक सुखाकर साफ़ सूखे स्थान में रखें।',
      en: 'Dry grain below 10–12% moisture and store in clean, pest-protected bins.'
    }
  },
  cotton: {
    rowSpacing: '90–120 cm',
    seedSpacing: '45–60 cm',
    sowingDepth: '3–5 cm',
    suitableSoil: 'Deep black cotton soil (Regur) with drainage (pH 6.0–8.0)',
    seedNote: {
      gu: 'વિસ્તાર મુજબની પ્રમાણિત બીજ થેલી, બેચ નંબર અને અંકુરણ ટકાવારી તપાસીને જ બીજ લો.',
      hi: 'प्रमाणित बीज बैग, बैच नंबर व अंकुरण प्रतिशत जाँचकर ही बीज लें।',
      en: 'Use certified seeds from authorized dealers after checking germination % and refugia packet.'
    },
    pollinationNote: {
      gu: 'ભમરી અને પીળા ફૂલના તબક્કે મધમાખીને બચાવવા જરૂર વગરનો છંટકાવ ટાળો.',
      hi: 'कली और फूल अवस्था में मधुमक्खियों की सुरक्षा हेतु अनावश्यक छिड़काव से बचें।',
      en: 'Flowers open in morning; avoid unwarranted chemical sprays to protect beneficial insects.'
    },
    harvestSigns: {
      gu: 'જીંડવા પૂર્ણ રીતે ખૂલીને સૂકો સફેદ કપાસ બહાર આવે ત્યારે જ વીણી કરો.',
      hi: 'टिंडे पूरी तरह खिलकर सूखी रूई दिखने पर ही साफ़ चुनाई करें।',
      en: 'Pick only fully burst, dry open bolls after morning dew evaporates.'
    },
    storageNote: {
      gu: 'સૂકા પાંદડા/કચરા વગર અલગ ગ્રેડમાં સૂકા કાપડના થેલામાં ભરી ભેજથી બચાવો.',
      hi: 'सूखे पत्तों व कचरे से बचाकर साफ़ सूखे स्थान पर अलग ग्रेड में रखें।',
      en: 'Keep picked kapas dry, contamination-free, and separate first and late pickings.'
    }
  },
  onion: {
    rowSpacing: '15 cm',
    seedSpacing: '10 cm',
    sowingDepth: '2–2.5 cm (seedling root crown level)',
    suitableSoil: 'Friable sandy loam rich in organic matter (pH 6.0–7.2)',
    seedNote: {
      gu: 'તાજા સંગ્રહ ક્ષમતા વાળી જાત (લાલ/સફેદ) ના નવા બીજ અને 6–7 અઠવાડિયાના તંદુરસ્ત ધરુ લો.',
      hi: 'अच्छी भंडारण क्षमता वाली किस्म के ताज़ा बीज व 6–7 सप्ताह की स्वस्थ पौध चुनें।',
      en: 'Use fresh seed (< 1 year old) and healthy 6–7 week pencil-thick seedlings.'
    },
    pollinationNote: {
      gu: 'કંદ ઉત્પાદન માટે પરાગનયનની જરૂર નથી; પૂરતા પાન અને સલ્ફર પોષણથી ગાંઠ મોટી થાય છે.',
      hi: 'कंद फसल हेतु पत्ती स्वास्थ्य और संतुलित पोषण से कंद का आकार बढ़ता है।',
      en: 'Bulb growth relies on healthy tubular foliage and steady light irrigation (stop before neck fall).'
    },
    harvestSigns: {
      gu: '50–70% પાકની ડોક કુદરતી રીતે નમી જાય અને ઉપરના પાન પીળા પડે ત્યારે ઉપાડો.',
      hi: '50–70% पौधों की गर्दन झुकने और पत्तियाँ पीली पड़ने पर खुदाई करें।',
      en: 'Harvest when 50–70% tops fall naturally and outer skins turn dry.'
    },
    storageNote: {
      gu: 'છાંયડામાં 7–10 દિવસ ક્યુરિંગ કરી ડોક 2.5 સે.મી. રાખી હવા-ઉજાસવાળા માળામાં રાખો.',
      hi: 'छाया में 7–10 दिन सुखाकर हवादार भंडार में रखें।',
      en: 'Cure bulbs in shade for 7–10 days, trim necks leaving 2–2.5 cm, and store in ventilated racks.'
    }
  },
  default: {
    rowSpacing: 'Crop-specific row spacing (check SAU/KVK guide)',
    seedSpacing: 'Crop-specific plant spacing',
    sowingDepth: '2–4 cm (or transplant root level)',
    suitableSoil: 'Well-drained fertile soil with organic matter',
    seedNote: {
      gu: 'પ્રમાણિત બીજ, સમાપ્તિ તારીખ અને સ્થાનિક કૃષિ કેન્દ્રની જાત ભલામણ તપાસો.',
      hi: 'प्रमाणित बीज, वैधता तिथि व स्थानीय KVK/कृषि केंद्र की अनुशंसा जाँचें।',
      en: 'Verify seed certification tag, germination rate, and local KVK/SAU variety advice.'
    },
    pollinationNote: {
      gu: 'ફૂલ અવસ્થામાં મધમાખી અને પરાગનયન મદદરૂપ હોય છે; ગરમીમાં પાણીની અછત ન પડવા દો.',
      hi: 'फूल अवस्था में परागण हेतु मित्र कीटों की रक्षा करें व नमी बनाए रखें।',
      en: 'Protect pollinators and avoid water stress during peak flowering.'
    },
    harvestSigns: {
      gu: 'પાકના કુદરતી રંગ, કદ અને ભેજ ઘટવાના સંકેતો દેખાય ત્યારે કાપણી કરો.',
      hi: 'फसल के पके रंग, आकार व सूखने के लक्षण दिखने पर कटाई करें।',
      en: 'Confirm crop-specific physiological maturity signs before harvesting.'
    },
    storageNote: {
      gu: 'સૂકા હવામાનમાં કાપણી કરીને સ્વચ્છ ગ્રેડિંગ અને ભેજમુક્ત સંગ્રહ કરો.',
      hi: 'शुष्क मौसम में कटाई कर साफ़ ग्रेडिंग व नमी रहित भंडारण करें।',
      en: 'Dry, grade cleanly, and store away from moisture and storage pests.'
    }
  }
};

function resolveSpecs(cropKey: string): CropAgronomySpecs {
  return AGRONOMY_SPECS[cropKey] ?? AGRONOMY_SPECS['default'];
}

export function getStageInstructionDetail(
  plant: PlantRecord,
  stage: ComputedPlantStage,
  nextStage: ComputedPlantStage | null,
  lang: LanguageCode
): StageInstructionDetail {
  const specs = resolveSpecs(plant.cropKey);
  const soil = plant.soilType || specs.suitableSoil;
  const irr = plant.irrigationType || (lang === 'gu' ? 'તમારી પિયત વ્યવસ્થા' : lang === 'hi' ? 'आपकी सिंचाई प्रणाली' : 'your irrigation system');
  const stageTitle = stage.title[lang];
  const stageDesc = stage.description[lang];

  const cropAgeText = lang === 'gu'
    ? `દિવસ ${stage.status === 'current' ? stage.startDay : stage.startDay}–${stage.endDay} / કુલ ${plant.cycleDays} દિવસ`
    : lang === 'hi'
      ? `दिन ${stage.startDay}–${stage.endDay} / कुल ${plant.cycleDays} दिन`
      : `Days ${stage.startDay}–${stage.endDay} of ${plant.cycleDays}-day cycle`;

  const expectedDuration = `${lang === 'gu' ? 'દિવસ' : lang === 'hi' ? 'दिन' : 'Day'} ${stage.startDay}–${stage.endDay} (${stage.startDate} → ${stage.endDate})`;

  const nextStageInfo = nextStage
    ? (lang === 'gu'
      ? `આગળનો તબક્કો: ${nextStage.title.gu} (દિવસ ${nextStage.startDay} થી, ${nextStage.startDate})`
      : lang === 'hi'
        ? `अगला चरण: ${nextStage.title.hi} (दिन ${nextStage.startDay} से, ${nextStage.startDate})`
        : `Next Stage: ${nextStage.title.en} (starts Day ${nextStage.startDay}, ${nextStage.startDate})`)
    : (lang === 'gu'
      ? 'આ અંતિમ લણણી અને સંગ્રહનો તબક્કો છે.'
      : lang === 'hi'
        ? 'यह अंतिम कटाई व भंडारण का चरण है।'
        : 'Final harvesting and post-harvest storage stage.');

  const detailByStage = buildStageBody(plant, stage.id, specs, soil, irr, lang);

  const greeting = lang === 'gu'
    ? `નમસ્તે ખેડૂત મિત્ર, આજે આપણે ${plant.name} ના ${stageTitle} તબક્કાની સંપૂર્ણ માહિતી જાણીશું.`
    : lang === 'hi'
      ? `नमस्ते किसान मित्र, आज हम ${plant.name} के ${stageTitle} चरण की पूरी जानकारी जानेंगे।`
      : `Hello farmer friend, today we will learn the ${stageTitle} stage for ${plant.name}.`;

  const voiceScript = [
    greeting,
    stageDesc,
    detailByStage.whatHappens,
    ...detailByStage.steps,
    detailByStage.waterRequirements,
    detailByStage.precautions
  ];

  return {
    stageId: stage.id,
    stageName: stageTitle,
    stageDescription: stageDesc,
    cropAgeText,
    expectedDuration,
    ...detailByStage,
    nextStageInfo,
    voiceScript
  };
}

function buildStageBody(
  plant: PlantRecord,
  stageId: string,
  specs: CropAgronomySpecs,
  soil: string,
  irr: string,
  lang: LanguageCode
): Omit<StageInstructionDetail, 'stageId' | 'stageName' | 'stageDescription' | 'cropAgeText' | 'expectedDuration' | 'nextStageInfo' | 'voiceScript'> {
  const gu = lang === 'gu';
  const hi = lang === 'hi';

  switch (stageId) {
    case 'land_prep':
      return {
        whatHappens: gu
          ? `ખેતરની માટી ${plant.name} ના મૂળ માટે પોચી, સમતળ અને નીંદામણ-મુક્ત બનાવવામાં આવે છે.`
          : hi
            ? `खेत की मिट्टी को ${plant.name} की जड़ों के लिए भुरभुरी, समतल और खरपतवार-रहित बनाया जाता है।`
            : `Field soil (${soil}) is loosened, levelled, and cleaned so roots establish evenly.`,
        whatFarmerNeedsToDo: gu
          ? `જૂના પાકના અવશેષ દૂર કરો, ઊંડી ખેડ કરી ખેતર સમતળ કરો અને પાણી નિકાલની વ્યવસ્થા બનાવો.`
          : hi
            ? `पिछली फसल के अवशेष हटाएँ, गहरी जुताई कर समतलीकरण करें और जल निकास तैयार करें।`
            : `Clear previous crop residue, plough well, level beds/ridges, and verify drainage.`,
        steps: gu ? [
          '1. ખેતરમાંથી જૂના પાકના સૂકા ડાળખા અને પ્લાસ્ટિક/કચરો સાફ કરો.',
          '2. 15–20 સે.મી. ઊંડી ખેડ કરીને ઢેફાં ભાંગી જમીન ભુરભુરી બનાવો.',
          '3. માટી પરીક્ષણ (Soil Health Card) મુજબ સડેલું છાણિયું/કમ્પોસ્ટ ખાતર ભેળવો.',
          `4. ${irr} માટે યોગ્ય ક્યારા, પાળા અથવા ટપક લાઇન ગોઠવો.`
        ] : hi ? [
          '1. खेत से पुरानी फसल के अवशेष और खरपतवार साफ़ करें।',
          '2. गहरी जुताई कर मिट्टी को भुरभुरी और समतल बनाएँ।',
          '3. मिट्टी जाँच रिपोर्ट (Soil Health Card) के अनुसार सड़ी गोबर की खाद मिलाएँ।',
          `4. ${irr} के अनुसार क्यारी, मेड़ या ड्रिप लाइन तैयार करें।`
        ] : [
          '1. Remove old crop debris and perennial weeds from the field.',
          '2. Plough deeply and harrow soil to a fine, levelled tilth.',
          '3. Incorporate well-rotted compost/FYM guided by your Soil Health Card.',
          `4. Lay out drainage channels and prepare furrows or drip lines for ${irr}.`
        ],
        materialsAndTools: gu ? 'હળ/રોટાવેટર, પાવડો, સડેલું છાણિયું ખાતર, માટી પરીક્ષણ રિપોર્ટ.' : hi ? 'हल/रोटावेटर, फावड़ा, सड़ी गोबर खाद, मिट्टी जाँच रिपोर्ट।' : 'Plough/rotavator, leveler, well-rotted FYM/compost, Soil Health Card.',
        waterRequirements: gu ? 'વાવણી પહેલાં જમીનમાં પૂરતો ભેજ હોય તે તપાસો; પાણી ભરાતું અટકાવો.' : hi ? 'बुवाई से पहले हल्की नमी सुनिश्चित करें; जलभराव न होने दें।' : 'Ensure pre-sowing soil moisture without water stagnation.',
        nutrientGuidance: gu ? 'ચોક્કસ ખાતરની માત્રા માટે જમીન પરીક્ષણ (KVK/કૃષિ કેન્દ્ર) મુજબ જ પાયાનું ખાતર આપો.' : hi ? 'सही मात्रा हेतु अपनी मिट्टी जाँच रिपोर्ट और KVK सलाह के अनुसार आधार खाद दें।' : 'Apply basal nutrients strictly per Soil Health Card and local KVK recommendations.',
        commonProblems: gu ? 'જમીનમાં પોપડી, પાણી ભરાવું અથવા અગાઉના પાકની જમીનજન્ય ફૂગ.' : hi ? 'खेत में जलभराव, ढेले बनना या पिछली फसल के मिट्टी जनित रोग।' : 'Cloddy tilth, uneven slope causing waterlogging, or soil-borne carryover pests.',
        preventionMethods: gu ? 'ઉનાળુ ઊંડી ખેડ, યોગ્ય નિતાર અને પાકની ફેરબદલી કરો.' : hi ? 'गर्मियों में गहरी जुताई, उचित जल निकास और फसल चक्र अपनाएँ।' : 'Deep ploughing, proper levelling/drainage, and crop rotation.',
        imageCaption: gu ? 'ખેડેલી સમતળ જમીન અને પાયાના સેન્દ્રિય ખાતરની તૈયારી.' : hi ? 'जुताई किया हुआ समतल खेत व आधार जैविक तैयारी।' : 'Levelled, ploughed soil bed ready for sowing.',
        healthySign: gu ? 'પોચી, ભેજવાળી અને કચરા-મુક્ત સમતળ માટી.' : hi ? 'भुरभुरी, हल्की नम व साफ़ समतल मिट्टी।' : 'Crumbly, moist, weed-free levelled soil.',
        problemSign: gu ? 'કઠણ ઢેફાં અથવા ખાડામાં ભરાઈ રહેતું પાણી.' : hi ? 'कड़े ढेले या निचले हिस्सों में पानी भरना।' : 'Compacted crust or standing puddles in low patches.',
        precautions: gu ? 'કાચું/તાજું છાણિયું ખાતર ન વાપરો, તેનાથી ઊધઈ અને રોગ વધી શકે છે.' : hi ? 'कच्चा गोबर न डालें, इससे दीमक व फफूँद रोग बढ़ सकते हैं।' : 'Never apply uncomposted fresh manure; always use well-rotted compost.',
      };

    case 'seed_treatment':
      return {
        whatHappens: gu
          ? `${plant.name} માટે ઊંચી અંકુરણ શક્તિ ધરાવતા પ્રમાણિત બીજ પસંદ કરી ફૂગ અને જીવાતથી રક્ષણ આપવામાં આવે છે.`
          : hi
            ? `${plant.name} के लिए उच्च अंकुरण क्षमता वाले प्रमाणित बीज चुनकर रोग-कीट सुरक्षा दी जाती है।`
            : `Certified ${plant.name} seeds or seedlings are screened for vigor and given protective treatment.`,
        whatFarmerNeedsToDo: gu
          ? `${specs.seedNote.gu} બીજની ગેરંટી ટેગ, અંકુરણ તપાસ અને માવજત કરો.`
          : hi
            ? `${specs.seedNote.hi} बीज टैग, अंकुरण क्षमता व उपचार पूरा करें।`
            : `${specs.seedNote.en} Inspect seed quality and treat before sowing.`,
        steps: gu ? [
          `1. ${specs.seedNote.gu}`,
          '2. તૂટેલા, સડેલા કે નાના બીજ અલગ કાઢી લો; જરૂર હોય તો 50 બીજની કાગળમાં ઉગાવો તપાસ કરો.',
          `3. તમારા વિસ્તાર (${plant.landArea} ${plant.areaUnit}) મુજબ કૃષિ કેન્દ્ર/પેકેટ પર જણાવેલ જથ્થો તૈયાર રાખો.`,
          '4. સલામત બાયો-ફંગિસાઇડ (જેમ કે ટ્રાઇકોડર્મા) અથવા ભલામણ કરેલ માવજત છાંયડામાં સુકવી વાપરો.'
        ] : hi ? [
          `1. ${specs.seedNote.hi}`,
          '2. टूटे, हल्के या खराब बीज अलग निकाल दें।',
          `3. ${plant.landArea} ${plant.areaUnit} के लिए कृषि विभाग/पैकेट निर्देश अनुसार बीज मात्रा तैयार रखें।`,
          '4. छांव में जैविक/अनुशंसित बीज उपचार कर हल्का सुखाएँ।'
        ] : [
          `1. ${specs.seedNote.en}`,
          '2. Sort out cracked, discolored, or lightweight seeds.',
          `3. Calculate total seed needed for ${plant.landArea} ${plant.areaUnit} per local SAU/packet guide.`,
          '4. Apply bio-fungicide or KVK-recommended seed treatment in shade and dry before sowing.'
        ],
        materialsAndTools: gu ? 'પ્રમાણિત બીજ, બાયો/ભલામણ કરેલ માવજત, હાથમોજાં, છાંયડામાં સૂકવવા માટે પ્લાસ્ટિક શીટ.' : hi ? 'प्रमाणित बीज, बीज उपचार सामग्री, दस्ताने, सुखाने की शीट।' : 'Certified seeds/seedlings, protective gloves, shade drying sheet, bio/SAU seed treatment.',
        waterRequirements: gu ? 'માવજત પછી બીજને તડકામાં નહીં પરંતુ છાંયડામાં 20–30 મિનિટ સૂકવો.' : hi ? 'उपचार के बाद बीज को सीधी धूप में नहीं बल्कि छांव में सुखाएँ।' : 'Dry treated seeds gently in shade before planting.',
        nutrientGuidance: gu ? 'કઠોળ/તેલીબિયાં જેવા પાકમાં KVK માર્ગદર્શન મુજબ રાઇઝોબિયમ/PSB કલ્ચર વાપરી શકાય.' : hi ? 'अनुशंसित फसलों में KVK अनुसार राइज़ोबियम/PSB कल्चर का उपयोग करें।' : 'Use crop-appropriate biofertilizers (e.g., Rhizobium/PSB) per KVK instructions.',
        commonProblems: gu ? 'જૂના કે નબળા બીજથી અપૂરતો ઉગાવો અને કોલર રોટ રોગ.' : hi ? 'पुराने कमजोर बीज से कम अंकुरण और जड़ सड़न रोग।' : 'Low germination from old seeds or early collar/damping-off rot.',
        preventionMethods: gu ? 'માત્ર સીલબંધ પ્રમાણિત પેકેટ લો અને બિલ સાચવી રાખો; સૂકા ઠંડા સ્થળે સંગ્રહ કરો.' : hi ? 'सीलबंद प्रमाणित पैकेट लें, बिल संभालें व सूखे ठंडे स्थान में बीज रखें।' : 'Purchase sealed certified lots, retain bills, and store unused seed in cool dry airtight containers.',
        imageCaption: gu ? 'સ્વચ્છ પ્રમાણિત બીજ પસંદગી અને રક્ષણાત્મક બીજ માવજત.' : hi ? 'स्वस्थ प्रमाणित बीज चयन और बीज उपचार।' : 'Sorted healthy seeds receiving protective treatment.',
        healthySign: gu ? 'એકસરખા કદના, ચમકદાર અને કીટક-મુક્ત બીજ.' : hi ? 'समान आकार के चमकदार व कीट-मुक्त बीज।' : 'Plump, uniform, undamaged seeds with clean coat.',
        problemSign: gu ? 'ફૂગવાળા, કાણાવાળા કે ભેજવાળા બીજ.' : hi ? 'फफूँद लगे, छेद वाले या सीले हुए बीज।' : 'Moldy, insect-bored, or cracked seeds.',
        precautions: gu ? 'માવજત કરતી વખતે હાથમોજાં અને માસ્ક પહેરો; સારવાર કરેલા બીજ ખોરાક કે પશુચારામાં ન વાપરો.' : hi ? 'बीज उपचार में दस्ताने व मास्क पहनें; उपचारित बीज खाने या चारे में न दें।' : 'Wear gloves/mask during seed treatment; never feed treated seed to humans or livestock.',
      };

    case 'sowing':
      return {
        whatHappens: gu
          ? `યોગ્ય અંતરે અને ઊંડાઈએ ${plant.name} ના બીજ/રોપા (${plant.plantingMethod}) મૂકવામાં આવે છે.`
          : hi
            ? `${plant.name} के बीज/पौध को सही दूरी और गहराई पर (${plant.plantingMethod}) लगाया जाता है।`
            : `${plant.name} seeds or seedlings are planted via ${plant.plantingMethod} at recommended geometry.`,
        whatFarmerNeedsToDo: gu
          ? `ચાસ વચ્ચે ${specs.rowSpacing}, છોડ વચ્ચે ${specs.seedSpacing} અને ઊંડાઈ ${specs.sowingDepth} જાળવો.`
          : hi
            ? `कतार दूरी ${specs.rowSpacing}, पौध दूरी ${specs.seedSpacing} और गहराई ${specs.sowingDepth} रखें।`
            : `Maintain ${specs.rowSpacing} row spacing, ${specs.seedSpacing}, and ${specs.sowingDepth} depth.`,
        steps: gu ? [
          `1. હાર (ચાસ) વચ્ચે ${specs.rowSpacing} અને છોડ વચ્ચે ${specs.seedSpacing} અંતર રાખો.`,
          `2. બીજ/ધરુ ${specs.sowingDepth} ઊંડાઈએ મૂકો — વધુ ઊંડાઈથી અંકુરણ મોડું થાય છે.`,
          '3. વાવણી પછી હળવા હાથે માટી ઢાંકી દો અને ખાડા ખુલ્લા ન રહે તે જુઓ.',
          `4. વાવણી તરત જ હળવું પિયત (${irr}) આપો જેથી જમીન અને બીજનો સંપર્ક સારો થાય.`
        ] : hi ? [
          `1. कतार से कतार की दूरी ${specs.rowSpacing} और पौधे से पौधे की दूरी ${specs.seedSpacing} रखें।`,
          `2. बीज या पौध को ${specs.sowingDepth} गहराई पर बोएँ।`,
          '3. हल्की भुरभुरी मिट्टी से ढकें ताकि बीज हवा के संपर्क में न रहे।',
          `4. बुवाई/रोपाई के बाद ${irr} से हल्की सिंचाई दें।`
        ] : [
          `1. Mark rows at ${specs.rowSpacing} and space plants/seeds at ${specs.seedSpacing}.`,
          `2. Place seeds or seedlings carefully at ${specs.sowingDepth}.`,
          '3. Cover gently with moist friable soil for firm seed-to-soil contact.',
          `4. Give light post-planting watering (${irr}) without flooding.`
        ],
        materialsAndTools: gu ? 'માપદંડ/દોરી, ઓરણી કે રોપા ટ્રે, ખુરપી અને હળવું પિયત.' : hi ? 'माप डोरी, सीड ड्रिल या रोपाई ट्रे, खुरपी व हल्की सिंचाई।' : 'Measuring cord, seed drill/transplanter, trowel, light irrigation supply.',
        waterRequirements: gu ? 'ભારે પાણીને બદલે હળવું પિયત આપો જેથી બીજ ધોવાઈ ન જાય કે સડે નહીં.' : hi ? 'तेज़ बहाव से बचें; हल्की सिंचाई दें ताकि बीज बहें या सड़ें नहीं।' : 'Apply gentle, light irrigation so seeds are neither washed away nor waterlogged.',
        nutrientGuidance: gu ? 'રોપણી/વાવણી સમયે માત્ર પાયાનું સંતુલિત ખાતર મૂળથી સહેજ દૂર રાખો.' : hi ? 'बुवाई के समय केवल अनुशंसित आधार खाद बीज से थोड़ी दूरी पर रखें।' : 'Keep basal fertilizer slightly beside/below seed rather than touching bare seed.',
        commonProblems: gu ? 'ખૂબ ઊંડી વાવણી, ભેજની અછત અથવા ભારે પાણીથી જમીન પર પોપડી.' : hi ? 'अधिक गहराई पर बुवाई, नमी की कमी या भारी सिंचाई से पपड़ी जमना।' : 'Sowing too deep, dry seedbed, or heavy flooding forming crust.',
        preventionMethods: gu ? 'સવાર કે સાંજ ઠંડકમાં વાવણી/રોપણી કરો અને જમીનમાં વરાપ મુજબ ભેજ રાખો.' : hi ? 'सुबह या शाम की ठंडक में बुवाई/रोपाई करें और हल्की नमी रखें।' : 'Plant in cool morning or evening hours and maintain light uniform moisture.',
        imageCaption: gu ? `યોગ્ય હાર-અંતર અને ઊંડાઈ સાથે ${plant.name} ની વાવણી.` : hi ? `उचित कतार दूरी और गहराई के साथ ${plant.name} की बुवाई।` : `Uniform ${plant.name} spacing and sowing depth lines.`,
        healthySign: gu ? 'સરખા અંતરે, યોગ્ય ઊંડાઈએ રોપાયેલ અને સીધા ઊભા રોપા.' : hi ? 'समान दूरी, सही गहराई व सीधे खड़े पौधे।' : 'Evenly spaced rows covered gently with moist topsoil.',
        problemSign: gu ? 'ઉપર ખુલ્લા રહી ગયેલા બીજ કે ઝૂકી ગયેલા રોપા.' : hi ? 'ऊपर दिखते बीज या मुड़े-गिरे हुए पौधे।' : 'Exposed seeds on surface or slumped transplants.',
        precautions: gu ? 'રોપણીના છોડના નાજુક મૂળ ન તૂટે તેની ખાસ કાળજી રાખો.' : hi ? 'रोपाई में पौध की जड़ें मुड़ने या टूटने न दें।' : 'Do not bend or crush tender transplant roots during planting.',
      };

    case 'germination':
      return {
        whatHappens: gu ? 'બીજ ભેજ શોષી ફૂલે છે, પ્રાથમિક મૂળ નીચે જાય છે અને બે નાના અંકુર પાન બહાર આવે છે.' : hi ? 'बीज नमी सोखकर फूलते हैं, जड़ नीचे जाती है और नन्हे अंकुर बाहर आते हैं।' : 'Seeds imbibe water, push roots downward, and first cotyledon shoots break the surface.',
        whatFarmerNeedsToDo: gu ? 'રોજ ચાસ તપાસો, પોપડી હોય તો હળવેથી તોડો અને ખાલી જગ્યા (Gap filling) પૂરો.' : hi ? 'रोज़ अंकुरण देखें, पपड़ी हल्के से तोड़ें और खाली जगह पर फिर से बुवाई करें।' : 'Inspect emergence daily, loosen any crust gently, and fill ungerminated gaps.',
        steps: gu ? [
          '1. સવારના સમયે ખેતરના ચાસમાં ઉગેલા અંકુર ગણો (કેટલા ટકા ઉગાવો થયો તે જુઓ).',
          '2. જમીનના ઉપરના 2 સે.મી. સ્તરમાં હળવો ભેજ જાળવો, પાણી ભરાવા ન દો.',
          '3. જો વરસાદથી પોપડી જામી હોય તો હળવા હાથે ગોડ મારી અંકુરને બહાર નીકળવામાં મદદ કરો.',
          '4. જ્યાં બીજ ન ઉગ્યા હોય ત્યાં 7–10 દિવસમાં નવા બીજ/રોપા ઉમેરો (Gap Filling).'
        ] : hi ? [
          '1. सुबह खेत की कतारों में अंकुरण प्रतिशत जाँचें।',
          '2. ऊपरी मिट्टी में हल्की नमी रखें, जलभराव न होने दें।',
          '3. बारिश से पपड़ी जमे तो हल्की गुड़ाई कर अंकुर को बाहर आने दें।',
          '4. खाली बची जगहों पर समय से दोबारा बीज/पौध लगाएँ।'
        ] : [
          '1. Walk rows each morning to estimate emergence percentage.',
          '2. Keep top 2–3 cm gently moist without saturating soil.',
          '3. Carefully break any surface crust after rain so shoots emerge.',
          '4. Re-seed or gap-fill missing spots within 7–10 days.'
        ],
        materialsAndTools: gu ? 'વધારાના અનામત બીજ/રોપા, નાની ખુરપી.' : hi ? 'अतिरिक्त बीज/पौध, छोटी खुरपी।' : 'Reserve seed/seedlings for gap filling, hand trowel.',
        waterRequirements: gu ? 'માત્ર જમીન સૂકી લાગે ત્યારે જ હળવું છંટકાવ/ટપક પિયત આપો.' : hi ? 'केवल मिट्टी सूखने पर ही हल्की सिंचाई दें।' : 'Light micro-irrigation only if topsoil dries; avoid flooding.',
        nutrientGuidance: gu ? 'આ તબક્કામાં રાસાયણિક યુરિયા કે વધુ ખાતરની જરૂર હોતી નથી.' : hi ? 'इस अवस्था में रासायनिक खाद डालने की आवश्यकता नहीं होती।' : 'Avoid surface nitrogen top-dressing during delicate emergence.',
        commonProblems: gu ? 'પક્ષીઓ, કીડી/ઊધઈ, સડો (Damping-off) અથવા ખાલી ખાડા.' : hi ? 'पक्षी, चींटी/दीमक, गलन रोग (Damping-off) या खाली स्थान।' : 'Ants/birds, damping-off stem rot in excess moisture, or patchy gaps.',
        preventionMethods: gu ? 'પૂરતું નિતાર રાખો અને રોગગ્રસ્ત અંકુર તરત દૂર કરો.' : hi ? 'उचित जल निकास रखें और सड़े अंकुर तुरंत हटाएँ।' : 'Keep soil surface aerated and remove any damped-off seedlings promptly.',
        imageCaption: gu ? 'માટીમાંથી બહાર આવતા તાજા લીલા અંકુર અને મૂળનો વિકાસ.' : hi ? 'मिट्टी से बाहर आते ताज़े हरे अंकुर और जड़ विकास।' : 'Fresh green sprouts emerging cleanly from moist soil.',
        healthySign: gu ? 'સીધા, તાજા લીલા અંકુર અને એકસરખો ઉગાવો.' : hi ? 'सीधे, ताज़े हरे व एकसमान अंकुर।' : 'Sturdy green cotyledons emerging evenly along rows.',
        problemSign: gu ? 'થાળા પાસે કાળો/સડેલો દાંડો અથવા કપાયેલા અંકુર.' : hi ? 'तने के पास गलन या कटे हुए नन्हे अंकुर।' : 'Water-soaked stem base (damping-off) or clipped shoots.',
        precautions: gu ? 'અંકુર નાજુક હોવાથી આ સમયે કોઈ ભારે ઓજાર કે તીવ્ર દવાનો ઉપયોગ ટાળો.' : hi ? 'नन्हे अंकुरों के समय भारी गुड़ाई या तेज़ छिड़काव से बचें।' : 'Do not run heavy inter-cultivation or harsh sprays over emerging sprouts.',
      };

    case 'seedling':
      return {
        whatHappens: gu ? 'સાચા લીલા પાન ખૂલે છે અને જમીનની નીચે મજબૂત પ્રાથમિક મૂળ તંત્ર બને છે.' : hi ? 'असली पत्तियाँ खुलती हैं और मिट्टी के नीचे मज़बूत जड़ तंत्र बनता है।' : 'True leaves expand for photosynthesis and primary root anchorage deepens.',
        whatFarmerNeedsToDo: gu ? 'પ્રથમ હળવું નીંદામણ કરો, વધારાના ગીચ છોડ પાતળા કરો અને ચૂસિયાં જીવાત તપાસો.' : hi ? 'पहली हल्की निराई करें, घने पौधों की छँटाई करें व रस चूसक कीट जाँचें।' : 'Perform early hand weeding, thin overcrowded clusters, and scout tender leaves.',
        steps: gu ? [
          '1. છોડની આસપાસ ઉગેલું નાનું નીંદામણ મૂળને નુકસાન વગર દૂર કરો.',
          '2. જો એક જગ્યાએ 2–3 છોડ સાથે ઉગ્યા હોય તો સૌથી તંદુરસ્ત છોડ રાખી બાકીના દૂર કરો.',
          '3. પાનની નીચેની બાજુ મોલો, સફેદ માખી કે થ્રીપ્સ માટે નિરીક્ષણ કરો.',
          '4. માટીમાં આંગળી નાખી ભેજ તપાસી હળવું પિયત આપો.'
        ] : hi ? [
          '1. पौधों के पास उगे छोटे खरपतवार सावधानी से निकालें।',
          '2. एक स्थान पर अधिक पौधे हों तो कमज़ोर पौधे हटाएँ।',
          '3. पत्तियों के नीचे माहू, सफ़ेद मक्खी व थ्रिप्स की जाँच करें।',
          '4. मिट्टी में नमी देखकर संतुलित सिंचाई दें।'
        ] : [
          '1. Gently remove competing young weeds around seedling roots.',
          '2. Thin crowded clusters to keep one vigorous plant per spot.',
          '3. Check leaf undersides for whitefly, aphids, or thrips.',
          '4. Irrigate lightly based on root-zone soil moisture.'
        ],
        materialsAndTools: gu ? 'નાની ખુરપી/દાંતાળી, પીળા સ્ટીકી ટ્રેપ (નિરીક્ષણ માટે).' : hi ? 'खुरपी, निगरानी हेतु पीले स्टिकी ट्रैप।' : 'Hand weeder, yellow sticky monitoring cards.',
        waterRequirements: gu ? 'મૂળ ઊંડા ઉતારવા વધુ પડતા સતત પાણીને બદલે વરાપ મુજબ પિયત આપો.' : hi ? 'जड़ों को गहरा करने हेतु सीमित व समयबद्ध सिंचाई दें।' : 'Moderate watering encouraging deeper root growth.',
        nutrientGuidance: gu ? 'પાકની વૃદ્ધિ મુજબ KVK ભલામણ પ્રમાણે પ્રથમ નાઇટ્રોજન/સેન્દ્રિય પૂરક આપો.' : hi ? 'फसल व मिट्टी जाँच अनुसार प्रथम पोषक खुराक दें।' : 'Give early balanced nutrition only per crop & soil-test guidance.',
        commonProblems: gu ? 'નીંદામણની સ્પર્ધા, ચૂસિયાં જીવાત અને પાન પીળા પડવા.' : hi ? 'खरपतवार प्रतिस्पर्धा, रस चूसक कीट व पत्तियों का पीला पड़ना।' : 'Weed competition, sucking pests, and seedling chlorosis.',
        preventionMethods: gu ? 'પ્રથમ 25–30 દિવસ ખેતર નીંદામણ-મુક્ત રાખો અને પીળા ટ્રેપ લગાવો.' : hi ? 'शुरुआती 25–30 दिन खेत खरपतवार-मुक्त रखें।' : 'Keep first 3–4 weeks weed-free and scout leaves regularly.',
        imageCaption: gu ? 'સાચા લીલા પાન અને મજબૂત મૂળ સાથે તંદુરસ્ત નાનો છોડ.' : hi ? 'असली हरी पत्तियों और मज़बूत जड़ के साथ स्वस्थ पौधा।' : 'Healthy seedling establishing true leaves and root structure.',
        healthySign: gu ? 'ઘેરા લીલા, ચમકદાર અને સીધા ટટ્ટાર પાન.' : hi ? 'गहरे हरे, ताज़े और सीधे खड़े पत्ते।' : 'Firm bright-green true leaves and sturdy upright stems.',
        problemSign: gu ? 'વળી ગયેલા પાન (કોકડવા) અથવા પીળા ડાઘ.' : hi ? 'मुड़ी हुई (कुकड़ा) पत्तियाँ या पीले धब्बे।' : 'Curled/cupped leaves or stunted yellow seedlings.',
        precautions: gu ? 'ખૂબ નાના છોડની નજીક ઊંડી ખોદકામ ન કરો; મૂળ તૂટી શકે છે.' : hi ? 'छोटे पौधों के बिल्कुल पास गहरी खुदाई न करें।' : 'Avoid deep cultivation right against fragile seedling roots.',
      };

    case 'vegetative':
      return {
        whatHappens: gu ? 'છોડમાં ડાળીઓ, થડ અને પાનનો ઝડપી વિકાસ થાય છે જે આગળના ફૂલ-ફળનો આધાર છે.' : hi ? 'पौधे में शाखाओं, तने व पत्तियों की तेज़ बढ़वार होती है जो फूल-फल का आधार बनाती है।' : 'Rapid stem branching and leaf canopy expansion build energy reserves for flowering.',
        whatFarmerNeedsToDo: gu ? 'આંતરખેડ, પાળા ચઢાવવા, તબક્કાવાર પોષણ, નીંદામણ અને પાન પર જીવાત-રોગની તપાસ.' : hi ? 'निराई-गुड़ाई, मिट्टी चढ़ाना, चरणबद्ध पोषण और पत्तियों पर कीट-रोग जाँच।' : 'Inter-cultivate, earth-up/stake if needed, manage balanced nutrition, and scout pests.',
        steps: gu ? [
          '1. હાર વચ્ચે હળવી આંતરખેડ કરીને નીંદામણ દૂર કરો અને જમીનમાં હવાચર રાખો.',
          `2. ${plant.cropKey === 'tomato' ? 'ટામેટાના છોડને ટેકા (Staking) અને નીચેના પાન-પીલા દૂર કરો.' : 'પાક મુજબ ડાળીઓ અને પાનની મજબૂત વૃદ્ધિ તપાસો.'}`,
          '3. નીચેના પાનથી ટોચ સુધી જીવાત, ઇયળના ઈંડા અને ફૂગના ડાઘ માટે રોજ તપાસ કરો.',
          `4. ${irr} દ્વારા ભેજ જાળવી સંતુલિત પોષક તત્વો આપો.`
        ] : hi ? [
          '1. कतारों के बीच निराई-गुड़ाई कर मिट्टी भुरभुरी रखें।',
          `2. ${plant.cropKey === 'tomato' ? 'टमाटर के पौधों को सहारा (स्टेकिंग) दें और नीचे की अनावश्यक शाखा हटाएँ।' : 'पौधे की शाखाओं व पत्तियों की समान बढ़वार देखें।'}`,
          '3. निचली व ऊपरी पत्तियों के नीचे कीट, अंडे व धब्बे जाँचें।',
          `4. ${irr} से नमी बनाए रखें और संतुलित खाद दें।`
        ] : [
          '1. Inter-cultivate between rows to remove weeds and aerate topsoil.',
          `2. ${plant.cropKey === 'tomato' ? 'Install bamboo/wire stakes and prune lower suckers cleanly.' : 'Check canopy density and support healthy branching.'}`,
          '3. Inspect both upper and lower leaf surfaces for caterpillars, mites, and leaf spots.',
          `4. Maintain consistent ${irr} irrigation and balanced crop nutrition.`
        ],
        materialsAndTools: gu ? 'આંતરખેડ ઓજાર, ટેકા/દોરી (જરૂર મુજબ), મેગ્નિફાઇંગ ગ્લાસ/ટ્રેપ.' : hi ? 'निराई उपकरण, सहारा बाँस/सुतली (आवश्यकतानुसार), फेरोमोन/स्टिकी ट्रैप।' : 'Inter-cultivator, bamboo stakes (for vine/tall crops), pheromone/sticky traps.',
        waterRequirements: gu ? 'ઝડપી વૃદ્ધિના સમયે નિયમિત ભેજ જાળવો; પાન લચી પડે તે પહેલાં પિયત આપો.' : hi ? 'तेज़ बढ़वार में नियमित नमी रखें; पत्तियाँ मुरझाने से पहले सिंचाई करें।' : 'Steady moisture supports rapid leaf expansion; irrigate before midday wilting.',
        nutrientGuidance: gu ? 'વધુ પડતા યુરિયાથી લીલો રોગ-જીવાતનો હુમલો વધે છે; સંતુલિત NPK અને સૂક્ષ્મ તત્વો KVK મુજબ આપો.' : hi ? 'अधिक यूरिया से कीट बढ़ते हैं; KVK अनुसार संतुलित NPK व सूक्ष्म पोषक दें।' : 'Avoid excess nitrogen (which attracts sucking pests); follow KVK-recommended NPK balance.',
        commonProblems: gu ? 'પાન ખાનાર ઇયળ, સફેદ માખી, લીફ બ્લાઇટ અથવા નાઇટ્રોજન/મેગ્નેશિયમની ઊણપ.' : hi ? 'पत्ती काटने वाली इल्ली, सफ़ेद मक्खी, झुलसा या पोषक तत्वों की कमी।' : 'Leaf-eating larvae, whitefly/thrips, early leaf blight, or yellowing deficiencies.',
        preventionMethods: gu ? 'ખેતરમાં સેઢા-પાળા સાફ રાખો, ફેરોમોન ટ્રેપ વાપરો અને રોગગ્રસ્ત પાન દૂર કરો.' : hi ? 'मेड़ साफ़ रखें, फेरोमोन ट्रैप लगाएँ व रोगग्रस्त पत्ते हटाएँ।' : 'Keep field bunds clean, use pheromone traps, and prune severely spotted lower leaves.',
        imageCaption: gu ? 'મજબૂત થડ અને લીલા પાન સાથે વૃદ્ધિ પામતો છોડ.' : hi ? 'मज़बूत तने व घनी हरी पत्तियों वाला बढ़ता पौधा।' : 'Vigorous vegetative canopy with strong stem branching.',
        healthySign: gu ? 'સંપૂર્ણ લીલો ઘેરાવો, મજબૂત થડ અને નવી તંદુરસ્ત કૂંપળો.' : hi ? 'घनी हरी पत्तियाँ, मज़बूत तना व नई स्वस्थ कोंपलें।' : 'Rich green foliage, sturdy stem, and active clean shoots.',
        problemSign: gu ? 'કાણાવાળા કે કોકડાયેલા પાન, કાળો કે ભૂરો ડાઘ અથવા નબળી વૃદ્ધિ.' : hi ? 'छेद वाले या सिकुड़े पत्ते, भूरे धब्बे या रुकती बढ़वार।' : 'Shot-holes, leaf curl, brown lesions, or stunted pale tops.',
        precautions: gu ? 'વધુ તાપ કે તેજ પવનમાં કોઈપણ છંટકાવ ન કરો; માત્ર લેબલ/નિષ્ણાત સલાહ મુજબ જ પગલું ભરો.' : hi ? 'तेज़ धूप या हवा में छिड़काव न करें; केवल विशेषज्ञ सलाह से उपचार करें।' : 'Never spray in heat or high wind; verify symptoms with KVK before chemical intervention.',
      };

    case 'flowering':
      return {
        whatHappens: gu ? `${plant.name} માં ફૂલ ખીલે છે અને પરાગનયન દ્વારા ફળ/દાણા બંધાવવાની શરૂઆત થાય છે. ${specs.pollinationNote.gu}` : hi ? `${plant.name} में फूल आते हैं और परागण से फल/दाना बनना शुरू होता है। ${specs.pollinationNote.hi}` : `Blossoms open and pollinate to set pods, fruits, or grain. ${specs.pollinationNote.en}`,
        whatFarmerNeedsToDo: gu ? 'પાણીની ખેંચ ન પડવા દો, મધમાખીનું રક્ષણ કરો અને ફૂલ ખરતા અટકાવવા પોષણ-ભેજ તપાસો.' : hi ? 'नमी बनाए रखें, मित्र कीटों की रक्षा करें और फूल झड़ने पर तुरंत कारण जाँचें।' : 'Prevent moisture swings, protect bees/pollinators, and monitor blossoms for pests.',
        steps: gu ? [
          '1. ફૂલ અવસ્થામાં જમીન સુકાઈ ન જાય કે વધુ પાણી ન ભરાય તેવું સંતુલિત પિયત રાખો.',
          '2. ફૂલમાં થ્રીપ્સ, બોરર અથવા ફૂલ ખરવાની સમસ્યા માટે સવારે ફૂલો તપાસો.',
          '3. પરાગનયન સમયે સવારમાં મધમાખી સક્રિય હોય ત્યારે દવા છંટકાવ ટાળો.',
          '4. જરૂર હોય તો બોરોન/પોટાશ જેવા પોષક તત્વો માટે કૃષિ કેન્દ્રની સલાહ લો.'
        ] : hi ? [
          '1. फूल अवस्था में हल्की समान नमी बनाए रखें।',
          '2. सुबह फूलों में थ्रिप्स, छेदक कीट या फूल झड़ने की जाँच करें।',
          '3. मधुमक्खियों के सक्रिय समय में अनावश्यक रासायनिक छिड़काव टालें।',
          '4. बोरॉन/पोटाश की आवश्यकता हेतु KVK सलाह लें।'
        ] : [
          '1. Keep soil moisture steady; sudden drought or flooding causes flower drop.',
          '2. Inspect flower clusters each morning for thrips, mites, or budworms.',
          '3. Protect pollinators — avoid daytime spraying while bees visit blossoms.',
          '4. Support flowering nutrition (potash/boron) strictly per SAU/KVK guidance.'
        ],
        materialsAndTools: gu ? 'ફેરોમોન ટ્રેપ, પાણી ભેજ તપાસ.' : hi ? 'फेरोमोन ट्रैप, सिंचाई नियंत्रण।' : 'Pheromone traps, moisture check.',
        waterRequirements: gu ? 'સૌથી સંવેદનશીલ સમય — ભેજની અછતથી ફૂલ અને ભમરી ખરી પડે છે.' : hi ? 'अत्यंत संवेदनशील अवस्था — पानी की कमी से फूल झड़ सकते हैं।' : 'Critical moisture window — prevent both wilt stress and standing water.',
        nutrientGuidance: gu ? 'ફૂલ અને ફળ બેસવા માટે પોટાશ અને સૂક્ષ્મ પોષક તત્વોની સંતુલિત ભૂમિકા હોય છે.' : hi ? 'फूल से फल बनने में पोटाश व बोरॉन की महत्वपूर्ण भूमिका होती है।' : 'Balanced potassium and micronutrients aid bloom retention when deficient.',
        commonProblems: gu ? 'ફૂલ ખરી પડવા (Flower drop), થ્રીપ્સ, મધિયો/ભૂકી છારો અથવા ગરમીનો તણાવ.' : hi ? 'फूल झड़ना, थ्रिप्स, चूर्णिल आसिता (Powdery mildew) या ताप तनाव।' : 'Blossom drop from heat/moisture shock, thrips, budworm, or powdery mildew.',
        preventionMethods: gu ? 'સમાન પિયત, ગરમ પવન સામે રક્ષણ અને સવારે નિયમિત નિરીક્ષણ.' : hi ? 'नियमित सिंचाई, तेज़ लू से बचाव व सुबह का निरीक्षण।' : 'Consistent irrigation intervals and early morning scouting.',
        imageCaption: gu ? `ખીલેલા ફૂલ અને પરાગનયન તબક્કામાં ${plant.name}.` : hi ? `फूल और परागण अवस्था में ${plant.name}।` : `${plant.name} during open flowering and pollination.`,
        healthySign: gu ? 'મજબૂત દાંડી પર પૂર્ણ ખીલેલા તાજા ફૂલ અને ફળ બેસવાની શરૂઆત.' : hi ? 'स्वस्थ खिले हुए फूल व फल बनने की शुरुआत।' : 'Vibrant blossoms firmly attached with healthy early fruit/pod set.',
        problemSign: gu ? 'જમીન પર ખરી પડેલા ફૂલ અથવા સૂકાઈ ગયેલી કળીઓ.' : hi ? 'ज़मीन पर झड़े हुए फूल या सूखी कलियाँ।' : 'Abundant dropped blossoms on soil or chewed flower buds.',
        precautions: gu ? 'પૂર્ણ ફૂલ અવસ્થામાં આડેધડ જંતુનાશક છંટકાવ કરવાથી મધમાખી નાશ પામે છે અને ઉપજ ઘટે છે.' : hi ? 'फूल खिलने पर अंधाधुंध छिड़काव से मधुमक्खियाँ मरती हैं और पैदावार घटती है।' : 'Do not apply broad-spectrum insecticides during active pollination hours.',
      };

    case 'development':
      return {
        whatHappens: gu ? 'ફૂલમાંથી બનેલા ફળ, જીંડવા, કંદ અથવા ડૂંડામાં દાણા ભરાઈને વજન અને કદ વધે છે.' : hi ? 'फल, टिंडे, कंद या बालियों में दाने भरते हैं और आकार व वज़न बढ़ता है।' : 'Fruits, bolls, bulbs, or grains swell rapidly and accumulate weight and quality.',
        whatFarmerNeedsToDo: gu ? 'ફળ/દાણા ભરાવા માટે સમયસર પિયત આપો, બોરર/ફૂગ સામે નજર રાખો અને સડેલા ફળ દૂર કરો.' : hi ? 'नियमित सिंचाई रखें, फल छेदक व फफूँद जाँचें तथा सड़े फल अलग हटाएँ।' : 'Support filling with steady moisture/potash and monitor borers, fungal rot, and bird damage.',
        steps: gu ? [
          '1. ફળ/દાણા ના કદમાં વૃદ્ધિ થઈ રહી છે કે નહીં તે રોજ તપાસો.',
          '2. ફળ/જીંડવા કોરી ખાનાર ઇયળ કે સડાના નિશાન દેખાય તો તરત અસરગ્રસ્ત ફળ દૂર કરો.',
          '3. વજનથી ડાળીઓ નમી પડે તો ટેકા/બંધન મજબૂત કરો.',
          '4. સૂર્યદગ્ધ (Sunscald) કે તિરાડ અટકાવવા જમીનમાં સમાન ભેજ જાળવો.'
        ] : hi ? [
          '1. फल/दाने के आकार व भराव की रोज़ाना जाँच करें।',
          '2. फल छेदक या सड़न दिखे तो प्रभावित फल तुरंत हटाएँ।',
          '3. वज़न से शाखा झुकने पर सहारा मज़बूत करें।',
          '4. कंद/फल फटने से रोकने हेतु समान नमी रखें।'
        ] : [
          '1. Check developing fruits, pods, or grain heads for uniform filling.',
          '2. Remove and destroy borer-infested or rotting fruits promptly.',
          '3. Reinforce plant stakes/propping where heavy fruit load bends stems.',
          '4. Keep even soil moisture to prevent fruit cracking or blossom-end rot.'
        ],
        materialsAndTools: gu ? 'ફેરોમોન ટ્રેપ, ટેકાની દોરી, સંગ્રહ ટોપલી.' : hi ? 'फेरोमोन ट्रैप, सुतली/सहारा, कचरा हटाने की टोकरी।' : 'Pheromone traps, tying twine, collection bucket for culled damaged fruits.',
        waterRequirements: gu ? 'નિયમિત પરંતુ મર્યાદિત પિયત — સૂકાયા પછી અચાનક ભારે પાણી આપવાથી ફળ ફાટી શકે.' : hi ? 'नियमित हल्की सिंचाई — अधिक सूखे के बाद अचानक पानी से फल फट सकते हैं।' : 'Steady moisture; avoid dry-then-heavy watering cycles that split fruits/tubers.',
        nutrientGuidance: gu ? 'દાણા/ફળ ભરાવ અને ચમક માટે KVK ભલામણ મુજબ પોટાશ લાભદાયી રહે છે.' : hi ? 'अच्छे भराव व चमक हेतु KVK सलाह अनुसार पोटाश उपयोगी होता है।' : 'Potassium supports fruit/grain weight and color quality where advised by soil test.',
        commonProblems: gu ? 'ફળ/જીંડવા કોરી ખાનાર ઇયળ, ફળ માખી, સડો અથવા ફળમાં તિરાડ.' : hi ? 'फल/टिंडा छेदक, फल मक्खी, सड़न या फल फटना।' : 'Fruit/pod borers, fruit fly, blossom-end rot, or cracking.',
        preventionMethods: gu ? 'ફળ માખી/બોરર ટ્રેપ લગાવો, અસરગ્રસ્ત ફળ ઊંડા ખાડામાં દાટો.' : hi ? 'ट्रैप लगाएँ व खराब फल खेत से दूर गड्ढे में दबाएँ।' : 'Use lure traps and bury infested dropped fruits away from the field.',
        imageCaption: gu ? `વિકસતા ફળ/દાણા સાથે ${plant.name} નો તબક્કો.` : hi ? `बढ़ते फल/दाने के साथ ${plant.name}।` : `Developing ${plant.name} fruits, pods, or grains filling out.`,
        healthySign: gu ? 'ડાઘ-મુક્ત, ચમકદાર અને સરખા ભરાતા ફળ કે ડૂંડા.' : hi ? 'दाग-रहित चमकदार व भरे हुए फल/बालियाँ।' : 'Clean, firm, blemish-free fruits/pods/ears filling well.',
        problemSign: gu ? 'ફળમાં નાનું કાણું, કાળો/સડેલો ભાગ કે અટકેલું ભરાવ.' : hi ? 'फल में छोटा छेद, नीचे काला सड़ा हिस्सा या पिचके दाने।' : 'Entry holes on fruits, sunken dark rot patches, or shriveled grains.',
        precautions: gu ? 'લણણી નજીક આવી રહી હોવાથી પ્રતિબંધિત દવાઓનું પ્રતીક્ષા અંતરાલ (Waiting period) ખાસ તપાસો.' : hi ? 'कटाई नज़दीक होने पर दवा का सुरक्षित प्रतीक्षा समय अवश्य पूरा करें।' : 'Observe mandatory pre-harvest intervals carefully before any late treatment.',
      };

    case 'maturity':
      return {
        whatHappens: gu ? `${plant.name} પૂર્ણ પરિપક્વતા તરફ આગળ વધે છે અને પાકમાં રંગ, મજબૂતાઈ તથા ગુણવત્તા તૈયાર થાય છે.` : hi ? `${plant.name} पूर्ण परिपक्वता की ओर बढ़ता है और कटाई की तैयारी पूरी होती है।` : `${plant.name} completes ripening, skin curing, or grain drying before harvest.`,
        whatFarmerNeedsToDo: gu ? `${specs.harvestSigns.gu} પિયત ધીમે ધીમે બંધ કરો અને કાપણી સાધનો તથા બોરી/ક્રેટ તૈયાર રાખો.` : hi ? `${specs.harvestSigns.hi} सिंचाई धीरे-धीरे बंद करें और कटाई सामग्री तैयार रखें।` : `${specs.harvestSigns.en} Taper irrigation and ready clean harvest crates/tools.`,
        steps: gu ? [
          `1. પરિપક્વતાના સંકેત તપાસો: ${specs.harvestSigns.gu}`,
          '2. કંદ, અનાજ અને કપાસ જેવા પાકોમાં લણણીના 10–15 દિવસ પહેલાં પિયત બંધ કરો (તાજા શાકભાજીમાં હળવું રાખો).',
          '3. છેલ્લા છંટકાવનો સલામત સમય (Pre-harvest interval) પૂરો થયો છે કે નહીં તે ચકાસો.',
          '4. કાપણી માટે સ્વચ્છ દાતરડાં, ક્રેટ, તાડપત્રી અને સૂકા સંગ્રહ સ્થળની તૈયારી કરો.'
        ] : hi ? [
          `1. पकाई के संकेत जाँचें: ${specs.harvestSigns.hi}`,
          '2. अनाज, कपास व कंद फसलों में कटाई से 10–15 दिन पहले सिंचाई बंद करें।',
          '3. दवा का सुरक्षित प्रतीक्षा समय पूरा होना सुनिश्चित करें।',
          '4. कटाई के साफ़ औज़ार, तिरपाल व क्रेट/बोरियाँ तैयार रखें।'
        ] : [
          `1. Verify maturity signs: ${specs.harvestSigns.en}`,
          '2. Withdraw irrigation 10–15 days prior for grain/cotton/bulb crops (keep minimal for fresh fruit).',
          '3. Confirm all spray pre-harvest waiting periods have fully elapsed.',
          '4. Clean sickles, crates, tarpaulins, and ventilated storage space ahead of harvest.'
        ],
        materialsAndTools: gu ? 'સ્વચ્છ દાતરડાં/કાતર, પ્લાસ્ટિક ક્રેટ અથવા સૂકા કોથળા, તાડપત્રી.' : hi ? 'साफ़ हँसिया/कैंची, क्रेट या सूखी बोरियाँ, तिरपाल।' : 'Clean sickles/secateurs, harvest crates/gunny bags, drying tarps.',
        waterRequirements: gu ? 'વધુ પાણી આપવાથી પાકની સંગ્રહ ક્ષમતા અને ગુણવત્તા ઘટે છે; ધીમે ધીમે ઓછું/બંધ કરો.' : hi ? 'अधिक पानी से भंडारण क्षमता घटती है; फसल अनुसार सिंचाई कम/बंद करें।' : 'Avoid late excess water; preserve crop firmness and storage life.',
        nutrientGuidance: gu ? 'આ તબક્કામાં કોઈપણ નવું ખાતર આપવાની જરૂર નથી.' : hi ? 'इस अवस्था में अतिरिक्त खाद देने की आवश्यकता नहीं होती।' : 'Stop fertilizer applications once physiological maturity begins.',
        commonProblems: gu ? 'કમોસમી વરસાદ, અતિશય ગરમી કે વધુ પડતા પાકીને દાણા/ફળ ખરી પડવા.' : hi ? 'बेमौसम बारिश, तेज़ हवा या अधिक पककर दाने/फल झड़ना।' : 'Unseasonal rain risk, shattering/lodging, or over-ripening.',
        preventionMethods: gu ? 'આગામી 7 દિવસનું હવામાન તપાસીને સમયસર કાપણીનું આયોજન કરો.' : hi ? '7 दिन का मौसम पूर्वानुमान देखकर समय से कटाई की योजना बनाएँ।' : 'Monitor 7-day forecast and schedule picking before heavy rain.',
        imageCaption: gu ? `પાકવાના સંકેતો સાથે લણણી માટે તૈયાર થતો ${plant.name} પાક.` : hi ? `कटाई के लिए तैयार होती परिपक्व ${plant.name} फसल।` : `Mature ${plant.name} approaching ideal harvest window.`,
        healthySign: gu ? 'એકસરખો પાકેલો રંગ, કડક દાણા/ફળ અને રોગમુક્ત ઉપજ.' : hi ? 'समान पका रंग, सख्त दाने/फल व साफ़ उपज।' : 'Uniform ripening/color break and sound, blemish-free produce.',
        problemSign: gu ? 'ભેજથી સડો, પક્ષી કે ઉંદરનું નુકસાન.' : hi ? 'नमी से सड़न या पक्षी-चूहों का नुकसान।' : 'Splitting, bird pecking, or pre-harvest fungal rot.',
        precautions: gu ? 'ભીના કે ઝાકળવાળા ખેતરમાં કાપણી કરશો નહીં; બપોરની સૂર્યગરમીથી શાકભાજી બચાવો.' : hi ? 'ओस या बारिश में कटाई न करें; ताज़ी सब्ज़ियों को तेज़ धूप से बचाएँ।' : 'Never harvest wet/dewy grain or leave picked fresh produce in direct sun.',
      };

    case 'harvesting':
    default:
      return {
        whatHappens: gu ? `${plant.name} ની કાપણી/વીણી, સફાઈ, ગ્રેડિંગ અને બજાર વેચાણ કે સુરક્ષિત સંગ્રહનો અંતિમ તબક્કો.` : hi ? `${plant.name} की कटाई/तुड़ाई, ग्रेडिंग और मंडी बिक्री या सुरक्षित भंडारण का अंतिम चरण।` : `Final harvest picking/cutting, sorting, curing, and safe storage or mandi marketing.`,
        whatFarmerNeedsToDo: gu ? `સૂકા હવામાનમાં કાળજીથી કાપણી કરો, ${specs.storageNote.gu} અને લાઇવ મંડી ભાવ સરખાવો.` : hi ? `शुष्क मौसम में सावधानी से कटाई करें, ${specs.storageNote.hi} और लाइव मंडी भाव देखें।` : `Harvest gently in dry weather, ${specs.storageNote.en} and compare top mandi rates.`,
        steps: gu ? [
          '1. સૂકા હવામાનમાં વહેલી સવારે (શાકભાજી) અથવા તડકામાં (અનાજ/કપાસ) કાપણી/વીણી કરો.',
          '2. કપાયેલા કે નબળા માલને સારા માલથી અલગ ગ્રેડિંગ કરો — સારી ગ્રેડિંગથી ઊંચો ભાવ મળે છે.',
          `3. ${specs.storageNote.gu}`,
          '4. વેચાણ પહેલાં અલગ-અલગ મંડીઓના લાઇવ ભાવ અને ભાડાની ગણતરી સરખાવો.'
        ] : hi ? [
          '1. सूखे मौसम में उचित समय पर सावधानी से कटाई/तुड़ाई करें।',
          '2. दागी या छोटे माल को अलग कर अच्छी ग्रेडिंग करें — इससे बेहतर मंडी भाव मिलता है।',
          `3. ${specs.storageNote.hi}`,
          '4. बिक्री से पहले लाइव मंडी भाव की तुलना करें।'
        ] : [
          '1. Harvest cleanly at the best time of day (cool morning for fresh produce; dry midday for grain/cotton).',
          '2. Sort and grade out damaged items — clean grading improves mandi price.',
          `3. ${specs.storageNote.en}`,
          '4. Compare live mandi modal prices and transport costs before selling.'
        ],
        materialsAndTools: gu ? 'સ્વચ્છ ક્રેટ/બોરી, વજન કાંટો, તાડપત્રી, સૂકું વેન્ટિલેટેડ ગોડાઉન.' : hi ? 'साफ़ क्रेट/बोरियाँ, तराजू, तिरपाल, हवादार गोदाम।' : 'Clean crates/bags, weighing scale, tarpaulins, dry ventilated storage.',
        waterRequirements: gu ? 'અનાજ/કપાસ/મસાલામાં ભેજ ટાળો; શાકભાજી ધોયા પછી છાંયડામાં સૂકવો.' : hi ? 'अनाज/कपास में नमी से बचाएँ; ताज़ी सब्ज़ियाँ छांव में रखें।' : 'Keep grain/cotton bone dry; keep fresh harvested produce shaded and cool.',
        nutrientGuidance: gu ? 'કાપણી પછી પાકના અવશેષનું કમ્પોસ્ટ બનાવો અને આગામી પાક માટે માટી પરીક્ષણ કરાવો.' : hi ? 'कटाई के बाद फसल अवशेष से कम्पोस्ट बनाएँ व अगली फसल हेतु मिट्टी जाँच कराएँ।' : 'Compost healthy crop residues and plan soil testing before next season.',
        commonProblems: gu ? 'સંગ્રહમાં ભેજથી ફૂગ, અનાજમાં જીવાત કે પેકિંગમાં ઈજા.' : hi ? 'भंडारण में नमी से फफूँद, घुन या पैकिंग में चोट लगना।' : 'Storage mold from high moisture, bruising in rough sacks, or weevils.',
        preventionMethods: gu ? 'બરાબર સૂકવીને હવા-ઉજાસવાળી સ્વચ્છ જગ્યાએ લાકડાના પાટિયા પર બોરીઓ ગોઠવો.' : hi ? 'अच्छी तरह सुखाकर लकड़ी के पटरे पर साफ़ हवादार स्थान में रखें।' : 'Dry thoroughly and stack bags on wooden pallets off the floor/walls.',
        imageCaption: gu ? `તૈયાર ${plant.name} ની કાપણી, ગ્રેડિંગ અને સુરક્ષિત સંગ્રહ.` : hi ? `तैयार ${plant.name} की कटाई, ग्रेडिंग व भंडारण।` : `Clean ${plant.name} harvest, sorting, and market-ready storage.`,
        healthySign: gu ? 'સ્વચ્છ, સૂકો, ચમકદાર અને યોગ્ય ગ્રેડ થયેલો માલ.' : hi ? 'साफ़, सूखा, चमकदार व अच्छी तरह ग्रेड किया माल।' : 'Clean, sound, properly cured/graded harvest ready for market.',
        problemSign: gu ? 'ગરમ/ભીની બોરીઓ, ફૂગની વાસ કે ઈજાગ્રસ્ત ફળ.' : hi ? 'सीली बोरियाँ, फफूँद की गंध या कुचले हुए फल।' : 'Damp/heating bags, musty smell, or bruised produce.',
        precautions: gu ? 'પ્લાસ્ટિકની બંધ થેલીઓમાં ભીનો માલ ન ભરો; કુલ અંદાજિત ઉપજ સ્થાનિક વાવેતર, હવામાન અને કાળજી પર આધાર રાખે છે.' : hi ? 'गीला माल बंद प्लास्टिक बोरों में न भरें; कुल उपज खेत की देखभाल व मौसम पर निर्भर करती है।' : 'Never seal damp produce in airtight plastic; actual yield depends on field care, variety, and weather.',
      };
  }
}

export function buildPlantWeatherAlerts(
  plant: PlantRecord,
  weather: PlantWeatherDetail | null,
  lang: LanguageCode
): PlantWeatherAlert[] {
  if (!weather) return [];
  const alerts: PlantWeatherAlert[] = [];
  const rain = weather.rainProbability;
  const precip = weather.daily[0]?.precipitationMm ?? 0;
  const maxT = Math.max(weather.temperature, weather.tempMax);
  const wind = weather.windSpeed;
  const humidity = weather.humidity;

  if (rain >= 50 || weather.weatherCode >= 51 || precip >= 3) {
    alerts.push({
      kind: 'rain',
      title: lang === 'gu' ? '🌧️ વરસાદની ચેતવણી' : lang === 'hi' ? '🌧️ बारिश की चेतावनी' : '🌧️ Rain Forecast Alert',
      message: lang === 'gu'
        ? `વરસાદની શક્યતા ${rain}% (${precip} mm) છે. ખેતરમાં પાણીના નિકાલની વ્યવસ્થા તપાસો.`
        : lang === 'hi'
          ? `बारिश की संभावना ${rain}% (${precip} mm) है। खेत में जल निकास की व्यवस्था जाँचें।`
          : `${rain}% rain probability (${precip} mm expected) for ${plant.name}. Check field drainage channels.`,
      action: lang === 'gu'
        ? 'આજે પિયત અને દવા છંટકાવ ટાળો.'
        : lang === 'hi'
          ? 'आज सिंचाई और दवा छिड़काव टालें।'
          : 'Hold unnecessary irrigation and avoid spraying today.'
    });
  }

  if (maxT >= 36) {
    alerts.push({
      kind: 'heat',
      title: lang === 'gu' ? '🌡️ ઊંચા તાપમાનની ચેતવણી' : lang === 'hi' ? '🌡️ तेज़ तापमान चेतावनी' : '🌡️ High Temperature Alert',
      message: lang === 'gu'
        ? `તાપમાન વધારે (${maxT}°C) રહેવાની શક્યતા છે. પાકમાં ભેજની સ્થિતિ તપાસો.`
        : lang === 'hi'
          ? `तापमान अधिक (${maxT}°C) रहने की संभावना है। फसल में नमी की स्थिति जाँचें।`
          : `Maximum temperature around ${maxT}°C. Check root-zone soil moisture for ${plant.name}.`,
      action: lang === 'gu'
        ? 'ભેજ ઓછો હોય તો સવાર કે સાંજની ઠંડકમાં જ હળવું પિયત આપો.'
        : lang === 'hi'
          ? 'नमी कम हो तो केवल सुबह या शाम की ठंडक में हल्की सिंचाई दें।'
          : 'Irrigate lightly only in cool morning/evening hours if soil is dry.'
    });
  }

  if (wind >= 15) {
    alerts.push({
      kind: 'wind',
      title: lang === 'gu' ? '💨 ભારે પવનની ચેતવણી' : lang === 'hi' ? '💨 तेज़ हवा की चेतावनी' : '💨 High Wind Alert',
      message: lang === 'gu'
        ? `પવનની ગતિ વધારે (${wind} km/h) હોઈ શકે છે. છોડને નુકસાન થતું હોય તો તપાસો.`
        : lang === 'hi'
          ? `हवा की गति तेज़ (${wind} km/h) रह सकती है। पौधों को नुकसान तो नहीं, जाँचें।`
          : `Wind speed ~${wind} km/h. Inspect tall plants/stakes and delay foliar spraying.`,
      action: lang === 'gu'
        ? 'છંટકાવ ટાળો અને ટેકા/દોરી મજબૂત કરો.'
        : lang === 'hi'
          ? 'छिड़काव न करें और सहारा मज़बूत करें।'
          : 'Do not spray (spray drift risk); reinforce plant supports.'
    });
  }

  if (humidity >= 80) {
    alerts.push({
      kind: 'humidity',
      title: lang === 'gu' ? '🌫️ વધુ ભેજ — ફૂગ નિરીક્ષણ' : lang === 'hi' ? '🌫️ अधिक नमी — फफूँद जाँच' : '🌫️ High Humidity Disease Watch',
      message: lang === 'gu'
        ? `હવામાં ભેજ ${humidity}% છે; પાન પર ફૂગ/ઝાળના લક્ષણો વહેલા તપાસો.`
        : lang === 'hi'
          ? `हवा में नमी ${humidity}% है; पत्तियों पर फफूँद व झुलसा के लक्षण जाँचें।`
          : `Humidity is ${humidity}%. Scout lower leaves closely for fungal spots or mildew.`,
      action: lang === 'gu'
        ? 'ખેતરમાં હવાચર જાળવો અને શંકાસ્પદ પાન તપાસો.'
        : lang === 'hi'
          ? 'खेत में हवा का संचार बनाए रखें व पत्ते जाँचें।'
          : 'Ensure airflow between rows and inspect foliage early.'
    });
  }

  return alerts;
}
