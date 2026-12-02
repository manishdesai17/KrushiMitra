import type { GovtSchemeItem, SupportFaqItem } from './agriculture-catalog';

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

