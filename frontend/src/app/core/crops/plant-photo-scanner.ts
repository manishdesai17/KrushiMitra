import type { LanguageCode } from '../i18n/language.service';

export interface PhotoPixelMetrics {
  width: number;
  height: number;
  avgBrightness: number;
  contrastScore: number;
  greenRatio: number;
  yellowRatio: number;
  brownRatio: number;
  isUnclear: boolean;
}

export interface CropScanReport {
  status: 'healthy' | 'attention' | 'unclear';
  statusLabel: string;
  cropAndStage: string;
  healthCheck: string;
  problemDetection: string;
  healthySummary: string;
  causeAndSolution: string;
  stepByStepActions: string[];
  dailyMonitoring: string[];
  advisorNote: string;
  confidenceNote?: string;
  spokenSummary: string;
}

export interface BuildScanReportInput {
  cropName: string;
  plantPart?: string;
  knownStageName?: string;
  knownAgeDays?: number;
  symptoms: string;
  metrics: PhotoPixelMetrics | null;
  backendAiNote?: string;
  lang: LanguageCode;
}

export function inspectImageDataUrl(dataUrl: string): Promise<PhotoPixelMetrics | null> {
  return new Promise(resolve => {
    if (typeof document === 'undefined' || !dataUrl) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      try {
        const size = 96;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);
        resolve(computeMetricsFromRgba(data, img.naturalWidth || size, img.naturalHeight || size));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

export function computeMetricsFromRgba(
  rgba: Uint8ClampedArray,
  width: number,
  height: number
): PhotoPixelMetrics {
  const totalPixels = Math.max(1, rgba.length / 4);
  let brightnessSum = 0;
  let greenCount = 0;
  let yellowCount = 0;
  let brownCount = 0;
  let minLum = 255;
  let maxLum = 0;

  for (let i = 0; i < rgba.length; i += 4) {
    const r = rgba[i];
    const g = rgba[i + 1];
    const b = rgba[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    brightnessSum += lum;
    if (lum < minLum) minLum = lum;
    if (lum > maxLum) maxLum = lum;

    if (g > r + 10 && g > b + 12 && g > 55) {
      greenCount++;
    } else if (r > 135 && g > 125 && b < 110 && Math.abs(r - g) < 55) {
      yellowCount++;
    } else if (r > 65 && r < 175 && g >= 35 && g < r - 12 && b < g + 15) {
      brownCount++;
    }
  }

  const avgBrightness = Math.round(brightnessSum / totalPixels);
  const contrastScore = Math.round(maxLum - minLum);
  const greenRatio = greenCount / totalPixels;
  const yellowRatio = yellowCount / totalPixels;
  const brownRatio = brownCount / totalPixels;

  const isUnclear =
    width < 120 || height < 120
    || avgBrightness < 32
    || avgBrightness > 242
    || contrastScore < 28;

  return {
    width,
    height,
    avgBrightness,
    contrastScore,
    greenRatio,
    yellowRatio,
    brownRatio,
    isUnclear
  };
}

export function buildStructuredPlantScanReport(input: BuildScanReportInput): CropScanReport {
  const { cropName, plantPart, knownStageName, knownAgeDays, symptoms, metrics, backendAiNote, lang } = input;
  const trimmedSymptoms = symptoms.trim();
  const hasYellowOrSpotSymptoms = /yellow|spot|curl|wilt|pest|insect|rot|fung|blight|પીળા|ટપક|દાગ|ઇયળ|જીવાત|કોકડ|સડો|સુકારો|पीला|धब्बा|कीट|सड़न/i.test(trimmedSymptoms);
  const gu = lang === 'gu';
  const hi = lang === 'hi';

  const agePart = knownAgeDays && knownAgeDays > 0
    ? (gu ? ` (વાવણી પછીનો દિવસ ${knownAgeDays})` : hi ? ` (बुवाई के बाद दिन ${knownAgeDays})` : ` (Day ${knownAgeDays} after sowing)`)
    : '';
  const stagePart = knownStageName
    ? (gu ? `${knownStageName}${agePart}` : hi ? `${knownStageName}${agePart}` : `${knownStageName}${agePart}`)
    : (gu ? 'ફોટા પરથી ચોક્કસ ઉંમર/તબક્કો અંદાજિત છે; ચોકસાઈ માટે મારી પાક યાત્રામાં વાવણી તારીખ ઉમેરો.' : hi ? 'फोटो से सटीक दिन अनुमानित हैं; सटीकता के लिए फसल यात्रा में बुवाई तिथि जोड़ें।' : 'Exact growth day depends on sowing date; add this crop in My Crop Journey for exact stage tracking.');

  const partPart = plantPart
    ? (gu ? ` · ભાગ: ${plantPart}` : hi ? ` · भाग: ${plantPart}` : ` · Part: ${plantPart}`)
    : '';
  const cropAndStage = gu
    ? `પાક: ${cropName}${partPart}. તબક્કો: ${stagePart}`
    : hi
      ? `फसल: ${cropName}${partPart}। चरण: ${stagePart}`
      : `Crop: ${cropName}${partPart}. Stage: ${stagePart}`;

  const noFoliageInFrame = metrics
    ? (metrics.greenRatio < 0.06 && metrics.yellowRatio < 0.12 && !trimmedSymptoms)
    : false;

  if (metrics?.isUnclear || noFoliageInFrame) {
    const statusLabel = gu
      ? '📷 ફોટો અસ્પષ્ટ છે અથવા પાકના પાન સ્પષ્ટ દેખાતા નથી — સાફ ફોટો ફરી અપલોડ કરો'
      : hi
        ? '📷 फोटो स्पष्ट नहीं है या फसल की पत्तियाँ साफ़ नहीं दिख रहीं — साफ़ फोटो दोबारा अपलोड करें'
        : '📷 Photo Unclear or Leaf Not Visible — Upload Another Photo';

    const advisorNote = backendAiNote || '';
    const spokenSummary = gu
      ? `${statusLabel}. ${cropAndStage}. આ ફોટામાં પાકના પાન સ્પષ્ટ દેખાતા નથી, તેથી ખોટું નિદાન આપવું યોગ્ય નથી. કૃપા કરીને સવારના સૂર્યપ્રકાશમાં પાનનો નજીકનો સાફ ફોટો ફરી અપલોડ કરો.`
      : hi
        ? `${statusLabel}. इस फोटो में फसल की पत्तियाँ साफ़ नहीं दिख रहीं, इसलिए गलत निदान नहीं दिया गया है। दिन की रोशनी में पत्ती का नज़दीकी साफ़ फोटो अपलोड करें।`
        : `${statusLabel}. Leaf detail is not clearly visible in this image, so no diagnosis is guessed. Upload a bright daylight close-up of the crop leaf.`;

    return {
      status: 'unclear',
      statusLabel,
      cropAndStage,
      healthCheck: gu
        ? 'ફોટામાં અપૂરતો પ્રકાશ, ધૂંધળાપણું અથવા ખૂબ ઓછું રિઝોલ્યુશન હોવાથી પાનની નસો, રંગ કે જીવાત સ્પષ્ટ દેખાતી નથી.'
        : hi
          ? 'फोटो में कम रोशनी या धुंधलेपन के कारण पत्तियों का रंग और लक्षण स्पष्ट नहीं दिख रहे हैं।'
          : 'Low light, blur, or low resolution prevents inspecting leaf veins, surface spots, or insects accurately.',
      problemDetection: gu
        ? 'અસ્પષ્ટ ફોટા પરથી કોઈ રોગ કે જીવાતની ઓળખ કરવી વૈજ્ઞાનિક રીતે યોગ્ય નથી — ખોટી માહિતી આપવામાં આવી નથી.'
        : hi
          ? 'अस्पष्ट फोटो से किसी रोग की पुष्टि नहीं की जा सकती — कोई गलत अनुमान नहीं दिया गया है।'
          : 'Cannot confirm or invent any plant disease from an unclear image.',
      healthySummary: gu
        ? 'ફોટો અસ્પષ્ટ હોવાથી છોડ સ્વસ્થ છે કે નહીં તે નક્કી કરી શકાયું નથી.'
        : hi
          ? 'फोटो स्पष्ट न होने से पौधे की स्वस्थ स्थिति तय नहीं की जा सकी।'
          : 'Plant health cannot be confirmed until a clear daylight image is provided.',
      causeAndSolution: gu
        ? 'છાંયા વગરના ખુલ્લા સૂર્યપ્રકાશમાં પાનની ઉપર અને નીચેની બંને બાજુનો ફોટો લો જેથી સાચી તપાસ થઈ શકે.'
        : hi
          ? 'बिना तेज़ परछाई के दिन के उजाले में पत्ती के ऊपर और नीचे दोनों का साफ़ फोटो लें।'
          : 'Take a sharp daylight photo of both upper and lower leaf surfaces plus the whole plant.',
      stepByStepActions: gu ? [
        '1. કેમેરાનો લેન્સ સાફ કરો અને પાનથી 15–25 સે.મી. દૂર રાખીને ફોકસ કરો.',
        '2. અસરગ્રસ્ત પાન (ઉપર અને નીચે) તેમજ આખા છોડનો અલગ ફોટો પાડો.',
        '3. નીચેના લક્ષણોના ખાનામાં પાન ક્યારથી અને કયા ભાગમાં બદલાયા તે લખો.',
        '4. સાફ ફોટો અપલોડ કરીને ફરી સ્કેન કરો.'
      ] : hi ? [
        '1. कैमरा लेंस साफ़ करें और पत्ती से 15–25 सेमी दूरी पर फोकस करें।',
        '2. पत्ती के ऊपर-नीचे व पूरे पौधे का उजाले में फोटो लें।',
        '3. नीचे लक्षण लिखकर दोबारा स्कैन करें।'
      ] : [
        '1. Clean the camera lens and hold steady 15–25 cm from the leaf.',
        '2. Capture both the whole plant and a sharp leaf close-up in daylight.',
        '3. Add visible symptom notes and re-run the scan.'
      ],
      dailyMonitoring: gu ? [
        'આજે: હાથથી પાનની નીચે જીવાત કે જાળાં દેખાય છે કે નહીં તે રૂબરૂ તપાસો.',
        'આવતીકાલે: સવારે 8 વાગ્યાની કુદરતી રોશનીમાં નવો ફોટો લઈ ફરી અપલોડ કરો.'
      ] : hi ? [
        'आज: खेत में जाकर पत्तियों के नीचे कीट व धब्बे स्वयं जाँचें।',
        'कल: सुबह की रोशनी में साफ़ फोटो लेकर दोबारा अपलोड करें।'
      ] : [
        'Today: Visually inspect leaf undersides and stem base directly in the field.',
        'Tomorrow: Re-take and upload a bright morning close-up photo.'
      ],
      advisorNote,
      spokenSummary
    };
  }

  const yellowFlag = (metrics ? metrics.yellowRatio >= 0.10 : false) || /yellow|પીળા|પીળાશ|पीला/i.test(trimmedSymptoms);
  const spotFlag = (metrics ? metrics.brownRatio >= 0.08 : false) || hasYellowOrSpotSymptoms;
  const dryStressFlag = metrics ? (metrics.yellowRatio + metrics.brownRatio > metrics.greenRatio && metrics.greenRatio >= 0.05) : false;
  const lowFoliageEvidence = metrics ? (metrics.greenRatio < 0.08 && !spotFlag && !yellowFlag) : false;
  const issueDetected = spotFlag || yellowFlag || dryStressFlag || trimmedSymptoms.length >= 10;

  if (!issueDetected && !lowFoliageEvidence) {
    const statusLabel = gu
      ? '✅ છોડ તંદુરસ્ત દેખાય છે (Plant is Healthy)'
      : hi
        ? '✅ पौधा स्वस्थ दिख रहा है (Plant is Healthy)'
        : '✅ Plant is Healthy (No Visible Stress Signs)';

    const greenPct = metrics ? Math.round(metrics.greenRatio * 100) : 0;
    const healthCheck = gu
      ? `ફોટામાં મુખ્યત્વે તાજો લીલો રંગ (~${greenPct}% લીલો ભાગ) દેખાય છે અને પાન પર ગંભીર પીળાશ કે કાળા/ભૂરા ડાઘના સ્પષ્ટ સંકેત દેખાતા નથી.`
      : hi
        ? `फोटो में मुख्य रूप से ताज़ा हरा रंग (~${greenPct}% हरा भाग) दिखता है और पत्तियों पर गंभीर धब्बे या पीलापन नहीं दिख रहा।`
        : `Foliage shows healthy green tone (~${greenPct}% green canopy pixels) without major yellowing or necrotic spotting.`;

    const healthySummary = gu
      ? 'છોડ તંદુરસ્ત છે (Plant is Healthy): ફોટાના દ્રશ્ય મુજબ પાનનો કુદરતી લીલો રંગ જળવાયેલો છે અને હાલ કોઈ ગંભીર રોગ કે સૂકાવાના લક્ષણો દેખાતા નથી. (નોંધ: મૂળના રોગ કે અંદરના જીવાત માટે ખેતરમાં રૂબરૂ તપાસ ચાલુ રાખવી.)'
      : hi
        ? 'पौधा स्वस्थ है (Plant is Healthy): उपलब्ध फोटो में पत्तियों का हरा रंग सामान्य है और कोई बड़ा रोग लक्षण नहीं दिखा।'
        : 'Plant is Healthy: Visible foliage color looks uniform and green with no strong signs of blight or severe chlorosis.';

    return {
      status: 'healthy',
      statusLabel,
      cropAndStage,
      healthCheck,
      problemDetection: gu
        ? 'કોઈ સ્પષ્ટ રોગ, જીવાત કે તીવ્ર પોષણ ઉણપના લક્ષણ ફોટામાં દેખાતા નથી.'
        : hi
          ? 'फोटो में किसी स्पष्ट रोग, कीट या पोषक कमी के लक्षण नहीं दिख रहे हैं।'
          : 'No obvious fungal spots, leaf scorch, or severe deficiency signs visible in the photo.',
      healthySummary,
      causeAndSolution: gu
        ? 'પાક હાલ સારી સ્થિતિમાં છે, તેથી બિનજરૂરી રાસાયણિક દવાનો છંટકાવ ટાળો અને નિયમિત સંભાળ ચાલુ રાખો.'
        : hi
          ? 'फसल अभी अच्छी स्थिति में है, इसलिए अनावश्यक छिड़काव से बचें और नियमित देखभाल रखें।'
          : 'No chemical intervention needed right now; maintain balanced moisture and preventive monitoring.',
      stepByStepActions: gu ? [
        '1. બિનજરૂરી દવા કે વધુ પડતા યુરિયાનો છંટકાવ કરશો નહીં.',
        '2. જમીનમાં 3–4 ઇંચ ઊંડે ભેજ તપાસીને જરૂર હોય ત્યારે જ હળવું પિયત આપો.',
        '3. ખેતરના સેઢા-પાળા નીંદામણ-મુક્ત રાખો જેથી ચૂસિયાં જીવાત ન વધે.',
        '4. જો પાનની નીચે કોઈ ઇયળ દેખાય તો અલગ નજીકનો ફોટો લઈ ફરી તપાસ કરો.'
      ] : hi ? [
        '1. अनावश्यक रासायनिक दवा या अधिक यूरिया न डालें।',
        '2. मिट्टी में 3–4 इंच नमी देखकर ही सिंचाई दें।',
        '3. खेत की मेड़ें खरपतवार-रहित रखें।'
      ] : [
        '1. Avoid unnecessary chemical sprays or excess nitrogen.',
        '2. Check root-zone soil moisture before scheduling irrigation.',
        '3. Keep field borders clean to prevent sucking pest buildup.'
      ],
      dailyMonitoring: gu ? [
        'આવતીકાલે: સવારે 7–9 વાગ્યે પાનની નીચેની બાજુ સફેદ માખી કે મોલો નથી ને તે તપાસો.',
        'આગામી 3–5 દિવસ: નવા નીકળતા પાનનો રંગ અને ફૂલ/કળીની વૃદ્ધિ તપાસો અને નવો ફોટો અપલોડ કરો.'
      ] : hi ? [
        'कल: सुबह पत्तियों के नीचे सफ़ेद मक्खी या माहू की जाँच करें।',
        'आगामी 3–5 दिन: नई पत्तियों का रंग और फूल बढ़वार देखते रहें।'
      ] : [
        'Tomorrow: Check leaf undersides in the morning for early whitefly or aphids.',
        'Next 3–5 days: Watch new shoot color and flower retention; upload another check photo.'
      ],
      advisorNote: backendAiNote || '',
      confidenceNote: gu
        ? 'વિશ્વાસ સ્તર: મધ્યમ (ફોટાના રંગ વિશ્લેષણ મુજબ). અન્ય શક્યતાઓ: પ્રારંભિક જીવાત કે જમીનના ભેજની અસર હોઈ શકે — ચોકસાઈ માટે પાનની નીચેનો નજીકનો ફોટો પણ તપાસો.'
        : hi
          ? 'विश्वास स्तर: मध्यम (फोटो रंग विश्लेषण अनुसार)। अन्य संभावनाएँ: शुरुआती कीट या नमी का असर हो सकता है।'
          : 'Confidence: Moderate (visual color scan). Alternatives: early hidden pests or soil moisture stress — inspect leaf undersides.',
      spokenSummary: gu
        ? `${statusLabel}. ${cropAndStage}. ${healthySummary} આવતીકાલે સવારે પાનની નીચે તપાસ ચાલુ રાખવી.`
        : `${statusLabel}. ${cropAndStage}. ${healthySummary}`
    };
  }

  // Attention needed (visible yellowing / spots / reported symptoms / low foliage ratio)
  const statusLabel = gu
    ? '⚠️ ધ્યાન જરૂરી — પાન/વૃદ્ધિમાં સંભવિત સમસ્યા દેખાય છે'
    : hi
      ? '⚠️ ध्यान आवश्यक — पत्तियों/बढ़वार में संभावित समस्या दिख रही है'
      : '⚠️ Attention Needed — Potential Stress or Symptoms Observed';

  const detectedDetails: string[] = [];
  if (yellowFlag) {
    detectedDetails.push(gu
      ? 'પાનમાં પીળાશ (Yellowing) — પાણીનો ભરાવો/અછત, નાઇટ્રોજન/સૂક્ષ્મ તત્વોની ઊણપ અથવા ચૂસિયાં જીવાત સંભવિત કારણ હોઈ શકે.'
      : hi
        ? 'पत्तियों में पीलापन — जलभराव/नमी तनाव, पोषक तत्व कमी या रस चूसक कीट संभावित कारण हो सकते हैं।'
        : 'Leaf yellowing observed — possible waterlogging, moisture stress, nutrient deficiency, or sucking pests.');
  }
  if (spotFlag) {
    detectedDetails.push(gu
      ? 'ભૂરા/કાળા ડાઘ અથવા પાન નુકસાન — ફૂગજન્ય ટપકાં (Leaf spot/Blight), જીવાત ખાધ અથવા તડકાનો દાહ સંભવિત છે (નિદાનની ખાતરી કૃષિ અધિકારી પાસે કરાવો).'
      : hi
        ? 'भूरे/काले धब्बे या पत्ती क्षति — फफूँद धब्बे (Leaf spot) या कीट क्षति संभव है (कृषि अधिकारी से पुष्टि करें)।'
        : 'Brown spots or foliage lesions noted — possible fungal leaf spot or pest feeding (requires expert confirmation).');
  }
  if (lowFoliageEvidence && detectedDetails.length === 0) {
    detectedDetails.push(gu
      ? 'ફોટામાં લીલા પાનની પૂરતી વિગત ઓછી દેખાય છે; વધુ નજીકના સાફ ફોટાથી વધુ ચોક્કસ તપાસ થશે.'
      : hi
        ? 'फोटो में पत्तियों का विवरण कम स्पष्ट है; नज़दीकी साफ़ फोटो से बेहतर जाँच होगी।'
        : 'Limited green leaf area visible in frame; provide a closer leaf shot for clearer assessment.');
  }
  if (trimmedSymptoms) {
    detectedDetails.push(gu
      ? `તમારી નોંધ મુજબ લક્ષણો: ${trimmedSymptoms}`
      : hi
        ? `आपके द्वारा बताए लक्षण: ${trimmedSymptoms}`
        : `Reported symptoms: ${trimmedSymptoms}`);
  }

  const healthCheck = gu
    ? `ફોટાના વિશ્લેષણ મુજબ લીલો ભાગ ~${metrics ? Math.round(metrics.greenRatio * 100) : 0}%, પીળો ભાગ ~${metrics ? Math.round(metrics.yellowRatio * 100) : 0}% અને ભૂરા/ડાઘ ભાગ ~${metrics ? Math.round(metrics.brownRatio * 100) : 0}% છે. થડ, મૂળ પાસે ભેજ અને પાનની નીચેની બાજુ રૂબરૂ તપાસ જરૂરી છે.`
    : hi
      ? `फोटो विश्लेषण में हरा भाग ~${metrics ? Math.round(metrics.greenRatio * 100) : 0}%, पीला ~${metrics ? Math.round(metrics.yellowRatio * 100) : 0}% और भूरा ~${metrics ? Math.round(metrics.brownRatio * 100) : 0}% दिखा है। तने व पत्तियों के नीचे की जाँच करें।`
      : `Visual check shows ~${metrics ? Math.round(metrics.greenRatio * 100) : 0}% green, ~${metrics ? Math.round(metrics.yellowRatio * 100) : 0}% yellow, and ~${metrics ? Math.round(metrics.brownRatio * 100) : 0}% brown area. Check stems and leaf undersides.`;

  return {
    status: 'attention',
    statusLabel,
    cropAndStage,
    healthCheck,
    problemDetection: detectedDetails.join(' '),
    healthySummary: gu
      ? 'સંભવિત તણાવ/લક્ષણો દેખાયા હોવાથી હાલ છોડ સંપૂર્ણ Healthy ગણાયો નથી; જોકે માત્ર ફોટાથી ચોક્કસ રોગની ખાતરી થતી નથી.'
      : hi
        ? 'कुछ लक्षण दिखने के कारण पौधा पूर्णतः स्वस्थ नहीं माना गया है; हालाँकि केवल फोटो से पक्का निदान संभव नहीं।'
        : 'Not marked Healthy due to visible stress indicators or reported symptoms; lab/expert confirmation is needed.',
    causeAndSolution: gu
      ? 'સંભવિત કારણો: અસંતુલિત પિયત/પાણી ભરાવું, પોષણની ઊણપ, ફૂગના ટપકાં અથવા પાનની નીચે ચૂસિયાં જીવાત. સલામત ઉકેલ: પહેલાં નિતાર સુધારો, ખરાબ સૂકા પાન દૂર કરો અને કોઈપણ દવા છાંટતા પહેલાં સ્થાનિક KVK / કૃષિ અધિકારી પાસે પાનની રૂબરૂ તપાસ કરાવી યોગ્ય માત્રા પૂછો.'
      : hi
        ? 'संभावित कारण: असंतुलित सिंचाई, पोषक कमी, फफूँद धब्बे या रस चूसक कीट। समाधान: जल निकास सुधारें, रोगग्रस्त सूखे पत्ते हटाएँ और किसी भी दवा से पहले स्थानीय कृषि अधिकारी/KVK से सही मात्रा पूछें।'
        : 'Possible causes: irrigation imbalance, nutrient stress, fungal spots, or sucking pests. Fix drainage, prune severely infected dry leaves, and consult your KVK/agricultural officer before any chemical spray.',
    stepByStepActions: gu ? [
      '1. ખેતરમાં જઈ 5–10 છોડના નીચેના અને ઉપરના પાનની બંને બાજુ તપાસો (સફેદ માખી, મોલો, જાળાં કે ઇયળ જુઓ).',
      '2. છોડના થડ પાસે 3–4 ઇંચ ઊંડે માટીનો ભેજ તપાસો — જો પાણી ભરાયેલું હોય તો તરત નિતાર કરો.',
      '3. ખૂબ જ પીળા કે ડાઘવાળા સૂકા પાન તોડીને ખેતરથી દૂર નાશ કરો (અન્ય છોડમાં ફેલાવો અટકાવો).',
      '4. નજીકના કૃષિ સેવા કેન્દ્ર / KVK અથવા કૃષિ અધિકારીને પાન બતાવી ચોક્કસ સલાહ મુજબ જ માવજત કરો.'
    ] : hi ? [
      '1. खेत में 5–10 पौधों की पत्तियों के नीचे कीट व धब्बों की जाँच करें।',
      '2. जड़ के पास जल निकास देखें — पानी भरा हो तो तुरंत निकालें।',
      '3. बहुत खराब पत्तियों को तोड़कर खेत से दूर नष्ट करें।',
      '4. स्थानीय कृषि अधिकारी या KVK से पक्का निदान व सही उपचार पूछें।'
    ] : [
      '1. Inspect 5–10 plants in the field, including undersides of leaves for pests or webs.',
      '2. Check root-zone drainage — drain standing water immediately if wet.',
      '3. Remove heavily spotted dead leaves cleanly away from the field.',
      '4. Show sample leaves to your KVK or agricultural officer for confirmed treatment.'
    ],
    dailyMonitoring: gu ? [
      'આવતીકાલે: સવારે તપાસો કે નવા નીકળતા ઉપરના પાન પર પણ આ જ ડાઘ/પીળાશ આવે છે કે નહીં.',
      'આગામી 2–4 દિવસ: પિયત નિયંત્રણ અને પાન દૂર કર્યા પછી નવો ફોટો અપલોડ કરી સુધારો સરખાવો.',
      'જો 3 દિવસમાં લક્ષણો વધે તો તરત કૃષિ હેલ્પલાઇન (1800-180-1551) અથવા કૃષિ અધિકારીનો સંપર્ક કરો.'
    ] : hi ? [
      'कल: देखें कि नई ऊपर की पत्तियों पर भी यही लक्षण बढ़ रहे हैं या नहीं।',
      'आगामी 2–4 दिन: नया फोटो अपलोड कर सुधार की तुलना करें; बढ़ने पर कृषि हेल्पलाइन 1800-180-1551 पर संपर्क करें।'
    ] : [
      'Tomorrow: Check whether new upper leaves show similar spots or stay clean green.',
      'Next 2–4 days: Re-upload a progress photo to compare spread; call KCC (1800-180-1551) if worsening.'
    ],
    advisorNote: backendAiNote || '',
    spokenSummary: gu
      ? `${statusLabel}. ${cropAndStage}. ${healthCheck} ${detectedDetails.join(' ')} પહેલાં પાનની નીચે જીવાત અને માટીનો ભેજ તપાસો, ખરાબ પાન દૂર કરો અને ખાતરી માટે કૃષિ અધિકારીની સલાહ લો.`
      : `${statusLabel}. ${cropAndStage}. ${healthCheck}`
  };
}
