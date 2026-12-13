'use strict';

/**
 * एक ही जगह पर ट्रस्ट की सत्यापित जानकारी।
 * Fill these in, run `npm run build`, and the placeholders across the site
 * are replaced automatically. Leave a value empty ('') to keep the clearly
 * labelled placeholder visible.
 *
 * कुछ भी अनुमान से न भरें — जो जानकारी ट्रस्ट द्वारा लिखित रूप से पुष्टि नहीं
 * हुई है, उसे खाली छोड़ दें।
 */

const config = {
  /* ---------------------------------------------------------------- identity */
  // पंजीकरण संख्या — ट्रस्ट द्वारा दी गई संख्या, जैसी है वैसी ही रखें।
  registrationNumber: '202401103039492',
  registrationAct: '', // उदा. "राजस्थान पब्लिक ट्रस्ट अधिनियम, 1959"
  registrationOffice: '', // उदा. "उप-पंजीयक कार्यालय, श्रीगंगानगर"
  registrationDate: '',
  foundedYear: '',
  pan: '',
  taxStatus: '', // 12A / 80G — केवल प्रमाण मिलने पर भरें

  /* ----------------------------------------------------------------- contact */
  contact: {
    addressLines: [], // ['मकान/भवन', 'मोहल्ला/गाँव', 'श्रीगंगानगर, राजस्थान — 335001']
    phone: '',
    whatsapp: '',
    email: '',
    hours: '',
    mapQuery: '' // पता जोड़ने के बाद Google Maps लिंक अपने आप बनेगा
  },

  /* ---------------------------------------------------------------- payments */
  // भुगतान विवरण न मिलने तक enabled: false रहने दें — बटन निष्क्रिय रहेंगे।
  donation: {
    enabled: false,
    upiId: '',
    upiName: '',
    bankName: '',
    accountName: '',
    accountNumber: '',
    ifsc: '',
    note: ''
  },

  /* -------------------------------------------------------------------- site */
  site: {
    url: 'https://manav-seva-ashram.example.org', // प्रोडक्शन डोमेन डालें
    localeHi: 'hi_IN',
    localeEn: 'en_IN'
  }
};

module.exports = config;
