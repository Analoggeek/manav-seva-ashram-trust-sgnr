'use strict';

const { ph } = require('../lib');

/* ---------------------------------------------------------------------------
   English content — a full translation of the Hindi site, not a stub.
   Same facts only: name, place, registration number. Everything unverified
   stays an explicit placeholder.
   ------------------------------------------------------------------------- */

module.exports = {
  code: 'en',
  htmlLang: 'en',
  ogLocale: 'en_IN',
  name: 'Manav Seva Ashram (Trust), Sri Ganganagar',
  shortName: 'Manav Seva Ashram',
  tagline: 'Service · Dignity · Support',
  switchLabel: 'हिन्दी',
  switchLang: 'hi',
  switchAria: 'साइट हिन्दी में देखें',
  titleSuffix: 'Manav Seva Ashram (Trust), Sri Ganganagar',

  ui: {
    skip: 'Skip to main content',
    menu: 'Menu',
    close: 'Close',
    home: 'Home',
    install: 'Install the app',
    installShort: 'Install',
    installed: 'App installed',
    navAria: 'Main navigation',
    bottomAria: 'Main pages',
    breadcrumb: 'Home',
    callNow: 'Call',
    emailNow: 'Send email',
    getDirections: 'View on map',
    disabled: 'Not available yet',
    regNo: 'Registration No.',
    placeholderLegend:
      'Anything the trust has not yet verified in writing is shown as <span class="ph">[like this]</span>.',
    noticeTitle: 'About the information here',
    noticeBody:
      'Only verified information is published. Text in brackets is filled in once the trust confirms it.',
    footerRights: 'All rights reserved.',
    footerNote: 'This website is for information about the trust. It does not collect donations or payments.',
    backHome: 'Back to home',
    quickLinks: 'Quick links',
    contactUs: 'Contact',
    installTitle: 'Use it like an app',
    installBody: 'Add the site to your phone’s home screen and open it without the browser bar.',
    installNote:
      'On Android, Chrome or Edge shows an install option from the button below. On iPhone and iPad there is no one-click install — use “Add to Home Screen” in Safari’s share menu.',
    dialogTitle: 'How to install',
    dialogIntro: 'Choose your device:',
    dialogClose: 'Got it',
    tabAndroid: 'Android',
    tabIos: 'iPhone / iPad',
    tabDesktop: 'Computer',
    stepsAndroid: [
      'Open this page in Chrome or Edge.',
      'Tap the three-dot menu (⋮) at the top right.',
      'Choose “Install app” or “Add to Home screen”.',
      'Confirm — the icon appears on your home screen.'
    ],
    stepsIos: [
      'Open this page in Safari (on iPhone and iPad this is the way).',
      'Tap the Share button (□↑) at the bottom.',
      'Scroll down and choose “Add to Home Screen”.',
      'Tap “Add” — the icon appears on your home screen.'
    ],
    stepsDesktop: [
      'Open the site in Chrome or Edge.',
      'Click the install icon at the right end of the address bar.',
      'Choose “Install” — the app opens in its own window.'
    ],
    toastInstalled: 'App installed — look for it on your home screen.',
    toastDismissed: 'Install cancelled. You can tap the button again any time.',
    toastAlready: 'This app is already installed.',
    offlineTitle: 'No internet connection',
    offlineBody:
      'Your connection is off or very weak. Pages you have opened before may still be available offline.',
    offlineRetry: 'Try again',
    backToCached: 'Open saved pages'
  },

  nav: [
    { key: 'home', href: '/', label: 'Home', icon: 'home' },
    { key: 'about', href: '/about', label: 'About the Trust', short: 'About', icon: 'info' },
    { key: 'activities', href: '/activities', label: 'Services & Activities', short: 'Services', icon: 'heart' },
    { key: 'involved', href: '/get-involved', label: 'Get Involved', short: 'Join in', icon: 'users' },
    { key: 'contact', href: '/contact', label: 'Contact', short: 'Contact', icon: 'mail' },
    { key: 'faq', href: '/faq', label: 'FAQ', short: 'FAQ', icon: 'help' }
  ],

  cta: {
    donate: 'Support us',
    involved: 'Ways to join',
    about: 'About the trust',
    activities: 'See the services'
  },

  pages: {
    home: {
      title: 'Home',
      description:
        'Website of Manav Seva Ashram (Trust), Sri Ganganagar — about the trust, its services, ways to help and contact. Registration No. 202401103039492.',
      kicker: 'Registered social service trust · Sri Ganganagar, Rajasthan',
      titleHtml: 'Service belongs where it is given <em>with dignity</em>.',
      lead:
        'Manav Seva Ashram (Trust) is a social service trust registered in Sri Ganganagar. This website and app bring the trust’s information, its activities and ways to help together in one simple place.',
      note:
        'Only verified information is shown. Anything not yet available is marked clearly in brackets.',
      identityTitle: 'Trust identity',
      identitySub: 'The basics — registration and place.',
      identity: [
        ['Registration No.', 'reg'],
        ['Registration Act', ph('Add the Act name')],
        ['Registration office', ph('Add the registration office')],
        ['Registration date', ph('Add the date')],
        ['Location', 'Sri Ganganagar, Rajasthan, India'],
        ['Certificate', ph('Add a copy of the certificate')]
      ],
      aboutKicker: 'About the trust',
      aboutTitle: 'A name is the first sentence of a story.',
      aboutBody: [
        'Manav Seva Ashram — the name stands for the idea of service to people. It is a registered trust, registered in Sri Ganganagar, Rajasthan, with registration number <b>202401103039492</b>.',
        'The trust’s aims, history, working area and office bearers will be published here as soon as the trust provides verified information. Until a fact is confirmed in writing we do not fill the gap — not with a number, an address or a claim.'
      ],
      aboutPoints: [
        ['A registered trust', 'Registered in Rajasthan, India — number 202401103039492.'],
        ['One place for information', 'Services, activities and contact, in plain language.'],
        ['Transparency', 'Clear placeholders instead of unverified claims.']
      ],
      servicesKicker: 'Where the work is',
      servicesTitle: 'Services & activities',
      servicesLead:
        'The trust’s services will be listed here once they are verified. The cards below are ready for that information.',
      services: [
        { n: '01', title: ph('Add the service name'), body: ph('Add the service description') },
        { n: '02', title: ph('Add the service name'), body: ph('Add who it is for') },
        { n: '03', title: ph('Add the service name'), body: ph('Add how to apply or get in touch') }
      ],
      servicesFoot: 'Contact the trust to share information about its services.',
      involvedKicker: 'Support',
      involvedTitle: 'Three straightforward ways to join in',
      involvedLead: 'Time, material or advice — all three count. Pick whatever fits you.',
      involved: [
        {
          icon: 'users',
          title: 'Volunteer',
          body: 'Give your time and skills. Volunteering contact: ',
          extra: ph('Add a contact')
        },
        {
          icon: 'heart',
          title: 'Financial support',
          body: 'Payment buttons stay disabled until bank or UPI details are verified. Once they are, the details will be added to the Support page.',
          link: { href: '/donate', label: 'Open the support page' }
        },
        {
          icon: 'box',
          title: 'Material or advice',
          body: 'Useful supplies, medicines, books or a suggestion for this site? ',
          extra: ph('Add a contact')
        }
      ],
      installTitle: 'Install the app',
      installBody:
        'Install this website like an app — the icon sits on your home screen and pages open faster. A small app that uses little data.',
      installPoints: [
        'Home-screen icon, opens without the browser bar',
        'Pages you have opened work offline too',
        'No form data is ever stored'
      ],
      contactKicker: 'Contact',
      contactTitle: 'When you want to talk',
      contactBody:
        'Verified address, phone and email will be added here. Until then you can use the page below to send corrections or information.',
      contactRows: [
        ['Address', ph('Add the address')],
        ['Phone', ph('Add the phone number')],
        ['Email', ph('Add the email')],
        ['Office hours', ph('Add the hours')]
      ]
    },

    about: {
      title: 'About the Trust',
      description:
        'About Manav Seva Ashram (Trust), Sri Ganganagar — registration number 202401103039492, identity, aims, office bearers and documents.',
      kicker: 'About the trust',
      titleHtml: 'What we know about the trust, <em>in plain words</em>.',
      intro:
        'This page is for the trust’s identity, aims, office bearers and documents. Everything below comes from the trust; anything missing is shown openly as a placeholder.',
      introNote:
        'The trust can send written information through the contact page; it is published after verification.',
      identityTitle: 'Registration and identity',
      identity: [
        ['Trust name', 'Manav Seva Ashram (Trust)'],
        ['Registration No.', 'reg'],
        ['Location', 'Sri Ganganagar, Rajasthan, India'],
        ['Registration Act', ph('Add the Act name')],
        ['Registration office', ph('Add the registration office')],
        ['Registration date', ph('Add the date')],
        ['Year established', ph('Add the year')],
        ['PAN', ph('Add the PAN')],
        ['Tax status (12A/80G)', ph('Add with the certificate')]
      ],
      purposeTitle: 'Aims',
      purposeLead:
        'The trust’s aims are recorded in its trust deed. A verified copy will be summarised here in simple language.',
      purposeItems: [ph('Add aim 1'), ph('Add aim 2'), ph('Add aim 3')],
      peopleTitle: 'Office bearers and members',
      peopleLead:
        'Names, roles and contact details of office bearers are published only after the trust confirms them in writing. We never guess a person’s name or number.',
      peopleRows: [
        ['Chairperson', ph('Add name and contact')],
        ['Secretary', ph('Add name and contact')],
        ['Treasurer', ph('Add name and contact')],
        ['Other members', ph('Add names')]
      ],
      docsTitle: 'Documents and transparency',
      docsLead: 'Links to these documents will be added once they are available publicly.',
      docs: [
        ['Registration certificate', ph('Add a copy')],
        ['Trust deed / rules', ph('Add a copy')],
        ['Annual report', ph('Add the report')],
        ['Audited accounts', ph('Add the report')]
      ],
      docsNote:
        'This website does not claim that any document exists; the entries are added as they become available.'
    },

    activities: {
      title: 'Services & Activities',
      description:
        'Services and upcoming activities of Manav Seva Ashram (Trust), Sri Ganganagar — once verified information is available.',
      kicker: 'Services & activities',
      titleHtml: 'The work itself, <em>listed here</em>.',
      intro:
        'The trust’s services, camps and programmes will be listed here after the trust confirms them. We do not publish old or guessed details.',
      serviceTitle: 'Services',
      services: [
        { n: '01', title: ph('Add the service name'), rows: [['Details', ph('Add the service description')], ['Who it is for', ph('Add the beneficiaries')], ['How to join', ph('Add the process')]] },
        { n: '02', title: ph('Add the service name'), rows: [['Details', ph('Add the service description')], ['Who it is for', ph('Add the beneficiaries')], ['How to join', ph('Add the process')]] },
        { n: '03', title: ph('Add the service name'), rows: [['Details', ph('Add the service description')], ['Who it is for', ph('Add the beneficiaries')], ['How to join', ph('Add the process')]] }
      ],
      eventTitle: 'Upcoming activities',
      eventEmptyTitle: 'Nothing listed at the moment',
      eventEmptyBody:
        'When the trust announces a programme, camp or meeting and confirms the details, the date, time and place will appear here.',
      eventEmptyCta: 'See ways to join in',
      helpTitle: 'Know something about the services?',
      helpBody: 'If you have accurate information about a service, camp or activity, send it through the contact page.'
    },

    involved: {
      title: 'Get Involved',
      description:
        'Join Manav Seva Ashram (Trust), Sri Ganganagar through volunteering, support or suggestions.',
      kicker: 'Get involved',
      titleHtml: 'The <em>easiest</em> way to join in.',
      intro:
        'There are three main ways to join the trust’s work — time, financial support, and material or advice. The status of each is stated plainly below.',
      ways: [
        {
          n: '01',
          title: 'Volunteering',
          body: 'Help with time and skills — office work, support at events, or documentation.',
          rows: [['Contact', ph('Add the volunteering contact')], ['Availability', ph('Add days/hours')]]
        },
        {
          n: '02',
          title: 'Financial support',
          body:
            'Payment buttons stay disabled until verified bank, UPI or QR details are provided, so that nobody sends money to the wrong account.',
          rows: [['Status', 'Payment details awaited'], ['Safety', 'Always confirm an account directly with the trust']],
          link: { href: '/donate', label: 'Support page' }
        },
        {
          n: '03',
          title: 'Material and advice',
          body: 'Books, medicines, needed supplies, or a suggestion for this website — all welcome.',
          rows: [['Contact', ph('Add a contact')], ['Needed items', ph('Add the list of needed items')]]
        }
      ],
      noteTitle: 'Before you send anything',
      noteBody:
        'The trust never asks anyone for an OTP, bank password or card details over the phone. Confirm any account or UPI ID with the trust’s official number — and that number will be added here only after it is verified.',
      contactTitle: 'Contact for joining in',
      contactBody: 'Direct call and email buttons appear here as soon as verified contact details are available.'
    },

    contact: {
      title: 'Contact',
      description:
        'Contact Manav Seva Ashram (Trust), Sri Ganganagar — address, phone, email and visiting information.',
      kicker: 'Contact',
      titleHtml: 'Talk to <em>us</em>.',
      intro:
        'Verified address, phone, email and visiting hours will be added here. Until then no phone number or address is published on this site.',
      cards: [
        { icon: 'pin', label: 'Address', value: ph('Add the address'), action: 'directions' },
        { icon: 'phone', label: 'Phone', value: ph('Add the phone number'), action: 'call' },
        { icon: 'whatsapp', label: 'WhatsApp', value: ph('Add the WhatsApp number'), action: 'whatsapp' },
        { icon: 'mail', label: 'Email', value: ph('Add the email'), action: 'email' },
        { icon: 'clock', label: 'Visiting hours', value: ph('Add the hours'), action: null }
      ],
      visitTitle: 'Before you visit',
      visitBody:
        'For a visit, documents or any matter about support, please get a time on the phone first. The buttons here become active once contact details are available.',
      sendTitle: 'Send information or a correction',
      sendBody:
        'Content on this site comes from the trust. To send a fact or point out a correction, write or call directly once email and phone details are available.',
      sendStep: [
        'Write from an official trust address.',
        'The information is checked before it is published.',
        'Include a document or reference with any correction.'
      ]
    },

    donate: {
      title: 'Support',
      description:
        'Support Manav Seva Ashram (Trust), Sri Ganganagar — online payments are disabled until verified payment details exist.',
      kicker: 'Support',
      titleHtml: 'Support the work, <em>to the right place</em>.',
      intro:
        'The trust has not yet provided verified bank or UPI details, so no payment button on this page is active. Once the details arrive this page turns on by itself.',
      statusTitle: 'Payments are disabled for now',
      statusBody:
        'This is deliberate, so that money cannot reach a wrong account. Please do not send money to any account number or UPI ID you find elsewhere without confirming it with the trust.',
      buttons: { upi: 'Support via UPI', bank: 'View bank details', receipt: 'About receipts' },
      bankTitle: 'Bank details',
      bankRows: [
        ['Account name', ph('Add the account holder name')],
        ['Bank', ph('Add the bank name')],
        ['Account number', ph('Add the account number')],
        ['IFSC', ph('Add the IFSC')],
        ['UPI ID', ph('Add the UPI ID')]
      ],
      otherTitle: 'Help without paying',
      otherBody: 'Besides money, time, material and advice are all valuable.',
      otherLink: { href: '/get-involved', label: 'See other ways' },
      taxTitle: 'Tax exemption',
      taxBody:
        'This website makes no claim of any tax exemption such as 12A or 80G. That information will be added only with the certificates.',
      safetyTitle: 'Stay safe',
      safety: [
        'Never share an OTP, bank password or card details with anyone — the trust does not ask for them.',
        'Confirm the account with the trust’s official number before paying.',
        'This website has no card or payment form, and stores no form data.'
      ]
    },

    faq: {
      title: 'FAQ',
      description:
        'Frequently asked questions about Manav Seva Ashram (Trust), Sri Ganganagar — registration, donations, volunteering, installing the app and verifying information.',
      kicker: 'FAQ',
      titleHtml: 'The questions people <em>ask</em>.',
      intro: 'Straight answers to the most common questions, as far as the information goes.',
      groups: [
        {
          title: 'About the trust',
          items: [
            {
              q: 'What is the trust’s full name and registration number?',
              a: 'Manav Seva Ashram (Trust), Sri Ganganagar — registration number <b>202401103039492</b>. The registration Act, office and date will be added here once the trust provides them.'
            },
            {
              q: 'Is this the trust’s official site?',
              a: 'This website and app are built for the trust’s information and use the emblem supplied by the trust. Confirm the official domain with the trust — it will be listed here after verification.'
            },
            {
              q: 'What are the trust’s aims?',
              a: 'The aims are recorded in the trust deed. A verified copy will be summarised on the About page. We do not write aims from assumption.'
            }
          ]
        },
        {
          title: 'Support and donations',
          items: [
            {
              q: 'How can I donate?',
              a: 'There are no payment details on the site yet, so the donation buttons are disabled. Verified bank/UPI details will appear on the Support page as soon as they exist.'
            },
            {
              q: 'How do I verify payment details?',
              a: 'Confirm any account directly with the trust’s official phone number. That number will be published here only after verification; until then please do not send money to any number you are given.'
            },
            {
              q: 'Will I get a tax deduction (80G)?',
              a: 'This site makes no claim of 12A/80G exemption. That information is added only when certificates are available.'
            },
            {
              q: 'What can I do besides donating?',
              a: 'Time (volunteering), material and advice all help. The Get Involved page states the status of each route.'
            }
          ]
        },
        {
          title: 'App and website',
          items: [
            {
              q: 'How do I install the app?',
              a: 'On Android, tap “Install the app” in Chrome or Edge. On iPhone and iPad there is no one-click install — open Safari, tap Share (□↑) and choose “Add to Home Screen”. On a computer, use the install icon in the address bar.'
            },
            {
              q: 'Does the app work offline?',
              a: 'Pages you have already opened may appear even with a weak or missing connection. New information needs the internet. No form or personal data is stored.'
            },
            {
              q: 'Why is some information missing?',
              a: 'On purpose. Facts the trust has not confirmed in writing are not published — their place is marked in brackets. This keeps a wrong address, number or claim from reaching people.'
            },
            {
              q: 'What if something here is wrong?',
              a: 'Send the trust a written note through the contact page. Including a document or reference makes checking easier.'
            }
          ]
        }
      ],
      stillTitle: 'Your question is not here?',
      stillBody: 'The contact page explains how to send us information.'
    }
  },

  notFound: {
    title: 'Page not found',
    description: 'The page you asked for is not available.',
    heading: 'We could not find that page',
    body: 'The page may have moved, or the address may be mistyped. Pick a page from the links below.',
    code: '404'
  },

  offline: {
    title: 'Offline',
    description: 'No internet connection.',
    heading: 'You are offline',
    body: 'This page appears when the connection is down. Pages you have already opened can still be read offline. Use the button below when the network returns.'
  }
};
