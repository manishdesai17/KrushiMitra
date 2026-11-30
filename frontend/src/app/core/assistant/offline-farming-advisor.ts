import { LanguageCode } from '../i18n/language.service';

function pick(lang: LanguageCode, gu: string, hi: string, en: string): string {
  return lang === 'hi' ? hi : lang === 'en' ? en : gu;
}

export function buildSmartFarmingReply(question: string, lang: LanguageCode, hasImg = false): string {
  const q = question.toLowerCase();
  if (/price|mandi|market|bajar|ભાવ|મંડી|બજાર|भाव|मंडी|बाजार/.test(q)) {
    return pick(
      lang,
      '📊 મંડી ભાવ માટે એપમાં "બજાર ભાવ" પેજ ખોલો. ત્યાં દરેક પાકનો લાઇવ સ્ટોક-બોર્ડ જેવો ભાવ (₹/ક્વિન્ટલ), ન્યૂનતમ-મહત્તમ ભાવ અને આજની આવક તારીખ દેખાશે. ઊંચા ભાવ ધરાવતી મંડીની સરખામણી કરીને વેચાણનો નિર્ણય લો.',
      '📊 मंडी भाव के लिए ऐप में "बाज़ार भाव" पेज खोलें। वहाँ हर फसल का लाइव भाव (₹/क्विंटल), न्यूनतम-अधिकतम भाव और आवक तिथि दिखेगी।',
      '📊 Open the "Market Prices" page in the app to view live mandi rates (₹/quintal), min-max prices, and compare top markets before selling.'
    );
  }
  if (/weather|rain|wind|હવામાન|વરસાદ|તાપ|मौसम|बारिश|हवा/.test(q)) {
    return pick(
      lang,
      '🌦️ હવામાન સલાહ: છંટકાવ હંમેશા સવાર (6–9 AM) અથવા સાંજે ઓછા પવન (<15 km/h) માં જ કરો. વરસાદની શક્યતા 40% થી વધુ હોય તો પિયત અને ખાતર આપવાનું ટાળો. એપના "હવામાન" પેજમાં 7 દિવસની આગાહી તપાસો.',
      '🌦️ मौसम सलाह: छिड़काव हमेशा सुबह (6–9 AM) या शाम को कम हवा (<15 km/h) में करें। बारिश की संभावना 40% से अधिक हो तो सिंचाई व खाद टालें।',
      '🌦️ Weather guidance: Spray only in calm morning/evening hours (wind <15 km/h) and skip irrigation or fertilizer if rain probability exceeds 40%. Check the 7-day forecast in Weather.'
    );
  }
  if (/scheme|yojana|subsidy|pm-kisan|યોજના|સબસિડી|pm|योजना|सब्सिडी/.test(q)) {
    return pick(
      lang,
      '🏛️ મુખ્ય ખેડૂત યોજનાઓ: 1) PM-KISAN (વાર્ષિક ₹6,000 સહાય), 2) PM ફસલ વીમા યોજના (પાક નુકસાન વીમો), 3) ટપક/ફુવારા પિયત સબસિડી (i-Khedut પોર્ટલ પરથી અરજી), 4) કિસાન ક્રેડિટ કાર્ડ (KCC). વિગતો માટે "સરકારી યોજનાઓ" પેજ જુઓ.',
      '🏛️ प्रमुख किसान योजनाएँ: 1) PM-KISAN (₹6,000/वर्ष), 2) PM फसल बीमा योजना, 3) ड्रिप/स्प्रिंकलर सिंचाई सब्सिडी, 4) किसान क्रेडिट कार्ड (KCC)। विवरण "सरकारी योजनाएँ" पेज पर देखें।',
      '🏛️ Key farmer schemes: 1) PM-KISAN (₹6,000/yr), 2) PMFBY crop insurance, 3) Micro-irrigation (drip/sprinkler) subsidy, 4) Kisan Credit Card (KCC). Open "Govt Schemes" in the app for details.'
    );
  }
  if (/pest|disease|insect|yellow|curl|spot|whitefly|રોગ|જીવાત|પીળા|દાગ|ઈયળ|कीट|रोग|पीला|धब्बा|इल्ली/.test(q) || hasImg) {
    return pick(
      lang,
      '🛡️ પાક આરોગ્ય સલાહ:\n1. સૌપ્રથમ અસરગ્રસ્ત પાનની નીચેની બાજુએ સફેદ માખી, થ્રીપ્સ કે ઈયળ તપાસો.\n2. વધુ રોગગ્રસ્ત પાન અલગ કરીને ખેતરથી દૂર નાશ કરો.\n3. પ્રારંભિક નિયંત્રણ માટે પીળા ચીકણા પિંજરા અને લીમડાના તેલનો છંટકાવ ઉપયોગી છે.\n4. રાસાયણિક દવા માટે ઉત્પાદનનું લેબલ અને નજીકના કૃષિ અધિકારીની સલાહ મુજબ જ માત્રા લો.',
      '🛡️ फसल स्वास्थ्य सलाह:\n1. पत्तियों के नीचे सफेद मक्खी, थ्रिप्स या इल्ली की जाँच करें।\n2. अत्यधिक संक्रमित पत्तियों को हटाकर नष्ट करें।\n3. प्रारंभिक रोकथाम के लिए पीले चिपचिपे ट्रैप और नीम के तेल का उपयोग करें।\n4. रासायनिक दवा की मात्रा हमेशा लेबल व कृषि अधिकारी की सलाह अनुसार ही लें।',
      '🛡️ Crop Health Guidance:\n1. Inspect leaf undersides for whiteflies, thrips, mites, or caterpillars.\n2. Remove and destroy heavily infected leaves away from the field.\n3. Use yellow sticky traps and neem-based spray for early preventive care.\n4. Always follow the product label and consult a local agricultural officer for exact chemical doses.'
    );
  }
  if (/fertilizer|urea|dap|npk|water|irrigation|ખાતર|પિયત|પાણી|યુરિયા|खाद|सिंचाई|पानी|यूरिया/.test(q)) {
    return pick(
      lang,
      '🌱 પિયત અને ખાતર સલાહ:\n• પિયત: જમીનમાં 2–3 ઇંચ ઊંડે ભેજ તપાસીને સવાર કે સાંજે હળવું પિયત આપો; ખેતરમાં પાણી ભરાવા ન દો.\n• ખાતર: પાકના તબક્કા મુજબ ભેજવાળી જમીનમાં ખાતર આપો અને માટી પરીક્ષણ (Soil Health Card) આધારિત માત્રા જાળવો.',
      '🌱 सिंचाई और खाद सलाह:\n• सिंचाई: मिट्टी की नमी जाँचकर सुबह या शाम हल्की सिंचाई करें; जलभराव से बचें।\n• खाद: फसल चरण और मिट्टी जाँच (Soil Health Card) के अनुसार नमी वाली मिट्टी में खाद दें।',
      '🌱 Irrigation & Nutrient Guidance:\n• Irrigation: Check soil moisture 2–3 inches deep and irrigate in cool morning/evening hours; avoid waterlogging.\n• Fertilizer: Apply nutrients in moist soil matched to your crop stage and Soil Health Card report.'
    );
  }
  return pick(
    lang,
    `🌾 "${question}" માટે ખેતી માર્ગદર્શન:\n1. પાકના હાલના તબક્કા મુજબ જમીનનો ભેજ, પાનનો રંગ અને નવી કૂંપળો રોજ સવારે તપાસો.\n2. નીંદણ નિયંત્રણ અને પાણીનો યોગ્ય નિકાલ જાળવો.\n3. ચોક્કસ પાક (કપાસ, મગફળી, ઘઉં, ટામેટા, ડુંગળી) અને લક્ષણ લખો જેથી હું વિગતવાર ઉકેલ આપી શકું.`,
    `🌾 "${question}" के लिए कृषि मार्गदर्शन:\n1. फसल के वर्तमान चरण के अनुसार रोज़ सुबह मिट्टी की नमी, पत्तियों का रंग और नई बढ़वार जाँचें।\n2. खरपतवार नियंत्रण और उचित जल निकासी बनाए रखें।\n3. किसी विशेष फसल (कपास, गेहूँ, टमाटर, मूँगफली) के बारे में पूछने के लिए फसल का नाम और समस्या लिखें।`,
    `🌾 Farming Guidance for "${question}":\n1. Inspect soil moisture, leaf color, and new shoots every morning according to your crop's current stage.\n2. Maintain timely weeding and proper field drainage for healthy root growth.\n3. Share your specific crop name (e.g., Cotton, Wheat, Tomato, Groundnut) and symptoms or stage for step-by-step advice.`
  );
}
