'use strict';

/** गैलरी प्रबंधन पेज — /admin (हिन्दी) और /en/admin (अंग्रेज़ी)। */

const R = require('./render');

const COPY = {
  hi: {
    title: 'गैलरी प्रबंधन',
    description: 'गैलरी में तस्वीरें जोड़ने और हटाने का निजी पेज।',
    kicker: 'प्रबंधन',
    titleHtml: 'गैलरी <em>प्रबंधन</em>।',
    intro:
      'यहाँ से तस्वीरें जोड़ें। तस्वीरें अपलोड से पहले आपके ब्राउज़र में ही compress होती हैं, इसलिए अपलोड तेज़ होता है और डेटा कम लगता है।',
    loginTitle: 'लॉगिन',
    loginLead: 'गैलरी बदलने के लिए पासवर्ड दें।',
    password: 'पासवर्ड',
    login: 'लॉगिन करें',
    logout: 'लॉगआउट',
    notConfigured:
      'सर्वर पर ADMIN_PASSWORD सेट नहीं है, इसलिए लॉगिन बंद है। सर्वर चलाते समय ADMIN_PASSWORD=\'मज़बूत-पासवर्ड\' दें और फिर से खोलें।',
    dropTitle: 'तस्वीरें यहाँ छोड़ें',
    dropBody: 'या “तस्वीर चुनें” दबाएँ। एक साथ कई तस्वीरें चुन सकते हैं (JPEG/PNG)।',
    pick: 'तस्वीर चुनें',
    titleHi: 'शीर्षक (हिन्दी)',
    titleEn: 'Title (English)',
    noteHi: 'विवरण (हिन्दी) — वैकल्पिक',
    noteEn: 'Description (English) — optional',
    upload: 'अपलोड करें',
    uploading: 'अपलोड हो रहा है…',
    listTitle: 'मौजूदा तस्वीरें',
    empty: 'अभी कोई तस्वीर नहीं है।',
    del: 'हटाएँ',
    confirmDel: 'यह तस्वीर हटानी है? इसे वापस नहीं लाया जा सकेगा।',
    done: 'तस्वीर जुड़ गई। साइट पर दिखाने के लिए पेज रीफ़्रेश करें।',
    doneMany: 'तस्वीरें जुड़ गईं।',
    removed: 'तस्वीर हटा दी गई।',
    error: 'कुछ गलत हो गया। कृपया दोबारा कोशिश करें।',
    badFile: 'यह फ़ाइल तस्वीर नहीं है।',
    rebuilt: 'साइट का गैलरी पेज API से अपने आप ताज़ा होता रहता है; स्थिर होस्टिंग पर `npm run build` चलाएँ।',
    galleryLink: 'गैलरी देखें',
    note:
      'सुरक्षा: अपलोड की गई तस्वीरें data/uploads/ में रहती हैं और सार्वजनिक फ़ोल्डर से बाहर हैं। वेबसाइट उन्हें /uploads/… से दिखाती है।'
  },
  en: {
    title: 'Gallery admin',
    description: 'Private page to add and remove gallery photos.',
    kicker: 'Admin',
    titleHtml: 'Gallery <em>admin</em>.',
    intro:
      'Add photos here. Images are compressed in your browser before upload, so uploads are quick and use less data.',
    loginTitle: 'Sign in',
    loginLead: 'Enter the password to manage the gallery.',
    password: 'Password',
    login: 'Sign in',
    logout: 'Sign out',
    notConfigured:
      'ADMIN_PASSWORD is not set on the server, so sign-in is disabled. Start the server with ADMIN_PASSWORD=\'a-strong-password\' and reload.',
    dropTitle: 'Drop photos here',
    dropBody: 'Or press “Choose photos”. You can select several at once (JPEG/PNG).',
    pick: 'Choose photos',
    titleHi: 'शीर्षक (हिन्दी)',
    titleEn: 'Title (English)',
    noteHi: 'विवरण (हिन्दी) — वैकल्पिक',
    noteEn: 'Description (English) — optional',
    upload: 'Upload',
    uploading: 'Uploading…',
    listTitle: 'Current photos',
    empty: 'No photos yet.',
    del: 'Remove',
    confirmDel: 'Remove this photo? This cannot be undone.',
    done: 'Photo added. Refresh the page to see it on the site.',
    doneMany: 'Photos added.',
    removed: 'Photo removed.',
    error: 'Something went wrong. Please try again.',
    badFile: 'That file is not an image.',
    rebuilt: 'On static hosting run `npm run build` to regenerate the gallery page.',
    galleryLink: 'Open the gallery',
    note:
      'Security: uploads live in data/uploads/ outside the public folder; the site serves them from /uploads/…'
  }
};

function adminPage(c, lang) {
  const t = COPY[lang];
  const body = `
${R.pageHead(c, lang, { crumb: t.title, kicker: t.kicker, titleHtml: t.titleHtml, intro: t.intro })}

<section class="sec">
  <div class="wrap admin">

    <div class="admin-login" id="admin-login" hidden>
      <div class="panel">
        <h2 class="h3">${t.loginTitle}</h2>
        <p>${t.loginLead}</p>
        <form class="admin-form" id="login-form" novalidate>
          <label for="admin-pass">${t.password}</label>
          <input id="admin-pass" name="password" type="password" autocomplete="current-password" required>
          <button class="btn btn--solid" type="submit">${t.login}</button>
        </form>
        <p class="admin-note">${t.notConfigured}</p>
      </div>
    </div>

    <div class="admin-app" id="admin-app" hidden>
      <div class="admin-head">
        <h2 class="h3">${t.listTitle}</h2>
        <div class="admin-actions">
          <a class="lnk" href="${R.urlFor(lang, 'gallery')}">${t.galleryLink}</a>
          <button class="btn btn--sm" type="button" id="logout-btn">${t.logout}</button>
        </div>
      </div>

      <form class="admin-upload" id="upload-form">
        <div class="drop" id="drop">
          <input type="file" id="file-input" accept="image/jpeg,image/png,image/webp" multiple hidden>
          <p class="drop-title">${t.dropTitle}</p>
          <p class="drop-body">${t.dropBody}</p>
          <button class="btn btn--line" type="button" id="pick-btn">${t.pick}</button>
        </div>

        <div class="meta-fields">
          <div class="field">
            <label for="title-hi">${t.titleHi}</label>
            <input id="title-hi" type="text" maxlength="140">
          </div>
          <div class="field">
            <label for="title-en">${t.titleEn}</label>
            <input id="title-en" type="text" maxlength="140">
          </div>
          <div class="field">
            <label for="note-hi">${t.noteHi}</label>
            <input id="note-hi" type="text" maxlength="300">
          </div>
          <div class="field">
            <label for="note-en">${t.noteEn}</label>
            <input id="note-en" type="text" maxlength="300">
          </div>
        </div>

        <div class="queue" id="queue" aria-live="polite"></div>
        <button class="btn btn--solid" type="submit" id="upload-btn" disabled>${t.upload}</button>
      </form>

      <div class="admin-list" id="admin-list" aria-live="polite"></div>
      <p class="admin-note">${t.note}</p>
    </div>

    <p class="admin-flash" id="flash" role="status" hidden></p>
  </div>
</section>
`;

  return R.layout({
    c,
    lang,
    key: 'gallery',
    body,
    description: t.description,
    title: t.title,
    jsonld: false,
    extraHead: '<meta name="robots" content="noindex, nofollow">\n<script src="/assets/js/admin.js" defer></script>'
  });
}

module.exports = { adminPage, COPY };
