package com.krushimitra.ai;

import org.springframework.stereotype.Component;

import java.util.Locale;

@Component
public class MockAiProvider implements AiProvider {

    @Override
    public String respond(String question, String language, boolean hasImage) {
        String normalizedQuestion = question.toLowerCase(Locale.ROOT);
        String answer;

        if (containsAny(normalizedQuestion, "hello", "namaste", "kem cho", "હેલો", "નમસ્તે", "કેમ છો", "नमस्ते", "हेलो")
                || normalizedQuestion.equals("hi") || normalizedQuestion.equals("hey")) {
            answer = greetingAnswer(language);
        } else if (containsAny(normalizedQuestion, "price", "mandi", "market", "ભાવ", "મંડી", "कीमत", "भाव")) {
            answer = marketAnswer(language);
        } else if (containsAny(normalizedQuestion, "pesticide", "fertilizer", "chemical", "urea", "dap", "npk", "દવા", "ખાતર", "જંતુનાશક", "યુરિયા", "दवा", "खाद", "कीटनाशक", "यूरिया")) {
            answer = inputSafetyAnswer(language);
        } else if (containsAny(normalizedQuestion, "symptom", "disease", "yellow", "spot", "fungus", "whitefly", "pest", "curl", "રોગ", "લક્ષણ", "પીળા", "દાગ", "જીવાત", "ઈયળ", "बीमारी", "लक्षण", "पीला", "धब्बा", "कीट")) {
            answer = symptomAnswer(language);
        } else if (containsAny(normalizedQuestion, "irrigation", "watering", "water", "સિંચાઈ", "પાણી", "પિયત", "सिंचाई", "पानी")) {
            answer = irrigationAnswer(language);
        } else if (containsAny(normalizedQuestion, "weather", "rain", "wind", "હવામાન", "વરસાદ", "તાપ", "मौसम", "बारिश")) {
            answer = weatherAnswer(language);
        } else if (containsAny(normalizedQuestion, "scheme", "yojana", "subsidy", "kisan", "યોજના", "સબસિડી", "योजना", "सब्सिडी")) {
            answer = schemeAnswer(language);
        } else if (containsAny(normalizedQuestion, "stage", "growth", "harvest", "potato", "tomato", "cotton", "wheat", "groundnut", "onion", "cumin", "day", "વૃદ્ધિ", "લણણી", "બટાક", "ટામેટ", "કપાસ", "ઘઉં", "મગફળી", "દિવસ", "તબક્ક", "चरण", "कटाई", "आलू", "टमाटर", "कपास", "गेहूं", "दिन")) {
            answer = cropProgressAnswer(language);
        } else {
            answer = generalAnswer(language);
        }

        return hasImage ? answer + " " + imageNotice(language) : answer;
    }

    private boolean containsAny(String question, String... terms) {
        for (String term : terms) {
            if (question.contains(term)) return true;
        }
        return false;
    }

    private String greetingAnswer(String language) {
        return switch (language) {
            case "hi" -> "नमस्ते किसान मित्र! मैं आपका कृषि मित्र AI हूँ। आप मुझसे फसल की बुवाई, खाद, सिंचाई, रोग-कीट, मौसम या मंडी भाव से जुड़ा कोई भी सवाल पूछ सकते हैं।";
            case "en" -> "Namaste Farmer Friend! I am your Krushi Mitra AI. Ask me anything about sowing, irrigation, fertilizers, pests, weather, or mandi prices.";
            default -> "નમસ્તે ખેડૂત મિત્ર! હું તમારો કૃષિ મિત્ર AI છું. તમે મને પાકની વાવણી, ખાતર, પિયત, રોગ-જીવાત, હવામાન કે બજાર ભાવ વિશે કોઈપણ પ્રશ્ન પૂછી શકો છો.";
        };
    }

    private String marketAnswer(String language) {
        return switch (language) {
            case "hi" -> "मंडी भाव के लिए ऐप का बाज़ार भाव पेज खोलें, फसल और स्थान चुनें, और आवक की तारीख ज़रूर देखें। मैं इस चैट में मौजूदा भाव सत्यापित या अनुमानित नहीं कर सकता।";
            case "en" -> "Open Mandi Prices in the app, choose the crop and location, and check the arrival date. I cannot verify or invent current prices in this chat.";
            default -> "મંડીના ભાવ માટે એપમાં બજાર ભાવ ખોલો, પાક અને સ્થળ પસંદ કરો અને આવકની તારીખ તપાસો. આ વાતચીતમાં હું હાલના ભાવ ચકાસી કે બનાવી શકતો નથી.";
        };
    }

    private String inputSafetyAnswer(String language) {
        return switch (language) {
            case "hi" -> "खाद और सुरक्षा सलाह: 1) खाद हमेशा मिट्टी की नमी होने पर ही दें और मिट्टी जाँच (Soil Health Card) के अनुसार मात्रा रखें। 2) किसी भी कीटनाशक का छिड़काव सुबह (6–9 AM) या शाम को शांत हवा में करें। 3) सही मात्रा के लिए उत्पाद का लेबल पढ़ें और स्थानीय कृषि अधिकारी से पुष्टि करें।";
            case "en" -> "Fertilizer & spray guidance: 1) Apply fertilizers only in moist soil matched to your crop stage and Soil Health Card. 2) Spray only in calm morning (6–9 AM) or evening hours. 3) Always read the product label and confirm exact dosage with a local agricultural officer.";
            default -> "ખાતર અને છંટકાવ સલાહ: 1) ખાતર હંમેશા જમીનમાં પૂરતો ભેજ હોય ત્યારે જ પાકના તબક્કા અને માટી પરીક્ષણ મુજબ આપો. 2) છંટકાવ સવાર (6–9 AM) કે સાંજે ઓછા પવનમાં જ કરો. 3) ચોક્કસ માત્રા માટે ઉત્પાદનનું લેબલ વાંચો અને સ્થાનિક કૃષિ અધિકારીની સલાહ લો.";
        };
    }

    private String weatherAnswer(String language) {
        return switch (language) {
            case "hi" -> "मौसम सलाह: बारिश की संभावना 40% से अधिक हो तो सिंचाई और छिड़काव टालें। तेज हवा (>15 km/h) में दवा न छिड़कें। ऐप के 'मौसम' पेज पर 7 दिन का पूर्वानुमान देखें।";
            case "en" -> "Weather guidance: Hold irrigation and spraying if rain probability exceeds 40%, and avoid spraying when wind is above 15 km/h. Open the Weather page in the app for your 7-day local forecast.";
            default -> "હવામાન સલાહ: વરસાદની શક્યતા 40% થી વધુ હોય તો પિયત અને છંટકાવ ટાળો તથા 15 km/h થી વધુ પવનમાં દવા ન છાંટો. એપના 'હવામાન' પેજમાં 7 દિવસની આગાહી જુઓ.";
        };
    }

    private String schemeAnswer(String language) {
        return switch (language) {
            case "hi" -> "मुख्य सरकारी योजनाएँ: PM-KISAN (₹6,000/वर्ष), PM फसल बीमा योजना, ड्रिप/स्प्रिंकलर सिंचाई सब्सिडी और किसान क्रेडिट कार्ड (KCC)। पूरी जानकारी ऐप के 'सरकारी योजनाएँ' सेक्शन में देखें।";
            case "en" -> "Key government schemes: PM-KISAN (₹6,000/year), PMFBY crop insurance, Drip/Sprinkler irrigation subsidy, and Kisan Credit Card (KCC). Check the 'Govt Schemes' page in the app for eligibility and links.";
            default -> "મુખ્ય સરકારી યોજનાઓ: PM-KISAN (વાર્ષિક ₹6,000), PM ફસલ વીમા યોજના, ટપક/ફુવારા પિયત સબસિડી (i-Khedut) અને કિસાન ક્રેડિટ કાર્ડ (KCC). વિગતો માટે 'સરકારી યોજનાઓ' વિભાગ જુઓ.";
        };
    }

    private String irrigationAnswer(String language) {
        return switch (language) {
            case "hi" -> "सिंचाई का समय फसल, मिट्टी और मौसम पर निर्भर करता है। पहले मिट्टी की नमी और पानी रुकने की स्थिति देखें; फसल, मिट्टी और हाल के मौसम की जानकारी दें ताकि मैं सामान्य जाँच सूची दे सकूँ।";
            case "en" -> "Irrigation timing depends on the crop, soil, and weather. Check soil moisture and avoid waterlogging; share the crop, soil type, and recent weather for a general checklist.";
            default -> "સિંચાઈનો સમય પાક, જમીન અને હવામાન પર આધારિત છે. પહેલાં જમીનનો ભેજ તપાસો અને પાણી ભરાઈ ન રહે તેનું ધ્યાન રાખો; સામાન્ય તપાસ સૂચિ માટે પાક, જમીન અને તાજેતરના હવામાનની માહિતી આપો.";
        };
    }

    private String cropProgressAnswer(String language) {
        return switch (language) {
            case "hi" -> "यह ऐप बुवाई की तारीख और अनुमानित फसल अवधि से दिन और सामान्य चरण दिखाता है। फसल जोड़कर तारीख तथा अवधि दर्ज करें; यह वास्तविक खेत की स्थिति, फोटो या निदान नहीं है। किस्म और स्थानीय मौसम के अनुसार चरण बदल सकते हैं।";
            case "en" -> "The crop journey estimates the day and general stage from your sowing date and expected cycle length. Add those details to your crop record; it does not observe your field or diagnose crop condition. Variety and local weather can change timing.";
            default -> "આ એપ વાવણીની તારીખ અને અંદાજિત પાક સમય પરથી દિવસ અને સામાન્ય તબક્કો બતાવે છે. પાકની નોંધમાં તારીખ અને સમય ઉમેરો; આ ખેતરની વાસ્તવિક સ્થિતિનું નિરીક્ષણ કે નિદાન નથી. જાત અને સ્થાનિક હવામાનથી સમય બદલાઈ શકે છે.";
        };
    }

    private String symptomAnswer(String language) {
        return switch (language) {
            case "hi" -> "मैं लक्षणों से बीमारी की पुष्टि नहीं कर सकता। फसल और किस्म, लक्षण कब शुरू हुए, कहाँ दिखते हैं और हाल में सिंचाई/खाद की जानकारी लिखें; पुष्टि के लिए स्थानीय कृषि अधिकारी से संपर्क करें।";
            case "en" -> "I cannot confirm a disease from symptoms. Note the crop and variety, when and where symptoms began, and recent irrigation or fertilizer; ask a local agricultural officer to verify.";
            default -> "લક્ષણ પરથી હું રોગની ખાતરી કરી શકતો નથી. પાક અને જાત, લક્ષણ ક્યારથી અને ક્યાં દેખાય છે તથા તાજેતરની સિંચાઈ/ખાતરની માહિતી લખો; ખાતરી માટે સ્થાનિક કૃષિ અધિકારીનો સંપર્ક કરો.";
        };
    }

    private String generalAnswer(String language) {
        return switch (language) {
            case "hi" -> "कृषि मित्र सलाह:\n1. अपनी फसल के वर्तमान चरण के अनुसार रोज़ सुबह मिट्टी की नमी, पत्तियों का रंग और नई बढ़वार जाँचें।\n2. समय पर खरपतवार हटाएँ और खेत में जलभराव न होने दें।\n3. अपनी फसल का नाम (जैसे कपास, गेहूँ, टमाटर, मूँगफली), ज़िला और समस्या लिखें ताकि मैं चरण-दर-चरण सलाह दे सकूँ।";
            case "en" -> "Krushi Mitra guidance:\n1. Inspect soil moisture, leaf color, and new shoots every morning according to your crop's growth stage.\n2. Keep weeds under control and maintain proper field drainage.\n3. Share your crop name (e.g., Cotton, Wheat, Tomato, Groundnut), district, and question for step-by-step guidance.";
            default -> "કૃષિ મિત્ર સલાહ:\n1. પાકના હાલના તબક્કા મુજબ રોજ સવારે જમીનનો ભેજ, પાનનો રંગ અને નવી કૂંપળો તપાસો.\n2. સમયસર નીંદણ દૂર કરો અને ખેતરમાં પાણી ભરાઈ ન રહે તેનું ધ્યાન રાખો.\n3. તમારા પાકનું નામ (જેમ કે કપાસ, ઘઉં, ટામેટા, મગફળી) અને પ્રશ્ન વિગતવાર લખો જેથી હું સ્ટેપ-બાય-સ્ટેપ ઉકેલ આપી શકું.";
        };
    }

    private String imageNotice(String language) {
        return switch (language) {
            case "hi" -> "चित्र से बीमारी की पुष्टि नहीं की जा सकती। फोटो साफ़, लक्षण के पास और कई कोणों से लें।";
            case "en" -> "An image cannot confirm a disease diagnosis. Upload clear close-up and overall views when available.";
            default -> "ફોટામાંથી રોગની ખાતરીપૂર્વક ઓળખ થઈ શકતી નથી. સાફ close-up અને આખા છોડના ફોટા ઉપલબ્ધ હોય તો મોકલો.";
        };
    }
}
