# मानव सेवा आश्रम ट्रस्ट, श्रीगंगानगर — वेबसाइट

बौद्धिक रूप से दिव्यांग जनों और बेसहारा बुजुर्गों के लिए समर्पित अस्पताल एवं आश्रय की दिशा में काम करने वाले ट्रस्ट की आधिकारिक वेबसाइट।

## तकनीकी जानकारी

- Node.js 18+ (कोई बाहरी npm निर्भरता नहीं)
- स्थिर HTML पेज + `style.css` + थोड़ी-सी JavaScript
- गैलरी के लिए छोटा JSON API; Vercel और GitHub-enabled local server में अपलोड GitHub के `public/uploads` directory में, otherwise स्थानीय `data/uploads` में रहते हैं
- फ़ॉन्ट Google Fonts से (Tiro Devanagari Hindi, Mukta); नेटवर्क उपलब्ध न हो तो सिस्टम फ़ॉन्ट इस्तेमाल होते हैं

## चलाना

```sh
ADMIN_ID='Admin' ADMIN_PASSWORD='choose-a-strong-password' npm start
```

फिर <http://localhost:3000> खोलें। गैलरी प्रबंधन `/admin` पर है।

## पेज

| पथ | विवरण |
| --- | --- |
| `/` | होम — परिचय, सेवा क्षेत्र, आयोजन, पदाधिकारी, भूमि दान |
| `/about` | ट्रस्ट परिचय, सिद्धांत, पदाधिकारी, मुख्य अतिथि, चिकित्सक, सूचना पत्रक |
| `/gallery` | गैलरी (एडमिन द्वारा जोड़ी गई तस्वीरें) |
| `/donate` | QR कोड, UPI ID, कॉपी बटन और सत्यापन की सूचना |
| `/contact` | पता, फोन नंबर, मुलाकात की जानकारी |
| `/admin` | गैलरी प्रबंधन (एडमिन ID और पासवर्ड से सुरक्षित) |

## सामग्री और तस्वीरें

- पदाधिकारियों, मुख्य अतिथियों और चिकित्सकों की तस्वीरें ट्रस्ट के मूल सूचना पत्रक (`public/trust-banner.jpg`) से काटकर साफ़ की गई हैं और `public/people/` में रखी गई हैं।
- चिन्ह (emblem) `public/emblem.png` (पारदर्शी PNG) में है; ऐप आइकन इसी चिन्ह से बने हैं।
- फोन नंबर और पदनाम सूचना पत्रक से लिए गए हैं। प्रकाशन से पहले ट्रस्ट से पुष्टि कर लें।
- सहयोग पेज पर QR कोड (`public/donation-qr.png`), UPI ID `manavseva888@sbi`, कॉपी बटन और पैसे के उपयोग की सूची है; भुगतान से पहले प्राप्तकर्ता का सत्यापन आवश्यक है। बैंक विवरण जान-बूझकर नहीं जोड़े गए हैं।
- गैलरी में अपलोड की गई तस्वीरें ब्राउज़र में उच्च गुणवत्ता पर compress होती हैं और responsive collage layout में अपने आप arrange होती हैं। एक साथ कई तस्वीरें चुनी जा सकती हैं।

## प्रोडक्शन नोट्स

- `ADMIN_ID` (डिफ़ॉल्ट `Admin`) और `ADMIN_PASSWORD` होस्टिंग environment variables में सेट करें; password source code या PR में commit न करें। password सेट न हो तो एडमिन लॉगिन बंद रहता है।
- ब्राउज़र back/forward पर section और scroll position restore होती है; standalone PWA में directly open होने पर back app close करने के बजाय app ke history ke andar rehta है।
- `data/uploads` को स्थायी स्टोरेज पर रखें और उसका बैकअप लें।
- साइट को HTTPS के पीछे चलाएँ (सत्र कुकी तब `Secure` हो जाती है)।
- सर्वर सुरक्षा हेडर (CSP, nosniff, frame-options), लॉगिन प्रयास सीमा और पाथ ट्रैवर्सल सुरक्षा के साथ आता है।

## सामग्री बदलना

सारे पेज `public/` में अलग-अलग HTML फ़ाइलों के रूप में हैं। नया पेज जोड़ने पर `server.js` के `PAGES` मैप में उसका रास्ता जोड़ें। नेविगेशन हर पेज में अलग है, इसलिए उसे सभी फ़ाइलों में एक साथ बदलें।

## Vercel पर वेबसाइट प्रकाशित करना

यह repository Vercel पर बिना build command के static pages के रूप में deploy होती है। `vercel.json` में `public` output directory और clean URLs (`/about`, `/gallery`, आदि) सेट हैं। Vercel Project Settings में **Root Directory** repository root रखें, Framework Preset **Other** रखें और Build Command तथा Output Directory के dashboard overrides हटाएँ (या Output Directory `public` रखें)। उसके बाद branch push करके Vercel में नया deployment बनाएँ; production के लिए बदलाव production branch में merge करें। Vercel project/domain की settings तक इस repository को अपने आप access नहीं मिलता।

**Vercel गैलरी और GitHub:** Vercel deployment में admin uploads GitHub Contents API के through repository के `public/uploads` directory में commit होते हैं। Admin browser को GitHub write token कभी नहीं दिया जाता; upload same-origin `/api/gallery` route से serverless function होकर GitHub जाता है। GitHub repository की Contents read/write permission वाली server-side GitHub integration/token को Vercel Environment Variables में `GITHUB_TOKEN` के रूप में secure configuration करनी होगी। `GITHUB_REPO` (`owner/repository`) और `GITHUB_BRANCH` (`main`) plain settings के रूप में सेट करें। Token, password या अन्य credentials चैट, source code या PR में साझा न करें। GitHub branch protection या token permission से upload fail हो तो gallery fail-closed रहती है। Images के raw GitHub URLs browser में load होते हैं, इसलिए CSP में `raw.githubusercontent.com` allowed है। GitHub commit के बाद Vercel Git integration नया deployment बनाती है। सामान्य Node server (`npm start`) पर डिफ़ॉल्ट local gallery पहले की तरह `data/uploads` इस्तेमाल करती है; `GITHUB_TOKEN`, `GITHUB_REPO` और `GITHUB_BRANCH` सेट होने पर वही GitHub store इस्तेमाल होता है. उसके uploads का स्थायी disk और backup ज़रूरी है.

## PWA इंस्टॉल बटन और काउंटर

- HTTPS पर समर्थित ब्राउज़र में बटन से सिस्टम इंस्टॉल प्रॉम्प्ट खुलता है; iOS या असमर्थित ब्राउज़र में Add to Home Screen के निर्देश दिखते हैं। इंस्टॉल की गिनती केवल उन ब्राउज़र के `appinstalled` इवेंट पर होती है जो इसे भेजते हैं। यह अनुमान है, पूर्ण इंस्टॉल संख्या नहीं; Safari/iOS सहित कुछ ब्राउज़र इवेंट नहीं भेजते और सार्वजनिक काउंटर से दुरुपयोग भी संभव है।
- साझा काउंटर के लिए Upstash Redis REST database बनाएँ और Vercel के Environment Variables में `UPSTASH_REDIS_REST_URL` और `UPSTASH_REDIS_REST_TOKEN` सेट करके **redeploy** करें। इनके बिना गिनती उपलब्ध नहीं दिखाई जाएगी; नकली संख्या नहीं दिखाई जाती। यही environment variables Node server पर भी काम करते हैं। सेटअप या credentials चैट में साझा न करें।
- डुप्लिकेट retry रोकने के लिए हर रिपोर्ट में एक यादृच्छिक पहचान इस्तेमाल होती है, और Redis में उसके लिए एक key रखी जाती है। नाम, फोन या अन्य व्यक्तिगत जानकारी नहीं भेजी जाती। लोकल स्टोरेज बंद होने पर रिपोर्ट नहीं होगी।
- WhatsApp लिंक बैनर पर गुरप्रीत सिंह (सोनी बाबा जी) के लिए छपे नंबर `+91 62831 82927` का इस्तेमाल करता है। ट्रस्ट से पुष्टि करें कि यह नंबर WhatsApp पर सक्रिय है।
