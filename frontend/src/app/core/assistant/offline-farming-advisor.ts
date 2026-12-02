import { CROP_DIRECTORY_100 } from '../data/crop-catalog-100.data';
import { LanguageCode } from '../i18n/language.service';

function pick(lang: LanguageCode, gu: string, hi: string, en: string): string {
  return lang === 'hi' ? hi : lang === 'en' ? en : gu;
}

export function buildSmartFarmingReply(question: string, lang: LanguageCode, hasImg = false): string {
  const q = question.trim().toLowerCase();

  // 1. Friendly greeting
  if (/^(hi|hello|hey|namaste|kem cho|હેલો|હાય|નમસ્તે|કેમ છો|नमस्ते|हेलो|हाय)[\s!?.]*$/i.test(q)) {
    return pick(
      lang,
      '🙏 નમસ્તે ખેડૂત મિત્ર! હું તમારો કૃષિ મિત્ર AI છું.\nતમે મને પાકની વાવણી, ખાતર, પાણી, રોગ-જીવાત (ઈયળ/સફેદ માખી), હવામાન કે બજાર ભાવ વિશે કોઈપણ પ્રશ્ન પૂછી શકો છો.\n👉 ઉદાહરણ: "મારા ટામેટાના પાંદડા પીળા થાય છે" અથવા "જીરુંની વાવણી ક્યારે કરવી?"',
      '🙏 नमस्ते किसान मित्र! मैं आपका कृषि मित्र AI हूँ।\nआप मुझसे फसल की बुवाई, खाद, सिंचाई, रोग-कीट, मौसम या मंडी भाव से जुड़ा कोई भी सवाल पूछ सकते हैं।\n👉 उदाहरण: "टमाटर के पत्ते पीले हो रहे हैं" या "गेहूँ की बुवाई कब करें?"',
      '🙏 Namaste Farmer Friend! I am your Krushi Mitra AI.\nAsk me anything about crop sowing, irrigation, fertilizers, pests/diseases, weather, or mandi prices.\n👉 Example: "Why are my tomato leaves turning yellow?" or "When to sow wheat?"'
    );
  }

  // 2. Match any specific crop from our 100-crop catalog
  const matchedCrop = CROP_DIRECTORY_100.find(c =>
    q.includes(c.nameGu.toLowerCase())
    || q.includes(c.nameHi.toLowerCase())
    || q.includes(c.nameEn.toLowerCase())
  );

  // 3. Yellowing / Pest / Disease questions (with crop context if matched)
  if (/pest|disease|insect|yellow|curl|spot|whitefly|blight|wilt|રોગ|જીવાત|પીળા|દાગ|ઈયળ|સુકાય|કીડા|कीट|रोग|पीला|धब्बा|इल्ली/.test(q) || hasImg) {
    if (matchedCrop) {
      const name = pick(lang, matchedCrop.nameGu, matchedCrop.nameHi, matchedCrop.nameEn);
      return pick(
        lang,
        `🛡️ ${name} પાક આરોગ્ય સલાહ:\n• મુખ્ય રોગ: ${matchedCrop.diseases.gu}\n• ઈયળ / કીટાણુ: ${matchedCrop.pestsEyalKitanu.gu}\n• શું કરવું:\n1. અસરગ્રસ્ત પાનની નીચે જીવાત/સફેદ માખી તપાસો અને વધુ ખરાબ પાન દૂર કરો.\n2. ${matchedCrop.solution.gu}\n3. પાણી ભરાવા ન દો; રાસાયણિક દવાની માત્રા લેબલ અને કૃષિ અધિકારીની સલાહ મુજબ જ રાખો.`,
        `🛡️ ${name} फसल स्वास्थ्य सलाह:\n• मुख्य रोग: ${matchedCrop.diseases.hi}\n• इल्ली / कीट: ${matchedCrop.pestsEyalKitanu.hi}\n• क्या करें:\n1. पत्तियों के नीचे कीट जाँचें और अत्यधिक खराब पत्तियाँ हटाएँ।\n2. ${matchedCrop.solution.hi}\n3. जलभराव न होने दें; रासायनिक दवा की मात्रा लेबल व कृषि अधिकारी के अनुसार रखें।`,
        `🛡️ ${name} Crop Health Advice:\n• Common diseases: ${matchedCrop.diseases.en}\n• Pests / Caterpillars: ${matchedCrop.pestsEyalKitanu.en}\n• Action steps:\n1. Check leaf undersides and remove heavily affected leaves.\n2. ${matchedCrop.solution.en}\n3. Avoid waterlogging and confirm chemical doses with a local agricultural officer.`
      );
    }
    return pick(
      lang,
      '🛡️ પાક આરોગ્ય અને પીળા પાન સલાહ:\n1. પાન પીળા પડવાના મુખ્ય કારણ: વધુ પાણી ભરાવું, નાઇટ્રોજન/સૂક્ષ્મ તત્વની ઊણપ, અથવા સફેદ માખી/થ્રીપ્સ.\n2. અસરગ્રસ્ત પાનની નીચે તપાસો અને પીળા ચીકણા ટ્રેપ + લીમડાના તેલનો છંટકાવ કરો.\n3. ચોક્કસ ઉકેલ માટે "ફોટો તપાસ" પેજમાં પાનનો ફોટો અપલોડ કરો.',
      '🛡️ फसल स्वास्थ्य व पीले पत्तों की सलाह:\n1. पत्ते पीले पड़ने के मुख्य कारण: जलभराव, पोषक तत्व की कमी या सफेद मक्खी/थ्रिप्स।\n2. पत्तियों के नीचे जाँच करें और पीले चिपचिपे ट्रैप व नीम तेल का प्रयोग करें।\n3. सटीक जाँच के लिए "फोटो जाँच" पेज में फोटो अपलोड करें।',
      '🛡️ Crop Health & Yellowing Advice:\n1. Main causes of yellowing: waterlogging, nitrogen/micronutrient deficiency, or whitefly/thrips.\n2. Inspect leaf undersides and use yellow sticky traps + neem oil spray.\n3. Upload a clear leaf photo in "Photo Scan" for an instant check.'
    );
  }

  // 4. Market price
  if (/price|mandi|market|bajar|ભાવ|મંડી|બજાર|भाव|मंडी|बाजार/.test(q)) {
    const cropLine = matchedCrop
      ? pick(
        lang,
        `\n• ${matchedCrop.nameGu} નો અંદાજિત બજાર ભાવ: ${matchedCrop.marketPrice.gu}`,
        `\n• ${matchedCrop.nameHi} का अनुमानित बाज़ार भाव: ${matchedCrop.marketPrice.hi}`,
        `\n• ${matchedCrop.nameEn} typical market range: ${matchedCrop.marketPrice.en}`
      )
      : '';
    return pick(
      lang,
      `📊 મંડી ભાવ માહિતી:${cropLine}\nઆજના તાજા APMC મંડી ભાવ (ગ્રામ / કિલો / 20 કિલો મણ / ક્વિન્ટલ) જોવા માટે એપમાં "બજાર ભાવ" પેજ ખોલો.`,
      `📊 मंडी भाव जानकारी:${cropLine}\nआज के ताज़ा APMC मंडी भाव (ग्राम / किलो / मन / क्विंटल) देखने के लिए ऐप में "बाज़ार भाव" पेज खोलें।`,
      `📊 Market Price Info:${cropLine}\nOpen "Market Prices" in the app to check live APMC rates by gram, kg, 20kg Mann, or quintal.`
    );
  }

  // 5. Weather
  if (/weather|rain|wind|હવામાન|વરસાદ|તાપ|मौसम|बारिश|हवा/.test(q)) {
    return pick(
      lang,
      '🌦️ હવામાન સલાહ:\n• છંટકાવ હંમેશા સવારે (6–9 AM) અથવા સાંજે ઓછા પવન (<15 km/h) માં જ કરો.\n• વરસાદની શક્યતા 40% થી વધુ હોય તો પિયત અને ખાતર આપવાનું ટાળો.\n• એપના "હવામાન" પેજમાં તમારા ગામની 7 દિવસની આગાહી જુઓ.',
      '🌦️ मौसम सलाह:\n• छिड़काव हमेशा सुबह (6–9 AM) या शाम को कम हवा (<15 km/h) में करें।\n• बारिश की संभावना 40% से अधिक हो तो सिंचाई व खाद टालें।\n• ऐप के "मौसम" पेज में 7 दिन का पूर्वानुमान देखें।',
      '🌦️ Weather Guidance:\n• Spray only in calm morning (6–9 AM) or evening hours (wind <15 km/h).\n• Skip irrigation and fertilizer if rain chance exceeds 40%.\n• Open the "Weather" page for your local 7-day forecast.'
    );
  }

  // 6. Government schemes
  if (/scheme|yojana|subsidy|pm-kisan|યોજના|સબસિડી|pm|योजना|सब्सिडी/.test(q)) {
    return pick(
      lang,
      '🏛️ મુખ્ય ખેડૂત યોજનાઓ:\n1. PM-KISAN: વાર્ષિક ₹6,000 સહાય\n2. PM ફસલ વીમા યોજના: પાક નુકસાન વીમો\n3. ટપક/ફુવારા પિયત સબસિડી (i-Khedut)\n4. કિસાન ક્રેડિટ કાર્ડ (KCC)\nવધુ વિગતો માટે "સરકારી યોજનાઓ" પેજ ખોલો.',
      '🏛️ प्रमुख किसान योजनाएँ:\n1. PM-KISAN: ₹6,000/वर्ष सहायता\n2. PM फसल बीमा योजना\n3. ड्रिप/स्प्रिंकलर सिंचाई सब्सिडी\n4. किसान क्रेडिट कार्ड (KCC)\nविवरण के लिए "सरकारी योजनाएँ" पेज देखें।',
      '🏛️ Key Farmer Schemes:\n1. PM-KISAN: ₹6,000/year support\n2. PMFBY crop insurance\n3. Drip/sprinkler irrigation subsidy\n4. Kisan Credit Card (KCC)\nOpen "Govt Schemes" in the app for details.'
    );
  }

  // 7. Matched crop general A-to-Z advice (sowing, soil, cutting, yield, profit)
  if (matchedCrop) {
    const name = pick(lang, matchedCrop.nameGu, matchedCrop.nameHi, matchedCrop.nameEn);
    return pick(
      lang,
      `🌾 ${name} ની સંપૂર્ણ ખેતી સલાહ:\n• ઋતુ અને સમય: ${matchedCrop.season.gu} (${matchedCrop.sowingTime.gu})\n• જમીન: ${matchedCrop.soilFarm.gu}\n• વાવણી: ${matchedCrop.sowingMethod.gu}\n• કાપણી: ${matchedCrop.harvestCutMethod.gu}\n• ઉત્પાદન અને ભાવ: ${matchedCrop.production.gu} | ${matchedCrop.marketPrice.gu}`,
      `🌾 ${name} की पूरी खेती सलाह:\n• मौसम व समय: ${matchedCrop.season.hi} (${matchedCrop.sowingTime.hi})\n• मिट्टी: ${matchedCrop.soilFarm.hi}\n• बुवाई: ${matchedCrop.sowingMethod.hi}\n• कटाई: ${matchedCrop.harvestCutMethod.hi}\n• उत्पादन व भाव: ${matchedCrop.production.hi} | ${matchedCrop.marketPrice.hi}`,
      `🌾 ${name} Complete Farming Guide:\n• Season & Time: ${matchedCrop.season.en} (${matchedCrop.sowingTime.en})\n• Soil: ${matchedCrop.soilFarm.en}\n• Sowing: ${matchedCrop.sowingMethod.en}\n• Harvest: ${matchedCrop.harvestCutMethod.en}\n• Yield & Price: ${matchedCrop.production.en} | ${matchedCrop.marketPrice.en}`
    );
  }

  // 8. Fertilizer / Irrigation
  if (/fertilizer|urea|dap|npk|water|irrigation|ખાતર|પિયત|પાણી|યુરિયા|खाद|सिंचाई|पानी|यूरिया/.test(q)) {
    return pick(
      lang,
      '🌱 પિયત અને ખાતર સલાહ:\n• પિયત: જમીનમાં 2–3 ઇંચ ઊંડે ભેજ તપાસીને સવાર કે સાંજે હળવું પિયત આપો; પાણી ભરાવા ન દો.\n• ખાતર: પાકના તબક્કા મુજબ ભેજવાળી જમીનમાં ખાતર આપો અને માટી પરીક્ષણ મુજબ માત્રા જાળવો.',
      '🌱 सिंचाई और खाद सलाह:\n• सिंचाई: मिट्टी की नमी जाँचकर सुबह या शाम हल्की सिंचाई करें; जलभराव से बचें।\n• खाद: फसल चरण और मिट्टी जाँच अनुसार नमी वाली मिट्टी में खाद दें।',
      '🌱 Irrigation & Nutrient Guidance:\n• Irrigation: Check soil moisture 2–3 inches deep and irrigate in cool morning/evening hours.\n• Fertilizer: Apply nutrients in moist soil matched to crop stage and soil health test.'
    );
  }

  return pick(
    lang,
    `🌾 "${question}" માટે કૃષિ મિત્ર સલાહ:\n1. તમારા પાકનું નામ (જેમ કે કપાસ, મગફળી, ઘઉં, ટામેટા, જીરું) અને સમસ્યા લખો — હું તરત સંપૂર્ણ સ્ટેપ-બાય-સ્ટેપ માર્ગદર્શન આપીશ.\n2. પાકની દૈનિક કાળજી માટે "મારા પાક" અને પાન તપાસવા માટે "ફોટો તપાસ" વિભાગનો ઉપયોગ કરો.`,
    `🌾 "${question}" के लिए कृषि मित्र सलाह:\n1. अपनी फसल का नाम (जैसे कपास, मूँगफली, गेहूँ, टमाटर, जीरा) और समस्या लिखें — मैं तुरंत चरण-दर-चरण समाधान दूँगा।\n2. दैनिक देखभाल के लिए "मेरी फसल" और पत्तियों की जाँच के लिए "फोटो जाँच" का उपयोग करें।`,
    `🌾 Krushi Mitra Advice for "${question}":\n1. Include your crop name (e.g., Cotton, Groundnut, Wheat, Tomato, Cumin) and question for step-by-step guidance.\n2. Use "My Pak" for daily crop tracking and "Photo Scan" to inspect leaf photos.`
  );
}
