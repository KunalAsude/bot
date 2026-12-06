import type { Localized } from '@/lib/types'

export interface FaqItem {
  id: string
  keywords: string[]
  answer: Localized
}

// Answers avoid claims the brief does not support; anything uncertain points to the team.
export const FAQS: FaqItem[] = [
  {
    id: 'shipping',
    keywords: ['shipping', 'ship', 'shipment', 'delivery', 'deliver', 'courier', 'शिपिंग', 'डिलीवरी', 'डिलिव्हरी', 'भेजते', 'पाठवता', 'पाठवतो'],
    answer: {
      en: 'We ship across India. Delivery usually takes 3 to 6 days after dispatch.',
      hi: 'हम पूरे भारत में भेजते हैं। आम तौर पर भेजने के बाद 3 से 6 दिन लगते हैं।',
      mr: 'आम्ही संपूर्ण भारतभर पाठवतो. साधारणपणे पाठवल्यानंतर 3 ते 6 दिवस लागतात.',
    },
  },
  {
    id: 'cod',
    keywords: ['cod', 'cash', 'cash on delivery', 'कैश', 'कॅश', 'नकद'],
    answer: {
      en: 'Cash on Delivery is one of the payment choices during checkout.',
      hi: 'कैश ऑन डिलीवरी चेकआउट के दौरान उपलब्ध भुगतान विकल्पों में से एक है।',
      mr: 'कॅश ऑन डिलिव्हरी हा चेकआउटदरम्यान उपलब्ध पेमेंट पर्यायांपैकी एक आहे.',
    },
  },
  {
    id: 'returns',
    keywords: ['return', 'returns', 'refund', 'exchange', 'वापसी', 'रिफंड', 'परत', 'परतावा'],
    answer: {
      en: 'For returns or refunds, please talk to our team on WhatsApp so we can help you properly.',
      hi: 'वापसी या रिफंड के लिए कृपया व्हाट्सऐप पर हमारी टीम से बात करें, ताकि हम ठीक से मदद कर सकें।',
      mr: 'परतावा किंवा रिफंडसाठी कृपया व्हॉट्सअॅपवर आमच्या टीमशी बोला, म्हणजे आम्ही नीट मदत करू.',
    },
  },
  {
    id: 'moq',
    keywords: ['moq', 'minimum', 'minimum order', 'minimum quantity', 'कम से कम', 'किमान', 'कमीत कमी'],
    answer: {
      en: 'Our team will confirm the minimum order quantity for dealers. Please share your enquiry and we will get back to you.',
      hi: 'डीलरों के लिए न्यूनतम ऑर्डर मात्रा की पुष्टि हमारी टीम करेगी। कृपया अपनी पूछताछ भेजें।',
      mr: 'डीलरांसाठी किमान ऑर्डर प्रमाणाची पुष्टी आमची टीम करेल. कृपया तुमची चौकशी पाठवा.',
    },
  },
  {
    id: 'samples',
    keywords: ['sample', 'samples', 'sample kit', 'नमूना', 'नमूने', 'नमुना', 'नमुने'],
    answer: {
      en: 'Please confirm sample kits with our team on WhatsApp.',
      hi: 'नमूना किट की उपलब्धता कृपया व्हाट्सऐप पर हमारी टीम से पुष्ट करें।',
      mr: 'नमुना किटची उपलब्धता कृपया व्हॉट्सअॅपवर आमच्या टीमकडून निश्चित करा.',
    },
  },
  {
    id: 'private-label',
    keywords: ['label', 'private label', 'white label', 'own brand', 'लेबल', 'ब्रांड'],
    answer: {
      en: 'Please confirm private labelling with our team.',
      hi: 'प्राइवेट लेबलिंग की पुष्टि कृपया हमारी टीम से करें।',
      mr: 'प्रायव्हेट लेबलिंगची पुष्टी कृपया आमच्या टीमकडून करा.',
    },
  },
  {
    id: 'lighting',
    keywords: ['light', 'lighting', 'lit', 'burn safely', 'जलाएं', 'जलाएँ', 'जलाना', 'जलाऊ', 'पेटवा', 'पेटवायचे', 'पेटवायची'],
    answer: {
      en: 'Light the tip gently, let the flame settle, then blow it out so the stick glows. Keep it away from cloth and paper, and place it in a steady holder.',
      hi: 'सिरे को धीरे से जलाएँ, लौ को स्थिर होने दें, फिर फूंक से बुझाएँ ताकि छड़ी सुलगती रहे। कपड़े और कागज़ से दूर, स्थिर धारक में रखें।',
      mr: 'टोक हळूच पेटवा, ज्योत स्थिर होऊ द्या, मग फुंकर मारून विझवा म्हणजे काडी धुमसत राहील. कापड आणि कागदापासून दूर, स्थिर स्टँडवर ठेवा.',
    },
  },
  {
    id: 'burn-time',
    keywords: ['burn', 'burning', 'burn time', 'how long', 'last', 'कितनी देर', 'कितना समय', 'किती वेळ', 'जलता', 'जळते'],
    answer: {
      en: 'Burn times are still being confirmed. The current placeholder for most sticks is about 45 minutes.',
      hi: 'जलने का समय अभी पुष्ट किया जा रहा है। अधिकतर छड़ियों के लिए फिलहाल लगभग 45 मिनट का प्लेसहोल्डर है।',
      mr: 'जळण्याचा वेळ अजून निश्चित केला जात आहे. बहुतेक काड्यांसाठी सध्या अंदाजे 45 मिनिटांचा प्लेसहोल्डर आहे.',
    },
  },
  {
    id: 'charcoal',
    keywords: ['charcoal', 'coal', 'कोयला', 'कोळसा', 'चारकोल'],
    answer: {
      en: 'Please ask our team for details about the charcoal used in our products.',
      hi: 'हमारे उत्पादों में इस्तेमाल होने वाले कोयले की जानकारी के लिए कृपया हमारी टीम से पूछें।',
      mr: 'आमच्या उत्पादांमध्ये वापरलेल्या कोळशाबद्दल तपशिलासाठी कृपया आमच्या टीमला विचारा.',
    },
  },
]

export const FAQ_BY_ID: Record<string, FaqItem> = Object.fromEntries(
  FAQS.map((item) => [item.id, item]),
)
