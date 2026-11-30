import type { LanguageCode } from '../i18n/language.service';
import type { LocalizedText } from '../data/agriculture-catalog';
import { cropDateForDay, cropDayForDate, type CropStage } from '../crops/crop-lifecycle';
import type { PlantWeatherDetail } from '../weather/weather.service';
import { buildPlantDailyNotification, PLANT_FOCUS_PROFILES } from './plant-notifications';

export { buildPlantDailyNotification };

export type PlantCategory = 'fiber' | 'oilseed' | 'cereal' | 'vegetable' | 'spice' | 'fruit' | 'other';
export type PlantHealthStatus = 'healthy' | 'attention' | 'critical';

export interface PlantPhotoEntry {
  id: number;
  date: string;
  stageLabel: string;
  note: string;
  imageDataUrl: string;
  aiNote?: string;
}

export interface PlantCalendarEvent {
  id: number;
  date: string;
  title: string;
  category: 'sowing' | 'germination' | 'fertilizer' | 'irrigation' | 'inspection' | 'flowering' | 'harvest' | 'custom';
  completed: boolean;
  isAuto?: boolean;
}

export interface PlantDiseaseEntry {
  id: number;
  date: string;
  symptoms: string;
  aiSummary: string;
  imageDataUrl?: string;
}

export interface PlantRecord {
  id: number;
  cropKey: string;
  name: string;
  photoUrl: string;
  category: PlantCategory;
  farmName: string;
  landArea: number;
  areaUnit: 'એકર' | 'હેક્ટર';
  sowingDate: string;
  plantingMethod: string;
  soilType: string;
  irrigationType: string;
  village: string;
  district: string;
  state: string;
  farmDetails?: string;
  expectedHarvestDate: string;
  cycleDays: number;
  healthStatus: PlantHealthStatus;
  photos: PlantPhotoEntry[];
  completedTaskKeys: Record<string, string[]>;
  calendarEvents: PlantCalendarEvent[];
  diseaseHistory: PlantDiseaseEntry[];
}

export interface PlantNotificationPrefs {
  irrigation: boolean;
  pestInspection: boolean;
  fertilizer: boolean;
  weather: boolean;
  market: boolean;
}

export interface PlantNotificationItem {
  id: string;
  plantId: number;
  plantName: string;
  date: string;
  category: 'irrigation' | 'pest' | 'fertilizer' | 'weather' | 'growth';
  title: string;
  message: string;
  read: boolean;
}

export interface PlantStageSpec {
  id: string;
  order: number;
  startPct: number;
  endPct: number;
  visualStage: CropStage;
  title: LocalizedText;
  description: LocalizedText;
  activities: LocalizedText;
}

export interface PlantTemplate {
  key: string;
  category: PlantCategory;
  photoUrl: string;
  marketCommodity: string;
  defaultCycleDays: number;
  name: LocalizedText;
  germinationDays: number;
  stages: PlantStageSpec[];
  dailyFocus: Record<'early' | 'vegetative' | 'flowering' | 'maturity', LocalizedText>;
}

export interface ComputedPlantStage extends PlantStageSpec {
  startDay: number;
  endDay: number;
  startDate: string;
  endDate: string;
  status: 'completed' | 'current' | 'upcoming';
}

export interface PlantDailyTask {
  key: string;
  slot: 'morning' | 'afternoon' | 'evening';
  slotLabel: string;
  title: string;
  explanation: string;
  importance: 'high' | 'medium';
  reason: string;
  recommendedTime: string;
  materials: string;
  completed: boolean;
}

function makeStages(
  cropLabel: LocalizedText,
  vegetativeFocus: LocalizedText,
  floweringFocus: LocalizedText,
  fruitFocus: LocalizedText,
  harvestFocus: LocalizedText
): PlantStageSpec[] {
  return [
    {
      id: 'land_prep',
      order: 1,
      startPct: 0,
      endPct: 0.02,
      visualStage: 'planned',
      title: { gu: 'જમીન તૈયારી', hi: 'भूमि तैयारी', en: 'Land Preparation' },
      description: {
        gu: `${cropLabel.gu} માટે ખેડ, સમતળ અને પાયાના સેન્દ્રિય ખાતરની તૈયારી.`,
        hi: `${cropLabel.hi} के लिए जुताई, समतलीकरण और आधार जैविक खाद की तैयारी।`,
        en: `Ploughing, levelling, and basal organic preparation for ${cropLabel.en}.`
      },
      activities: {
        gu: 'ખેડ, જૂના અવશેષ સફાઈ, માટી પરીક્ષણ મુજબ પાયાનું ખાતર.',
        hi: 'गहरी जुताई, खेत सफ़ाई और मिट्टी जाँच अनुसार आधार खाद।',
        en: 'Deep ploughing, residue clearing, and soil-test basal nutrition.'
      }
    },
    {
      id: 'seed_treatment',
      order: 2,
      startPct: 0.02,
      endPct: 0.04,
      visualStage: 'planned',
      title: { gu: 'બીજ પસંદગી અને માવજત', hi: 'बीज चयन व उपचार', en: 'Seed Selection & Treatment' },
      description: {
        gu: `${cropLabel.gu} ના પ્રમાણિત તંદુરસ્ત બીજ/રોપાની પસંદગી અને રક્ષણાત્મક માવજત.`,
        hi: `${cropLabel.hi} के प्रमाणित स्वस्थ बीज/पौध का चयन व सुरक्षात्मक उपचार।`,
        en: `Selecting certified ${cropLabel.en} seeds/seedlings and applying protective seed treatment.`
      },
      activities: {
        gu: 'પ્રમાણિત જાત પસંદગી, સડેલા બીજ દૂર કરવા, બાયો/ભલામણ કરેલ બીજ માવજત.',
        hi: 'प्रमाणित किस्म चयन, खराब बीज हटाना और बीज उपचार करना।',
        en: 'Verify germination quality, discard damaged seeds, and dry treated seed in shade.'
      }
    },
    {
      id: 'sowing',
      order: 3,
      startPct: 0.04,
      endPct: 0.07,
      visualStage: 'planned',
      title: { gu: 'વાવણી / રોપણી', hi: 'बुवाई / रोपाई', en: 'Sowing / Planting' },
      description: {
        gu: `${cropLabel.gu} ના બીજ/રોપાની યોગ્ય અંતરે અને ઊંડાઈએ વાવણી.`,
        hi: `${cropLabel.hi} के बीज या पौध की उचित दूरी व गहराई पर बुवाई।`,
        en: `Planting ${cropLabel.en} seeds or seedlings at recommended spacing and depth.`
      },
      activities: {
        gu: 'યોગ્ય હાર-અંતર, ઊંડાઈ જાળવી વાવણી અને હળવું પિયત.',
        hi: 'उचित कतार दूरी व गहराई पर बुवाई और हल्की सिंचाई।',
        en: 'Maintain row/plant spacing, proper sowing depth, and gentle watering.'
      }
    },
    {
      id: 'germination',
      order: 4,
      startPct: 0.07,
      endPct: 0.14,
      visualStage: 'emergence',
      title: { gu: 'અંકુરણ તબક્કો', hi: 'अंकुरण चरण', en: 'Germination' },
      description: {
        gu: 'બીજમાંથી અંકુર ફૂટીને જમીનની બહાર આવવાનો સંવેદનશીલ સમય.',
        hi: 'बीज से अंकुर निकलकर मिट्टी से बाहर आने का संवेदनशील समय।',
        en: 'Sensitive emergence window when sprouts break through the topsoil.'
      },
      activities: {
        gu: 'હળવો ભેજ જાળવવો, ખાલી ખાડા પૂરવા, કીડી કે કીટક તપાસ.',
        hi: 'हल्की नमी बनाए रखना, खाली जगह भरना और कीट जाँच।',
        en: 'Maintain light topsoil moisture, fill gaps, and scout seedling pests.'
      }
    },
    {
      id: 'seedling',
      order: 5,
      startPct: 0.14,
      endPct: 0.28,
      visualStage: 'emergence',
      title: { gu: 'રોપા વૃદ્ધિ તબક્કો', hi: 'पौध बढ़वार चरण', en: 'Seedling Growth' },
      description: {
        gu: 'પ્રથમ સાચા પાન અને મૂળનો વિકાસ શરૂ થાય છે.',
        hi: 'पहली असली पत्तियाँ और जड़ों का विकास शुरू होता है।',
        en: 'True leaves expand and primary root anchorage develops.'
      },
      activities: {
        gu: 'પ્રથમ હળવું નીંદામણ, છોડની ગીચતા સુધારવી, પાન તપાસ.',
        hi: 'पहली निराई, अतिरिक्त पौधे हटाना और पत्तियों की जाँच।',
        en: 'Early weeding, thinning if crowded, and inspecting tender leaves.'
      }
    },
    {
      id: 'vegetative',
      order: 6,
      startPct: 0.28,
      endPct: 0.50,
      visualStage: 'vegetative',
      title: { gu: 'વાનસ્પતિક વૃદ્ધિ', hi: 'वानस्पतिक बढ़वार', en: 'Vegetative Growth' },
      description: vegetativeFocus,
      activities: {
        gu: 'નીંદામણ નિયંત્રણ, તબક્કાવાર ખાતર, ડાળી-પાન અને જીવાત નિરીક્ષણ.',
        hi: 'निराई-गुड़ाई, चरणवार खाद और पत्तियों के नीचे कीट निरीक्षण।',
        en: 'Inter-cultivation, stage fertilizer check, and pest scouting under leaves.'
      }
    },
    {
      id: 'flowering',
      order: 7,
      startPct: 0.50,
      endPct: 0.68,
      visualStage: 'flowering',
      title: { gu: 'ફૂલ અવસ્થા', hi: 'फूल अवस्था', en: 'Flowering' },
      description: floweringFocus,
      activities: {
        gu: 'પાણીની અછત ન પડવા દેવી, પરાગનયન મદદરૂપ કીટકોનું રક્ષણ, ફૂલ ખરતા અટકાવવા તપાસ.',
        hi: 'पानी की कमी न होने दें, परागणकारी मित्र कीटों की सुरक्षा और फूल झड़ने की जाँच।',
        en: 'Avoid moisture stress, protect pollinators, and check for flower drop or sucking pests.'
      }
    },
    {
      id: 'development',
      order: 8,
      startPct: 0.68,
      endPct: 0.86,
      visualStage: 'development',
      title: { gu: 'ફળ / દાણા વિકાસ', hi: 'फल / दाना विकास', en: 'Fruit / Grain Development' },
      description: fruitFocus,
      activities: {
        gu: 'ફળ/દાણા ભરાવા માટે ભેજ સંતુલન અને બોરર/ઇયળ સામે દેખરેખ.',
        hi: 'फल/दाना भरने के लिए नमी संतुलन और भेदक कीटों की निगरानी।',
        en: 'Balanced irrigation for grain/fruit filling and monitoring borers or fungal spots.'
      }
    },
    {
      id: 'maturity',
      order: 9,
      startPct: 0.86,
      endPct: 0.95,
      visualStage: 'maturity',
      title: { gu: 'પરિપક્વતા તબક્કો', hi: 'परिपक्वता चरण', en: 'Maturity' },
      description: {
        gu: `${cropLabel.gu} પાક પૂર્ણ કદ અને રંગ સાથે પાકી રહ્યો છે.`,
        hi: `${cropLabel.hi} फसल पूर्ण आकार व रंग के साथ पक रही है।`,
        en: `${cropLabel.en} crop approaches physiological maturity and uniform ripening.`
      },
      activities: {
        gu: 'પિયત ધીમે ધીમે બંધ કરવું, લણણી પહેલાંનો સલામત સમય પાળવો.',
        hi: 'सिंचाई धीरे-धीरे बंद करें और दवा का सुरक्षित प्रतीक्षा अंतराल पूरा करें।',
        en: 'Taper irrigation and ensure pre-harvest waiting periods are complete.'
      }
    },
    {
      id: 'harvesting',
      order: 10,
      startPct: 0.95,
      endPct: 1,
      visualStage: 'harvest',
      title: { gu: 'કાપણી / લણણી', hi: 'कटाई / तुड़ाई', en: 'Harvesting' },
      description: harvestFocus,
      activities: {
        gu: 'સૂકા હવામાનમાં કાપણી/વીણી, ગ્રેડિંગ અને ભેજમુક્ત સંગ્રહ.',
        hi: 'शुष्क मौसम में कटाई/तुड़ाई, ग्रेडिंग और सुरक्षित भंडारण।',
        en: 'Harvest in dry weather, grade cleanly, and store in dry ventilated space.'
      }
    }
  ];
}

export const PLANT_TEMPLATES: PlantTemplate[] = [
  {
    key: 'cotton',
    category: 'fiber',
    photoUrl: '/assets/images/crop-cotton.jpg',
    marketCommodity: 'Cotton',
    defaultCycleDays: 150,
    germinationDays: 7,
    name: { gu: 'કપાસ', hi: 'कपास', en: 'Cotton' },
    stages: makeStages(
      { gu: 'કપાસ', hi: 'कपास', en: 'Cotton' },
      { gu: 'કપાસના છોડમાં ડાળીઓ અને પાનનો ઝડપી વિકાસ થઈ રહ્યો છે.', hi: 'कपास के पौधे में शाखाएँ और पत्तियाँ तेज़ी से बढ़ रही हैं।', en: 'Cotton canopy, main stem nodes, and fruiting branches are expanding.' },
      { gu: 'કપાસમાં ચોખ્ખા પીળા ફૂલ અને ભમરી બેસવાનો મહત્વનો સમય.', hi: 'कपास में कली (स्क्वायर) और फूल आने का मुख्य चरण।', en: 'Square formation and cotton bloom stage requiring careful pest scouting.' },
      { gu: 'ફૂલમાંથી જીંડવા બનીને કપાસના રેશા ભરાઈ રહ્યા છે.', hi: 'फूल से टिंडे बन रहे हैं और रेशे का विकास हो रहा है।', en: 'Green bolls swell and lint fibers mature inside the bolls.' },
      { gu: 'જીંડવા ફાટીને સફેદ કપાસ વીણી માટે સંપૂર્ણ તૈયાર.', hi: 'टिंडे खिलकर कपास चुनाई के लिए पूरी तरह तैयार।', en: 'Bolls burst open cleanly for dry picking.' }
    ),
    dailyFocus: PLANT_FOCUS_PROFILES['cotton'].dailyFocus
  },
  {
    key: 'groundnut',
    category: 'oilseed',
    photoUrl: '/assets/images/crop-groundnut.jpg',
    marketCommodity: 'Groundnut',
    defaultCycleDays: 110,
    germinationDays: 6,
    name: { gu: 'મગફળી', hi: 'मूँगफली', en: 'Groundnut' },
    stages: makeStages(
      { gu: 'મગફળી', hi: 'मूँगफली', en: 'Groundnut' },
      { gu: 'મગફળીના છોડમાં ડાળીઓ અને પાન ફેલાઈ રહ્યા છે.', hi: 'मूँगफली के पौधे की शाखाएँ और पत्तियाँ फैल रही हैं।', en: 'Groundnut branches spread close to the soil surface.' },
      { gu: 'પીળા ફૂલ આવ્યા પછી જમીનમાં સૂયા (Pegs) ઉતરવાનો સમય.', hi: 'पीले फूल आने के बाद ज़मीन में सूइयाँ (पेग) उतरने का समय।', en: 'Yellow flowers form and pegs enter loose topsoil.' },
      { gu: 'જમીનની અંદર સીંગ અને દાણા ભરાઈ રહ્યા છે.', hi: 'ज़मीन के अंदर फलियाँ और दाने भर रहे हैं।', en: 'Pods develop underground and kernels gain weight.' },
      { gu: 'સીંગના અંદરના ભાગે કાળા ડાઘ દેખાય ત્યારે ઉપાડવાની તૈયારી.', hi: 'फलियों के अंदर गहरे निशान दिखने पर खुदाई के लिए तैयार।', en: 'Pods mature with dark inner shell markings ready for lifting.' }
    ),
    dailyFocus: PLANT_FOCUS_PROFILES['groundnut'].dailyFocus
  },
  {
    key: 'wheat',
    category: 'cereal',
    photoUrl: '/assets/images/crop-wheat.jpg',
    marketCommodity: 'Wheat',
    defaultCycleDays: 120,
    germinationDays: 7,
    name: { gu: 'ઘઉં', hi: 'गेहूँ', en: 'Wheat' },
    stages: makeStages(
      { gu: 'ઘઉં', hi: 'गेहूँ', en: 'Wheat' },
      { gu: 'ઘઉંમાં તાજ મૂળ અને નવી ફૂટ (Tillers) વધી રહી છે.', hi: 'गेहूँ में ताज जड़ और नए कल्ले निकल रहे हैं।', en: 'Crown roots anchor and winter tillers multiply.' },
      { gu: 'ડૂંડા (કંટી) નીકળીને ફૂલ અવસ્થા શરૂ થાય છે.', hi: 'बालियाँ निकलकर फूल आने का समय शुरू होता है।', en: 'Wheat heads emerge and pollination takes place.' },
      { gu: 'દૂધિયા દાણામાંથી કઠણ દાણા બનવાનો તબક્કો.', hi: 'दूधिया अवस्था से दाना भरने और सख्त होने का चरण।', en: 'Milk and dough stages fill wheat kernels.' },
      { gu: 'સોનેરી ડૂંડા અને કઠણ દાણા કાપણી માટે તૈયાર.', hi: 'सुनहरी बालियाँ और सख्त दाने कटाई के लिए तैयार।', en: 'Golden ears and hard kernels ready for harvesting.' }
    ),
    dailyFocus: PLANT_FOCUS_PROFILES['wheat'].dailyFocus
  },
  {
    key: 'rice',
    category: 'cereal',
    photoUrl: '/assets/images/crop-rice.jpg',
    marketCommodity: 'Paddy(Dhan)(Common)',
    defaultCycleDays: 120,
    germinationDays: 6,
    name: { gu: 'ડાંગર (ચોખા)', hi: 'धान (चावल)', en: 'Rice' },
    stages: makeStages(
      { gu: 'ડાંગર', hi: 'धान', en: 'Rice' },
      { gu: 'ધરુ રોપણી પછી ડાંગરમાં ફૂટ અને પાન વધે છે.', hi: 'रोपाई के बाद धान में कल्ले और पत्तियाँ बढ़ती हैं।', en: 'Active tillering builds panicle-bearing stems.' },
      { gu: 'ડાંગરની કંટી નીકળવી અને ફૂલ બેસવા.', hi: 'धान की बाली निकलने और फूल आने का समय।', en: 'Panicle emergence and flowering.' },
      { gu: 'કંટીમાં ચોખાના દાણા ભરાઈ રહ્યા છે.', hi: 'बाली में चावल के दाने भर रहे हैं।', en: 'Grain filling across golden panicles.' },
      { gu: 'સોનેરી ડાંગર કાપણી અને ઝૂડવા માટે તૈયાર.', hi: 'सुनहरी धान कटाई और मड़ाई के लिए तैयार।', en: 'Mature paddy ready for draining and harvest.' }
    ),
    dailyFocus: PLANT_FOCUS_PROFILES['rice'].dailyFocus
  },
  {
    key: 'tomato',
    category: 'vegetable',
    photoUrl: '/assets/images/crop-vegetables.jpg',
    marketCommodity: 'Tomato',
    defaultCycleDays: 90,
    germinationDays: 7,
    name: { gu: 'ટામેટા', hi: 'टमाटर', en: 'Tomato' },
    stages: makeStages(
      { gu: 'ટામેટા', hi: 'टमाटर', en: 'Tomato' },
      { gu: 'ટામેટાના છોડ મજબૂત થાય છે અને ટેકા (Staking) ની જરૂર પડે છે.', hi: 'टमाटर के पौधे बढ़ रहे हैं और सहारे (स्टेकिंग) की ज़रूरत है।', en: 'Tomato stems branch out and benefit from staking.' },
      { gu: 'છોડ પર પીળા ફૂલ ખીલી રહ્યા છે.', hi: 'पौधे पर पीले फूल आ रहे हैं।', en: 'Yellow tomato flower clusters open for pollination.' },
      { gu: 'લીલા ટામેટા બેસીને કદમાં વધી રહ્યા છે.', hi: 'हरे टमाटर फल बन रहे हैं और आकार बढ़ रहा है।', en: 'Green fruits swell and begin turning toward color break.' },
      { gu: 'લાલ પાકેલા ટામેટા વીણી અને વેચાણ માટે તૈયાર.', hi: 'लाल पके टमाटर तुड़ाई और मंडी बिक्री के लिए तैयार।', en: 'Firm red ripe tomatoes ready for picking and grading.' }
    ),
    dailyFocus: PLANT_FOCUS_PROFILES['tomato'].dailyFocus
  },
  {
    key: 'potato',
    category: 'vegetable',
    photoUrl: '/assets/images/promo-sprout.jpg',
    marketCommodity: 'Potato',
    defaultCycleDays: 90,
    germinationDays: 10,
    name: { gu: 'બટાકા', hi: 'आलू', en: 'Potato' },
    stages: makeStages(
      { gu: 'બટાકા', hi: 'आलू', en: 'Potato' },
      { gu: 'પાળા પર પાન ભરાવદાર થાય છે અને માટી ચઢાવવાનો સમય.', hi: 'मेड़ों पर पत्तियाँ घनी हो रही हैं और मिट्टी चढ़ाने का समय।', en: 'Canopy fills out and earthing-up protects forming stolons.' },
      { gu: 'જમીન નીચે ગાંઠ બંધાવાની શરૂઆત અને ફૂલ આવવા.', hi: 'ज़मीन के नीचे कंद बनने और फूल आने की अवस्था।', en: 'Tuber initiation and occasional blossom formation.' },
      { gu: 'જમીનની અંદર બટાકાનું કદ ઝડપથી વધી રહ્યું છે.', hi: 'ज़मीन के अंदर आलू का आकार तेज़ी से बढ़ रहा है।', en: 'Rapid tuber bulking underground; keep tubers covered.' },
      { gu: 'વેલા સૂકાઈને છાલ મજબૂત થતાં બટાકા ખોદવા તૈયાર.', hi: 'पौधे सूखकर छिलका सख्त होने पर आलू खुदाई के लिए तैयार।', en: 'Skin cures cleanly for digging and storage.' }
    ),
    dailyFocus: PLANT_FOCUS_PROFILES['potato'].dailyFocus
  },
  {
    key: 'onion',
    category: 'vegetable',
    photoUrl: '/assets/images/crop-vegetables.jpg',
    marketCommodity: 'Onion',
    defaultCycleDays: 115,
    germinationDays: 8,
    name: { gu: 'ડુંગળી', hi: 'प्याज', en: 'Onion' },
    stages: makeStages(
      { gu: 'ડુંગળી', hi: 'प्याज', en: 'Onion' },
      { gu: 'લીલા ભૂંગળા જેવા પાનની વૃદ્ધિ થઈ રહી છે.', hi: 'प्याज की हरी नलिकाकार पत्तियाँ बढ़ रही हैं।', en: 'Tubular green leaves grow to support bulb size.' },
      { gu: 'મૂળ પાસે કંદ (ગાંઠ) બંધાવાની શરૂઆત.', hi: 'जड़ के पास प्याज का कंद बनना शुरू होता है।', en: 'Bulb initiation starts at the neck base.' },
      { gu: 'ડુંગળીની ગાંઠ ફૂલીને પૂર્ણ કદ લે છે.', hi: 'प्याज का कंद फूलकर पूरा आकार लेता है।', en: 'Bulbs swell rapidly with concentric layers.' },
      { gu: 'ડુંગળીની ડોક નમી જતાં લણણી માટે તૈયાર.', hi: 'प्याज की गर्दन झुकने पर खुदाई के लिए तैयार।', en: 'Tops fall over naturally indicating harvest readiness.' }
    ),
    dailyFocus: PLANT_FOCUS_PROFILES['onion'].dailyFocus
  },
  {
    key: 'chilli',
    category: 'spice',
    photoUrl: '/assets/images/crop-vegetables.jpg',
    marketCommodity: 'Chilli Red',
    defaultCycleDays: 130,
    germinationDays: 8,
    name: { gu: 'મરચા', hi: 'मिर्च', en: 'Chilli' },
    stages: makeStages(
      { gu: 'મરચા', hi: 'मिर्च', en: 'Chilli' },
      { gu: 'મરચાના છોડમાં ડાળીઓ અને પાનની મજબૂત વૃદ્ધિ.', hi: 'मिर्च के पौधे में शाखाओं और पत्तियों की अच्छी बढ़वार।', en: 'Branching canopy builds flower-bearing nodes.' },
      { gu: 'સફેદ ફૂલ આવવાની અને ફળ બેસવાની અવસ્થા.', hi: 'सफ़ेद फूल आने और फल लगने की अवस्था।', en: 'White blossoms open and set pods.' },
      { gu: 'લીલા અને લાલ મરચા ભરાઈને પાકી રહ્યા છે.', hi: 'हरी और लाल मिर्चें भरकर पक रही हैं।', en: 'Pods elongate and ripen.' },
      { gu: 'લીલા કે લાલ સૂકા મરચાની ક્રમશઃ વીણી.', hi: 'हरी या सूखी लाल मिर्च की क्रमशः तुड़ाई।', en: 'Sequential pickings for green or dry red pods.' }
    ),
    dailyFocus: PLANT_FOCUS_PROFILES['chilli'].dailyFocus
  },
  {
    key: 'brinjal',
    category: 'vegetable',
    photoUrl: '/assets/images/crop-vegetables.jpg',
    marketCommodity: 'Brinjal',
    defaultCycleDays: 120,
    germinationDays: 8,
    name: { gu: 'રીંગણ', hi: 'बैंगन', en: 'Brinjal' },
    stages: makeStages(
      { gu: 'રીંગણ', hi: 'बैंगन', en: 'Brinjal' },
      { gu: 'છોડમાં ડાળીઓ અને મોટા લીલા પાનની વૃદ્ધિ.', hi: 'पौधे में मज़बूत शाखाओं व चौड़ी पत्तियों का विकास।', en: 'Sturdy stems and broad leaves establish.' },
      { gu: 'જાંબલી ફૂલ આવવાનો તબક્કો.', hi: 'बैंगनी फूल आने का चरण।', en: 'Purple blossoms open across branches.' },
      { gu: 'ચમકદાર રીંગણનું કદ અને વજન વધી રહ્યું છે.', hi: 'चमकदार बैंगन का आकार और वज़न बढ़ रहा है।', en: 'Glossy fruits develop steadily.' },
      { gu: 'કોમળ અને ચમકદાર રીંગણની નિયમિત વીણી.', hi: 'कोमल व चमकदार बैंगन की नियमित तुड़ाई।', en: 'Regular pickings before seeds harden.' }
    ),
    dailyFocus: PLANT_FOCUS_PROFILES['brinjal'].dailyFocus
  },
  {
    key: 'cumin',
    category: 'spice',
    photoUrl: '/assets/images/crop-cumin.jpg',
    marketCommodity: 'Cummin Seed(Jeera)',
    defaultCycleDays: 105,
    germinationDays: 9,
    name: { gu: 'જીરું', hi: 'जीरा', en: 'Cumin' },
    stages: makeStages(
      { gu: 'જીરું', hi: 'जीरा', en: 'Cumin' },
      { gu: 'નાજુક પીંછા જેવા પાનની ધીમી અને ઠંડી વૃદ્ધિ.', hi: 'नाज़ुक बारीक पत्तियों की धीमी व ठंडी बढ़वार।', en: 'Fine feathery foliage develops in cool weather.' },
      { gu: 'સફેદ-ગુલાબી છત્રી જેવા ફૂલ બેસવાનો સંવેદનશીલ સમય.', hi: 'सफ़ेद-गुलाबी छतरी जैसे फूल आने का संवेदनशील समय।', en: 'Delicate umbels blossom; highly sensitive to humidity.' },
      { gu: 'છત્રીમાં સુગંધિત જીરાના દાણા ભરાઈ રહ્યા છે.', hi: 'छतरी में सुगंधित जीरे के दाने भर रहे हैं।', en: 'Aromatic seeds fill inside the umbels.' },
      { gu: 'છોડ પીળા-ભૂરા થતાં સવારના સમયે કાપણી.', hi: 'पौधे पीले-भूरे होने पर सुबह कटाई के लिए तैयार।', en: 'Plants turn golden-brown ready for morning harvest.' }
    ),
    dailyFocus: PLANT_FOCUS_PROFILES['cumin'].dailyFocus
  },
  {
    key: 'mango',
    category: 'fruit',
    photoUrl: '/assets/images/crop-vegetables.jpg',
    marketCommodity: 'Mango',
    defaultCycleDays: 160,
    germinationDays: 14,
    name: { gu: 'કેરી (આંબો)', hi: 'आम', en: 'Mango' },
    stages: makeStages(
      { gu: 'કેરી', hi: 'आम', en: 'Mango' },
      { gu: 'નવી કૂંપળો અને ઘેરા લીલા પાનનો વિકાસ.', hi: 'नई कोंपलों और गहरी हरी पत्तियों का विकास।', en: 'New vegetative flush matures into dark green leaves.' },
      { gu: 'મોર (મંજરી) આવવાનો મુખ્ય ઋતુગત તબક્કો.', hi: 'आम में बौर (मंजरी) आने का प्रमुख चरण।', en: 'Panicle emergence and mango flowering.' },
      { gu: 'મરવા (નાની કેરી) બેસીને કેરીનું કદ વધી રહ્યું છે.', hi: 'टिकोरे लगकर आम के फल का आकार बढ़ रहा है।', en: 'Fruit set and rapid fruit enlargement.' },
      { gu: 'પરિપક્વ કેરી વેડા અને પકવવા માટે તૈયાર.', hi: 'परिपक्व आम तुड़ाई के लिए तैयार।', en: 'Mature fruits ready for careful stalk-cut harvesting.' }
    ),
    dailyFocus: PLANT_FOCUS_PROFILES['mango'].dailyFocus
  },
  {
    key: 'banana',
    category: 'fruit',
    photoUrl: '/assets/images/crop-vegetables.jpg',
    marketCommodity: 'Banana',
    defaultCycleDays: 300,
    germinationDays: 14,
    name: { gu: 'કેળા', hi: 'केला', en: 'Banana' },
    stages: makeStages(
      { gu: 'કેળા', hi: 'केला', en: 'Banana' },
      { gu: 'મોટા પાન અને મજબૂત થડનો સતત વિકાસ.', hi: 'बड़ी पत्तियों और मज़बूत तने का निरंतर विकास।', en: 'Broad leaves unfurl and pseudostem thickens.' },
      { gu: 'કેળફૂલ (લૂમ) નીકળવાનો તબક્કો.', hi: 'केले का फूल (घौद) निकलने का चरण।', en: 'Shooting of banana inflorescence.' },
      { gu: 'લૂમમાં કેળાના ફળ ભરાઈ રહ્યા છે.', hi: 'घौद में केले की फलियाँ भर रही हैं।', en: 'Bunch hands fill and gain weight; propping helps.' },
      { gu: 'પૂર્ણ ભરાયેલી લૂમ કાપણી માટે તૈયાર.', hi: 'पूरी तरह भरी घौद कटाई के लिए तैयार।', en: 'Bunch angles round out ready for harvest.' }
    ),
    dailyFocus: PLANT_FOCUS_PROFILES['banana'].dailyFocus
  },
  {
    key: 'papaya',
    category: 'fruit',
    photoUrl: '/assets/images/crop-vegetables.jpg',
    marketCommodity: 'Papaya',
    defaultCycleDays: 240,
    germinationDays: 12,
    name: { gu: 'પપૈયા', hi: 'पपीता', en: 'Papaya' },
    stages: makeStages(
      { gu: 'પપૈયા', hi: 'पपीता', en: 'Papaya' },
      { gu: 'થડ ઊંચું અને મજબૂત થઈ રહ્યું છે.', hi: 'तना ऊँचा और मज़बूत हो रहा है।', en: 'Stem thickens and crown leaves expand rapidly.' },
      { gu: 'થડ પર ફૂલ બેસવાની શરૂઆત.', hi: 'तने पर फूल आने की शुरुआत।', en: 'Flowering along the upper trunk nodes.' },
      { gu: 'થડ પર પપૈયાના ફળની હાર વધી રહી છે.', hi: 'तने पर पपीते के फल भर रहे हैं।', en: 'Fruits stack along trunk and expand steadily.' },
      { gu: 'ફળ પર પીળી ઝાંય આવતાં વીણી માટે તૈયાર.', hi: 'फल पर पीली धारियाँ दिखने पर तुड़ाई के लिए तैयार।', en: 'Fruits show yellow color break ready for picking.' }
    ),
    dailyFocus: PLANT_FOCUS_PROFILES['papaya'].dailyFocus
  },
  {
    key: 'other',
    category: 'other',
    photoUrl: '/assets/images/promo-sprout.jpg',
    marketCommodity: 'Wheat',
    defaultCycleDays: 90,
    germinationDays: 7,
    name: { gu: 'અન્ય પાક / છોડ', hi: 'अन्य फसल / पौधा', en: 'Other Plant / Crop' },
    stages: makeStages(
      { gu: 'તમારો પાક', hi: 'आपकी फसल', en: 'Your Crop' },
      { gu: 'છોડમાં ડાળીઓ અને પાનનો સારો વિકાસ.', hi: 'पौधे में शाखाओं और पत्तियों की बढ़वार।', en: 'Leafy canopy and root system expand.' },
      { gu: 'છોડ પર ફૂલ આવવાનો તબક્કો.', hi: 'पौधे पर फूल आने का चरण।', en: 'Flowering and pollination window.' },
      { gu: 'ફળ કે દાણા વિકાસ પામી રહ્યા છે.', hi: 'फल या दाने विकसित हो रहे हैं।', en: 'Fruit, pod, or grain filling.' },
      { gu: 'પાક લણણી / કાપણી માટે તૈયાર.', hi: 'फसल कटाई के लिए तैयार।', en: 'Crop ready for harvesting.' }
    ),
    dailyFocus: PLANT_FOCUS_PROFILES['other'].dailyFocus
  }
];

export function findPlantTemplate(cropKeyOrName: string): PlantTemplate {
  const normalized = cropKeyOrName.trim().toLocaleLowerCase();
  return PLANT_TEMPLATES.find(t =>
    t.key === normalized
    || t.name.en.toLocaleLowerCase() === normalized
    || t.name.gu === cropKeyOrName.trim()
    || t.name.hi === cropKeyOrName.trim()
  ) ?? PLANT_TEMPLATES[PLANT_TEMPLATES.length - 1];
}

export function computePlantAgeDays(sowingDate: string, today = new Date()): number {
  return cropDayForDate(sowingDate, today);
}

export function computePlantStages(plant: PlantRecord, today = new Date()): ComputedPlantStage[] {
  const template = findPlantTemplate(plant.cropKey || plant.name);
  const total = Math.max(15, plant.cycleDays || template.defaultCycleDays);
  const age = computePlantAgeDays(plant.sowingDate, today);
  const progress = age < 1 ? 0 : Math.min(1, age / total);

  let currentAssigned = false;
  return template.stages.map((stage, index) => {
    const startDay = stage.order === 1 ? 0 : Math.max(1, Math.round(stage.startPct * total) + 1);
    const endDay = Math.max(startDay, Math.round(stage.endPct * total));
    const startDate = startDay > 0 ? cropDateForDay(plant.sowingDate, startDay) : plant.sowingDate;
    const endDate = endDay > 0 ? cropDateForDay(plant.sowingDate, endDay) : plant.sowingDate;

    let status: 'completed' | 'current' | 'upcoming' = 'upcoming';
    if (age < 1) {
      status = index === 0 ? 'current' : 'upcoming';
    } else if (progress > stage.endPct && index < template.stages.length - 1) {
      status = 'completed';
    } else if (!currentAssigned && (progress <= stage.endPct || index === template.stages.length - 1)) {
      status = 'current';
      currentAssigned = true;
    }

    return { ...stage, startDay, endDay, startDate, endDate, status };
  });
}

export function buildPlantDailyTasks(
  plant: PlantRecord,
  lang: LanguageCode,
  weather: PlantWeatherDetail | null,
  completedKeys: string[]
): PlantDailyTask[] {
  const template = findPlantTemplate(plant.cropKey || plant.name);
  const age = Math.max(1, computePlantAgeDays(plant.sowingDate));
  const stages = computePlantStages(plant);
  const current = stages.find(s => s.status === 'current') ?? stages[stages.length - 1];
  const rainLikely = (weather?.rainProbability ?? 0) >= 50 || (weather?.weatherCode ?? 0) >= 51;
  const highWind = (weather?.windSpeed ?? 0) >= 15;
  const highTemp = (weather?.temperature ?? 0) >= 37;

  const slotLabels = {
    morning: lang === 'gu' ? 'સવાર (6–9 AM)' : lang === 'hi' ? 'सुबह (6–9 AM)' : 'Morning (6–9 AM)',
    afternoon: lang === 'gu' ? 'બપોર (12–3 PM)' : lang === 'hi' ? 'दोपहर (12–3 PM)' : 'Afternoon (12–3 PM)',
    evening: lang === 'gu' ? 'સાંજ (4–6 PM)' : lang === 'hi' ? 'शाम (4–6 PM)' : 'Evening (4–6 PM)'
  };

  const focusKey = current.order <= 4 ? 'early' : current.order <= 6 ? 'vegetative' : current.order <= 8 ? 'flowering' : 'maturity';

  const t1Title = lang === 'gu'
    ? `${plant.name}: પાન અને જીવાત નિરીક્ષણ`
    : lang === 'hi'
      ? `${plant.name}: पत्तियों व कीट का निरीक्षण`
      : `${plant.name}: Inspect leaves for pest & disease symptoms`;

  const t2Title = rainLikely
    ? (lang === 'gu' ? 'વરસાદની શક્યતા: પિયત ટાળો અને નિતાર તપાસો' : lang === 'hi' ? 'बारिश की संभावना: सिंचाई टालें व जल निकास जाँचें' : 'Rain forecast: Hold irrigation & check field drainage')
    : (lang === 'gu' ? `જમીન ભેજ તપાસ (${plant.soilType || 'ખેતર'})` : lang === 'hi' ? `मिट्टी नमी जाँच (${plant.soilType || 'खेत'})` : `Check soil moisture before irrigation`);

  const t3Title = (rainLikely || highWind || highTemp)
    ? (lang === 'gu' ? 'તાપમાન/પવન/વરસાદમાં દવા છંટકાવ ટાળો' : lang === 'hi' ? 'तेज़ धूप, हवा या बारिश में छिड़काव से बचें' : 'Avoid spraying during heat, wind, or rain')
    : (lang === 'gu' ? `${current.title[lang]} તબક્કાની કાળજી` : lang === 'hi' ? `${current.title[lang]} चरण की देखभाल` : `Stage care: ${current.title[lang]}`);

  const t4Title = lang === 'gu'
    ? 'પીળા પાન અને છોડની વૃદ્ધિ તપાસો'
    : lang === 'hi'
      ? 'पीली पत्तियाँ और पौध बढ़वार जाँचें'
      : 'Check plant growth & inspect for yellowing leaves';

  const t5Title = lang === 'gu'
    ? 'આગામી હવામાન અને ફોટો પ્રગતિ નોંધો'
    : lang === 'hi'
      ? 'आगामी मौसम जाँचें व बढ़वार फोटो जोड़ें'
      : 'Check upcoming weather & log plant photo';

  const tasks: Omit<PlantDailyTask, 'completed'>[] = [
    {
      key: 'morning_pest',
      slot: 'morning',
      slotLabel: slotLabels.morning,
      title: t1Title,
      explanation: template.dailyFocus[focusKey][lang],
      importance: 'high',
      recommendedTime: slotLabels.morning,
      materials: lang === 'gu' ? 'કોઈ સાધન નહીં — માત્ર પાનની નીચેની બાજુ તપાસો' : lang === 'hi' ? 'कोई सामग्री नहीं — केवल पत्तियों के नीचे देखें' : 'Visual check & magnifying lens if available',
      reason: lang === 'gu'
        ? `આજે વાવણી પછીનો ${age}મો દિવસ છે (${current.title.gu}). સવારે જીવાત સરળતાથી દેખાય છે.`
        : lang === 'hi'
          ? `आज बुवाई के बाद ${age}वाँ दिन है (${current.title.hi})। सुबह कीट आसानी से दिखते हैं।`
          : `Day ${age} after sowing (${current.title.en}); early morning scouting catches pests early.`
    },
    {
      key: 'morning_moisture',
      slot: 'morning',
      slotLabel: slotLabels.morning,
      title: t2Title,
      explanation: rainLikely
        ? (lang === 'gu' ? `વરસાદની શક્યતા ${weather?.rainProbability ?? 50}% હોવાથી વધારાનું પાણી ન આપો.` : lang === 'hi' ? `बारिश की संभावना ${weather?.rainProbability ?? 50}% है, अतिरिक्त पानी न दें।` : `${weather?.rainProbability ?? 50}% rain chance forecast—prevent waterlogging.`)
        : (lang === 'gu' ? `જમીનમાં 3–4 ઇંચ ઊંડે ભેજ તપાસીને જ ${plant.irrigationType || 'સિંચાઈ'} આપો.` : lang === 'hi' ? `मिट्टी में 3–4 इंच गहराई पर नमी देखकर ही सिंचाई करें।` : `Test moisture 3–4 inches deep before running ${plant.irrigationType || 'irrigation'}.`),
      importance: 'high',
      recommendedTime: slotLabels.morning,
      materials: lang === 'gu' ? 'ખુરપી અને પિયત લાઇન' : lang === 'hi' ? 'खुरपी व सिंचाई लाइन' : 'Hand trowel & irrigation line check',
      reason: lang === 'gu'
        ? 'વધુ કે ઓછું પાણી પાકની વૃદ્ધિ અને મૂળ પર અસર કરે છે.'
        : lang === 'hi'
          ? 'कम या अधिक पानी जड़ों और पौधे की बढ़वार को प्रभावित करता है।'
          : 'Balanced soil moisture protects root health and stage growth.'
    },
    {
      key: 'afternoon_safety',
      slot: 'afternoon',
      slotLabel: slotLabels.afternoon,
      title: t3Title,
      explanation: current.activities[lang],
      importance: (rainLikely || highWind || highTemp) ? 'high' : 'medium',
      recommendedTime: slotLabels.afternoon,
      materials: lang === 'gu' ? 'ખુરપી, ટેકાની દોરી (જરૂર મુજબ)' : lang === 'hi' ? 'निराई खुरपी, सहारा सुतली' : 'Weeding trowel / twine as needed',
      reason: (rainLikely || highWind || highTemp)
        ? (lang === 'gu' ? 'બપોરની ગરમી અથવા પવનમાં દવા ઉડી જાય છે અને પાન બળી શકે છે.' : lang === 'hi' ? 'तेज़ धूप या हवा में दवा उड़ जाती है और पत्तियाँ झुलस सकती हैं।' : 'Heat, high winds, or rain reduce spray effectiveness and risk leaf scorch.')
        : (lang === 'gu' ? 'તબક્કા મુજબની કામગીરી સમયસર કરવાથી ઉપજ વધે છે.' : lang === 'hi' ? 'चरण के अनुसार कार्य करने से उपज बेहतर होती है।' : 'Timely stage management improves crop health and yield.')
    },
    {
      key: 'afternoon_yellow_check',
      slot: 'afternoon',
      slotLabel: slotLabels.afternoon,
      title: t4Title,
      explanation: lang === 'gu'
        ? 'નીચેના અને ઉપરના પાન પીળા પડતા હોય, ડાઘ હોય કે વૃદ્ધિ ધીમી લાગે તો તરત નોંધ કરો.'
        : lang === 'hi'
          ? 'निचली या ऊपरी पत्तियों में पीलापन, धब्बे या धीमी बढ़वार की जाँच करें।'
          : 'Look for yellowing leaves, spots, or wilting and separate soil vs nutrient stress.',
      importance: 'medium',
      recommendedTime: slotLabels.afternoon,
      materials: lang === 'gu' ? 'ખેતર નિરીક્ષણ' : lang === 'hi' ? 'खेत निरीक्षण' : 'Field observation',
      reason: lang === 'gu'
        ? 'પીળા પાન પાણીની અછત/વધારો અથવા પોષણની ઊણપનો પ્રથમ સંકેત હોય છે.'
        : lang === 'hi'
          ? 'पीली पत्तियाँ पानी असंतुलन या पोषक कमी का शुरुआती संकेत होती हैं।'
          : 'Leaf yellowing is an early indicator of moisture stress or nutrient deficiency.'
    },
    {
      key: 'evening_log',
      slot: 'evening',
      slotLabel: slotLabels.evening,
      title: t5Title,
      explanation: weather
        ? (lang === 'gu' ? `આજનું તાપમાન ${weather.temperature}°C, વરસાદ શક્યતા ${weather.rainProbability}% છે — સાંજે ફોટો નોંધ ઉમેરો.` : lang === 'hi' ? `आज तापमान ${weather.temperature}°C, बारिश ${weather.rainProbability}% — शाम को फोटो रिकॉर्ड करें।` : `Current weather: ${weather.temperature}°C, ${weather.rainProbability}% rain chance — record progress photo.`)
        : (lang === 'gu' ? 'સાંજે છોડનો ફોટો અપલોડ કરો અને હવામાન વિભાગમાં આગાહી તપાસો.' : lang === 'hi' ? 'शाम को पौधे की फोटो जोड़ें व आगामी मौसम देखें।' : 'Upload an evening plant photo and refresh local weather forecast.'),
      importance: 'medium',
      recommendedTime: slotLabels.evening,
      materials: lang === 'gu' ? 'મોબાઇલ કેમેરા' : lang === 'hi' ? 'मोबाइल कैमरा' : 'Phone camera',
      reason: lang === 'gu'
        ? 'નિયમિત ફોટો અને હવામાન તપાસથી રોગ અને નુકસાન વહેલા અટકાવી શકાય છે.'
        : lang === 'hi'
          ? 'नियमित फोटो और मौसम जाँच से रोग व नुकसान समय रहते रोके जा सकते हैं।'
          : 'Consistent photo logs and forecast checks prevent weather and disease surprises.'
    }
  ];

  return tasks.map(t => ({ ...t, completed: completedKeys.includes(t.key) }));
}

export function buildAutoCalendarEvents(plant: PlantRecord, lang: LanguageCode): PlantCalendarEvent[] {
  if (!plant.sowingDate) return [];
  const template = findPlantTemplate(plant.cropKey || plant.name);
  const total = Math.max(20, plant.cycleDays || template.defaultCycleDays);
  const events: PlantCalendarEvent[] = [
    {
      id: 1,
      date: plant.sowingDate,
      title: lang === 'gu' ? `વાવણી: ${plant.name}` : lang === 'hi' ? `बुवाई: ${plant.name}` : `Sowing: ${plant.name}`,
      category: 'sowing',
      completed: computePlantAgeDays(plant.sowingDate) >= 1,
      isAuto: true
    },
    {
      id: 2,
      date: cropDateForDay(plant.sowingDate, template.germinationDays),
      title: lang === 'gu' ? 'અંદાજિત અંકુરણ તપાસ' : lang === 'hi' ? 'अनुमानित अंकुरण जाँच' : 'Expected Germination Check',
      category: 'germination',
      completed: computePlantAgeDays(plant.sowingDate) >= template.germinationDays,
      isAuto: true
    },
    {
      id: 3,
      date: cropDateForDay(plant.sowingDate, Math.round(total * 0.25)),
      title: lang === 'gu' ? 'ખાતર અને નીંદામણ તબક્કો' : lang === 'hi' ? 'खाद और निराई चरण' : 'Fertilizer & Weeding Window',
      category: 'fertilizer',
      completed: computePlantAgeDays(plant.sowingDate) >= Math.round(total * 0.25),
      isAuto: true
    },
    {
      id: 4,
      date: cropDateForDay(plant.sowingDate, Math.round(total * 0.42)),
      title: lang === 'gu' ? 'રોગ અને જીવાત નિરીક્ષણ' : lang === 'hi' ? 'रोग व कीट निरीक्षण' : 'Crop Pest Inspection',
      category: 'inspection',
      completed: computePlantAgeDays(plant.sowingDate) >= Math.round(total * 0.42),
      isAuto: true
    },
    {
      id: 5,
      date: cropDateForDay(plant.sowingDate, Math.round(total * 0.58)),
      title: lang === 'gu' ? 'ફૂલ અવસ્થા અને પિયત સંભાળ' : lang === 'hi' ? 'फूल अवस्था व सिंचाई देखभाल' : 'Flowering & Irrigation Care',
      category: 'flowering',
      completed: computePlantAgeDays(plant.sowingDate) >= Math.round(total * 0.58),
      isAuto: true
    },
    {
      id: 6,
      date: plant.expectedHarvestDate || cropDateForDay(plant.sowingDate, total),
      title: lang === 'gu' ? 'અંદાજિત લણણી / કાપણી' : lang === 'hi' ? 'अनुमानित कटाई' : 'Expected Harvest Date',
      category: 'harvest',
      completed: computePlantAgeDays(plant.sowingDate) >= total,
      isAuto: true
    }
  ];
  return events.filter(e => !!e.date);
}
