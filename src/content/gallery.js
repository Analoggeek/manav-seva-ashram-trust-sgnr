'use strict';

/**
 * गैलरी में दिखने वाली तस्वीरें।
 *
 * • नई तस्वीरें एडमिन पैनल (/admin) से जोड़ें — वे data/uploads/ में सुरक्षित रहती हैं।
 * • स्थायी/मूल तस्वीरें public/assets/img/gallery/ में `npm run build:gallery` से जोड़ें,
 *   या नीचे हाथ से एक entry लिखें (फ़ाइल public/ में रखें)।
 *
 * `title` और `note` दोनों भाषाओं में दें। जो जानकारी पक्की नहीं, उसे खाली छोड़ें।
 */

module.exports = [
  {
    id: 'sukhmani-sahib-paath-13-12-2026',
    src: '/assets/img/gallery/sukhmani-sahib-paath-13-12-2026.jpg',
    width: 900,
    height: 714,
    date: '2026-12-13',
    title: {
      hi: 'सुखमनी साहिब का पाठ — 13 दिसंबर 2026',
      en: 'Sukhmani Sahib Paath — 13 December 2026'
    },
    note: {
      hi: 'प्रातः 10:15 बजे · 37 जीजी घुद्दूवाला एवं जोधेवाला 28 जीजी के पास। निःशुल्क मेडिकल कैंप की घोषणा भी इसी अवसर पर।',
      en: '10:15 am · near 37 GG Ghudduwala and Jodhewala 28 GG. The free medical camp was announced on this occasion.'
    }
  }
];
