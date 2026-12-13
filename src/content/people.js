'use strict';

/**
 * पदाधिकारी और चिकित्सक — जानकारी ट्रस्ट के प्रकाशित पोस्टर
 * (13-12-2026, सुखमनी साहिब का पाठ) से ली गई है। तस्वीरें उसी पोस्टर से काटी गई हैं।
 *
 * नया व्यक्ति जोड़ने के लिए नीचे object जोड़ें और `photo` में फ़ाइल का नाम दें
 * (फ़ाइल public/assets/img/people/ में रखें)। build फिर इसे अपने आप साइट पर ले आएगा।
 * जो जानकारी पोस्टर में नहीं है, वह ph('…') के रूप में ही रखें।
 */

const { ph } = require('../lib');

module.exports = [
  {
    id: 'gurpreet-singh',
    photo: '/assets/img/people/gurpreet-singh.jpg',
    name: 'गुरप्रीत सिंह',
    alias: 'सोनी बाबा जी',
    role: 'संरक्षक',
    phones: ['6283182927', '9779760727'],
    group: 'core'
  },
  {
    id: 'amarinder-singh',
    photo: '/assets/img/people/amarinder-singh.jpg',
    name: 'अमरिंदर सिंह',
    alias: 'शिल्पी',
    role: 'प्रधान',
    phones: ['9461261888', '9460078005'],
    group: 'core'
  },
  {
    id: 'sanjeev-chugh',
    photo: '/assets/img/people/sanjeev-chugh.jpg',
    name: 'डॉ. संजीव चुघ',
    role: 'सचिव',
    qualification: 'M.B.B.S., M.D. (Chest Physician)',
    speciality: 'मधुमेह, ब्लड प्रेशर, श्वास रोग तथा अस्थमा के इलाज में विशेषज्ञ',
    phones: ['7014733754'],
    group: 'core',
    doctor: true
  },
  {
    id: 'kamal-narang',
    photo: '/assets/img/people/kamal-narang.jpg',
    name: 'कमल नारंग',
    role: 'कोषाध्यक्ष',
    phones: ['9352777888'],
    group: 'core'
  },
  {
    id: 'parwinder-singh-soni',
    photo: '/assets/img/people/parwinder-singh-soni.jpg',
    name: 'परविंदर सिंह सोनी',
    role: 'प्रेस रिपोर्टर',
    phones: ['9799561344'],
    group: 'core'
  },
  {
    id: 'om-sukhija',
    photo: '/assets/img/people/om-sukhija.jpg',
    name: 'ओम सुखीजा',
    role: 'सलाहकार',
    phones: ['9460616618'],
    group: 'core'
  },
  {
    id: 'sandeep-garg',
    photo: '/assets/img/people/sandeep-garg.jpg',
    name: 'डॉ. संदीप गर्ग',
    role: 'चिकित्सक',
    qualification: 'M.D. (Neuropsychiatry)',
    speciality: 'मानसिक रोग, सिरदर्द, नशा मुक्ति और सेक्स रोग विशेषज्ञ',
    phones: [],
    group: 'medical',
    doctor: true
  },
  {
    id: 'mohan-lal-madan',
    photo: '/assets/img/people/mohan-lal-madan.png',
    name: 'मोहन लाल जी मदान',
    alias: 'भामाशाह',
    role: 'मुख्य अतिथि',
    honorificPrefix: 'श्री',
    group: 'guest'
  },
  {
    id: 'kuldip-indora',
    photo: '/assets/img/people/kuldip-indora.png',
    name: 'श्री कुलदीप इंदौरा जी',
    role: 'मुख्य अतिथि',
    note: 'एमपी स्टार होटल्स, हनुमानगढ़',
    group: 'guest'
  },
  {
    id: 'rupinder-singh-khurana',
    photo: '/assets/img/people/rupinder-singh-khurana.png',
    name: 'रूपिंदर सिंह खुराना',
    role: 'मुख्य अतिथि',
    note: 'M.L.A. पडमपुर (Padampur)',
    group: 'guest'
  }
];
