/* SmartSchool ERP - Indian language selector and lightweight UI localization.
   User-entered names, notices, chat messages and other records are preserved as entered. */
(function () {
  'use strict';

  const LANGUAGES = [
    { code: 'en', name: 'English' },
    { code: 'as', name: 'অসমীয়া' },
    { code: 'bn', name: 'বাংলা' },
    { code: 'brx', name: 'बड़ो' },
    { code: 'doi', name: 'डोगरी' },
    { code: 'gu', name: 'ગુજરાતી' },
    { code: 'hi', name: 'हिन्दी' },
    { code: 'kn', name: 'ಕನ್ನಡ' },
    { code: 'ks', name: 'کٲشُر', dir: 'rtl' },
    { code: 'kok', name: 'कोंकणी' },
    { code: 'mai', name: 'मैथिली' },
    { code: 'ml', name: 'മലയാളം' },
    { code: 'mni', name: 'মৈতৈলোন্' },
    { code: 'mr', name: 'मराठी' },
    { code: 'ne', name: 'नेपाली' },
    { code: 'or', name: 'ଓଡ଼ିଆ' },
    { code: 'pa', name: 'ਪੰਜਾਬੀ' },
    { code: 'sa', name: 'संस्कृतम्' },
    { code: 'sat', name: 'ᱥᱟᱱᱛᱟᱲᱤ' },
    { code: 'sd', name: 'سنڌي', dir: 'rtl' },
    { code: 'ta', name: 'தமிழ்' },
    { code: 'te', name: 'తెలుగు' },
    { code: 'ur', name: 'اردو', dir: 'rtl' }
  ];

  const COMMON = {
    en: ['Language', 'Select language', 'Settings', 'Login', 'Logout', 'Dashboard', 'Attendance', 'Notices', 'Class Chat', 'School ID', 'Password', 'Principal', 'Teacher', 'Student', 'Save', 'Clear', 'Active', 'Paused'],
    hi: ['भाषा', 'भाषा चुनें', 'सेटिंग्स', 'लॉगिन', 'लॉगआउट', 'डैशबोर्ड', 'उपस्थिति', 'सूचनाएँ', 'कक्षा चैट', 'स्कूल आईडी', 'पासवर्ड', 'प्रधानाचार्य', 'शिक्षक', 'विद्यार्थी', 'सहेजें', 'साफ़ करें', 'सक्रिय', 'स्थगित'],
    mr: ['भाषा', 'भाषा निवडा', 'सेटिंग्ज', 'लॉगिन', 'लॉगआउट', 'डॅशबोर्ड', 'हजेरी', 'सूचना', 'वर्ग चॅट', 'शाळा आयडी', 'पासवर्ड', 'मुख्याध्यापक', 'शिक्षक', 'विद्यार्थी', 'जतन करा', 'पुसून टाका', 'सुरू', 'स्थगित'],
    bn: ['ভাষা', 'ভাষা নির্বাচন করুন', 'সেটিংস', 'লগইন', 'লগআউট', 'ড্যাশবোর্ড', 'উপস্থিতি', 'বিজ্ঞপ্তি', 'শ্রেণি চ্যাট', 'স্কুল আইডি', 'পাসওয়ার্ড', 'প্রধান শিক্ষক', 'শিক্ষক', 'শিক্ষার্থী', 'সংরক্ষণ করুন', 'মুছে ফেলুন', 'সক্রিয়', 'স্থগিত'],
    gu: ['ભાષા', 'ભાષા પસંદ કરો', 'સેટિંગ્સ', 'લૉગિન', 'લૉગઆઉટ', 'ડેશબોર્ડ', 'હાજરી', 'સૂચનાઓ', 'વર્ગ ચેટ', 'શાળા ID', 'પાસવર્ડ', 'આચાર્ય', 'શિક્ષક', 'વિદ્યાર્થી', 'સાચવો', 'સાફ કરો', 'ચાલુ', 'સ્થગિત'],
    kn: ['ಭಾಷೆ', 'ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ', 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು', 'ಲಾಗಿನ್', 'ಲಾಗ್ ಔಟ್', 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', 'ಹಾಜರಾತಿ', 'ಸೂಚನೆಗಳು', 'ತರಗತಿ ಚಾಟ್', 'ಶಾಲೆಯ ಐಡಿ', 'ಪಾಸ್‌ವರ್ಡ್', 'ಪ್ರಾಂಶುಪಾಲರು', 'ಶಿಕ್ಷಕರು', 'ವಿದ್ಯಾರ್ಥಿ', 'ಉಳಿಸಿ', 'ತೆರವುಗೊಳಿಸಿ', 'ಸಕ್ರಿಯ', 'ತಾತ್ಕಾಲಿಕ ಸ್ಥಗಿತ'],
    ml: ['ഭാഷ', 'ഭാഷ തിരഞ്ഞെടുക്കുക', 'ക്രമീകരണങ്ങൾ', 'ലോഗിൻ', 'ലോഗ് ഔട്ട്', 'ഡാഷ്ബോർഡ്', 'ഹാജർ', 'അറിയിപ്പുകൾ', 'ക്ലാസ് ചാറ്റ്', 'സ്കൂൾ ഐഡി', 'പാസ്‌വേഡ്', 'പ്രിൻസിപ്പൽ', 'അധ്യാപകൻ', 'വിദ്യാർത്ഥി', 'സേവ് ചെയ്യുക', 'മായ്ക്കുക', 'സജീവം', 'താൽക്കാലികമായി നിർത്തി'],
    ta: ['மொழி', 'மொழியைத் தேர்ந்தெடுக்கவும்', 'அமைப்புகள்', 'உள்நுழைவு', 'வெளியேறு', 'முகப்புப் பலகை', 'வருகைப் பதிவு', 'அறிவிப்புகள்', 'வகுப்பு அரட்டை', 'பள்ளி ID', 'கடவுச்சொல்', 'தலைமை ஆசிரியர்', 'ஆசிரியர்', 'மாணவர்', 'சேமிக்கவும்', 'அழிக்கவும்', 'செயலில்', 'நிறுத்தப்பட்டது'],
    te: ['భాష', 'భాషను ఎంచుకోండి', 'సెట్టింగ్‌లు', 'లాగిన్', 'లాగ్ అవుట్', 'డాష్‌బోర్డ్', 'హాజరు', 'ప్రకటనలు', 'తరగతి చాట్', 'పాఠశాల ID', 'పాస్‌వర్డ్', 'ప్రధానోపాధ్యాయుడు', 'ఉపాధ్యాయుడు', 'విద్యార్థి', 'సేవ్ చేయండి', 'తొలగించండి', 'చురుకుగా ఉంది', 'నిలిపివేయబడింది'],
    pa: ['ਭਾਸ਼ਾ', 'ਭਾਸ਼ਾ ਚੁਣੋ', 'ਸੈਟਿੰਗਾਂ', 'ਲਾਗਇਨ', 'ਲਾਗਆਉਟ', 'ਡੈਸ਼ਬੋਰਡ', 'ਹਾਜ਼ਰੀ', 'ਸੂਚਨਾਵਾਂ', 'ਕਲਾਸ ਚੈਟ', 'ਸਕੂਲ ID', 'ਪਾਸਵਰਡ', 'ਮੁੱਖ ਅਧਿਆਪਕ', 'ਅਧਿਆਪਕ', 'ਵਿਦਿਆਰਥੀ', 'ਸੰਭਾਲੋ', 'ਸਾਫ਼ ਕਰੋ', 'ਚਾਲੂ', 'ਰੋਕਿਆ ਹੋਇਆ'],
    or: ['ଭାଷା', 'ଭାଷା ବାଛନ୍ତୁ', 'ସେଟିଂସ୍', 'ଲଗଇନ୍', 'ଲଗଆଉଟ୍', 'ଡ୍ୟାସବୋର୍ଡ', 'ଉପସ୍ଥାନ', 'ବିଜ୍ଞପ୍ତି', 'ଶ୍ରେଣୀ ଚାଟ୍', 'ବିଦ୍ୟାଳୟ ID', 'ପାସୱାର୍ଡ', 'ପ୍ରଧାନଶିକ୍ଷକ', 'ଶିକ୍ଷକ', 'ଛାତ୍ର', 'ସଂରକ୍ଷଣ କରନ୍ତୁ', 'ସଫା କରନ୍ତୁ', 'ସକ୍ରିୟ', 'ସ୍ଥଗିତ'],
    as: ['ভাষা', 'ভাষা বাছনি কৰক', 'ছেটিংছ', 'লগইন', 'লগআউট', 'ডেশ্বব’ৰ্ড', 'উপস্থিতি', 'জাননী', 'শ্ৰেণী চেট', 'বিদ্যালয় ID', 'পাছৱৰ্ড', 'অধ্যক্ষ', 'শিক্ষক', 'শিক্ষাৰ্থী', 'সংৰক্ষণ কৰক', 'মচি পেলাওক', 'সক্ৰিয়', 'স্থগিত'],
    ne: ['भाषा', 'भाषा छान्नुहोस्', 'सेटिङहरू', 'लगइन', 'लगआउट', 'ड्यासबोर्ड', 'हाजिरी', 'सूचनाहरू', 'कक्षा च्याट', 'विद्यालय ID', 'पासवर्ड', 'प्रधानाध्यापक', 'शिक्षक', 'विद्यार्थी', 'सुरक्षित गर्नुहोस्', 'मेटाउनुहोस्', 'सक्रिय', 'स्थगित'],
    sa: ['भाषा', 'भाषां चिनुत', 'व्यवस्थाः', 'प्रवेशः', 'निर्गमः', 'मुख्यपृष्ठम्', 'उपस्थितिः', 'सूचनाः', 'कक्षासंवादः', 'विद्यालयपरिचयः', 'गुप्तशब्दः', 'प्रधानाचार्यः', 'अध्यापकः', 'छात्रः', 'रक्षतु', 'अपनयतु', 'सक्रियम्', 'स्थगितम्'],
    ur: ['زبان', 'زبان منتخب کریں', 'ترتیبات', 'لاگ اِن', 'لاگ آؤٹ', 'ڈیش بورڈ', 'حاضری', 'اطلاعات', 'کلاس چیٹ', 'اسکول آئی ڈی', 'پاس ورڈ', 'پرنسپل', 'استاد', 'طالب علم', 'محفوظ کریں', 'صاف کریں', 'فعال', 'معطل'],
    kok: ['भास', 'भास निवडात', 'सेटिंग्स', 'लॉगिन', 'लॉगआउट', 'डॅशबोर्ड', 'हजेरी', 'सूचनो', 'वर्ग चॅट', 'शाळा आयडी', 'पासवर्ड', 'मुख्याध्यापक', 'शिक्षक', 'विद्यार्थी', 'जतन करात', 'पुसून टाकात', 'सुरू', 'स्थगित'],
    doi: ['भाशा', 'भाशा चुनो', 'सेटिंगां', 'लॉगइन', 'लॉगआउट', 'डैशबोर्ड', 'हाजरी', 'सूचनां', 'कक्षा चैट', 'स्कूल आईडी', 'पासवर्ड', 'प्रधानाचार्य', 'अध्यापक', 'विद्यार्थी', 'सहेजो', 'मिटाओ', 'चालू', 'स्थगित'],
    mai: ['भाषा', 'भाषा चुनू', 'सेटिंग', 'लॉगिन', 'लॉगआउट', 'डैशबोर्ड', 'उपस्थिति', 'सूचना', 'कक्षा चैट', 'विद्यालय ID', 'पासवर्ड', 'प्रधानाध्यापक', 'शिक्षक', 'विद्यार्थी', 'सहेजू', 'मेटाउ', 'सक्रिय', 'स्थगित'],
    brx: ['राव', 'राव बाछि', 'सेटिंग्स', 'लगिन', 'लगआउट', 'डेशबर्ड', 'हाजिरा', 'बिथोन', 'क्लास चेट', 'स्कुल ID', 'पासवर्ड', 'प्रिन्सिपाल', 'सिखिरिगिरि', 'सोलों', 'सेव खालाम', 'फोजोब', 'मावथि', 'स्थगित'],
    ks: ['زَبان', 'زَبان ژارِو', 'ترتیبات', 'لاگ اِن', 'لاگ آؤٹ', 'ڈیش بورڈ', 'حاضری', 'اطلاعات', 'کلاس چیٹ', 'سکول آئی ڈی', 'پاس ورڈ', 'پرنسپل', 'استاد', 'طالب علم', 'محفوظ کٔرِو', 'صاف کٔرِو', 'فعال', 'معطل'],
    mni: ['লোল্লোন', 'লোল্লোন খনবা', 'সেটিংস', 'লগইন', 'লগআউট', 'ডেশবোর্ড', 'অ্যাটেন্ডেন্স', 'নোটিশ', 'ক্লাস চ্যাট', 'স্কুল আইডি', 'পাসওয়ার্ড', 'প্রিন্সিপাল', 'টিচার', 'স্টুডেন্ট', 'সেভ', 'ক্লিয়ার', 'অ্যাক্টিভ', 'পজড'],
    sat: ['ᱯᱟᱹᱨᱥᱤ', 'ᱯᱟᱹᱨᱥᱤ ᱵᱟᱪᱷᱟᱣ', 'ᱥᱮᱴᱤᱝ', 'ᱞᱚᱜᱤᱱ', 'ᱞᱚᱜᱟᱣᱴ', 'ᱰᱮᱥᱵᱚᱨᱰ', 'ᱦᱟᱡᱤᱨᱤ', 'ᱥᱩᱪᱚᱱᱟ', 'ᱠᱞᱟᱥ ᱪᱮᱴ', 'ᱥᱠᱩᱞ ID', 'ᱯᱟᱥᱣᱟᱨᱰ', 'ᱢᱩᱬᱩᱠ ᱤᱫᱤᱭᱟᱹ', 'ᱥᱤᱠᱷᱟᱹᱣᱤᱡ', 'ᱯᱟᱹᱴᱷᱩᱣᱟᱹ', 'ᱥᱟᱵᱟᱣ', 'ᱢᱮᱴᱟᱣ', 'ᱪᱟᱹᱞᱩ', 'ᱛᱷᱟᱢᱵᱟᱣ'],
    sd: ['ٻولي', 'ٻولي چونڊيو', 'سيٽنگون', 'لاگ اِن', 'لاگ آئوٽ', 'ڊيش بورڊ', 'حاضري', 'اطلاع', 'ڪلاس چيٽ', 'اسڪول ID', 'پاسورڊ', 'پرنسپل', 'استاد', 'شاگرد', 'محفوظ ڪريو', 'صاف ڪريو', 'فعال', 'معطل']
  };

  const KEYS = ['Language', 'Select language', 'Settings', 'Login', 'Logout', 'Dashboard', 'Attendance', 'Notices', 'Class Chat', 'School ID', 'Password', 'Principal', 'Teacher', 'Student', 'Save', 'Clear', 'Active', 'Paused'];
  const TRANSLATIONS = {};
  for (const [code, words] of Object.entries(COMMON)) {
    TRANSLATIONS[code] = {};
    KEYS.forEach((key, i) => { TRANSLATIONS[code][key] = words[i]; });
  }
  const EXTRAS = {
    en: ['Role', 'Weekly MCQ', 'Fees', 'Bus GPS'],
    hi: ['भूमिका', 'साप्ताहिक MCQ', 'शुल्क', 'बस GPS'],
    mr: ['भूमिका', 'साप्ताहिक MCQ', 'शुल्क', 'बस GPS'],
    bn: ['ভূমিকা', 'সাপ্তাহিক MCQ', 'ফি', 'বাস GPS'],
    gu: ['ભૂમિકા', 'સાપ્તાહિક MCQ', 'ફી', 'બસ GPS'],
    kn: ['ಪಾತ್ರ', 'ವಾರದ MCQ', 'ಶುಲ್ಕ', 'ಬಸ್ GPS'],
    ml: ['പങ്ക്', 'പ്രതിവാര MCQ', 'ഫീസ്', 'ബസ് GPS'],
    ta: ['பங்கு', 'வாராந்திர MCQ', 'கட்டணம்', 'பேருந்து GPS'],
    te: ['పాత్ర', 'వారపు MCQ', 'ఫీజు', 'బస్సు GPS'],
    pa: ['ਭੂਮਿਕਾ', 'ਹਫ਼ਤਾਵਾਰੀ MCQ', 'ਫੀਸ', 'ਬੱਸ GPS'],
    or: ['ଭୂମିକା', 'ସାପ୍ତାହିକ MCQ', 'ଫି', 'ବସ୍ GPS'],
    as: ['ভূমিকা', 'সাপ্তাহিক MCQ', 'মাচুল', 'বাছ GPS'],
    ne: ['भूमिका', 'साप्ताहिक MCQ', 'शुल्क', 'बस GPS'],
    sa: ['भूमिका', 'साप्ताहिक MCQ', 'शुल्कम्', 'यान GPS'],
    ur: ['کردار', 'ہفتہ وار MCQ', 'فیس', 'بس GPS'],
    kok: ['भूमिका', 'आठवड्याचें MCQ', 'फी', 'बस GPS'],
    doi: ['भूमिका', 'हफ्तावार MCQ', 'फीस', 'बस GPS'],
    mai: ['भूमिका', 'साप्ताहिक MCQ', 'शुल्क', 'बस GPS'],
    brx: ['भूमिका', 'साप्ताहिक MCQ', 'फीस', 'बस GPS'],
    ks: ['کردار', 'ہفتہ وار MCQ', 'فیس', 'بس GPS'],
    mni: ['রোল', 'ৱीकলি MCQ', 'ফীজ', 'বাস GPS'],
    sat: ['ᱯᱟᱹᱛᱤ', 'ᱦᱟᱯᱛᱟ ᱢᱤᱫ MCQ', 'ᱯᱷᱤ', 'ᱵᱟᱥ GPS'],
    sd: ['ڪردار', 'هفتيوار MCQ', 'في', 'بس GPS']
  };
  for (const [code, d] of Object.entries(TRANSLATIONS)) {
    const extra = EXTRAS[code] || EXTRAS.en;
    d.Role = extra[0];
    d['Weekly MCQ'] = extra[1];
    d.Fees = extra[2];
    d['Bus GPS'] = extra[3];
    d['School ID *'] = d['School ID'] + ' *';
    d['Password *'] = d.Password + ' *';
    d['Principal ID *'] = d.Principal + ' ID *';
    d['Teacher ID *'] = d.Teacher + ' ID *';
    d['Student ID *'] = d.Student + ' ID *';
    d['Sign In'] = d.Login;
  }

  const originalText = new WeakMap();
  const originalAttrs = new WeakMap();
  const STORE_KEY = 'schoolaxis_language_v2';
  let current = 'en';

  function safeGet() {
    try { return localStorage.getItem(STORE_KEY) || 'en'; } catch (_) { return 'en'; }
  }
  function safeSet(value) {
    try { localStorage.setItem(STORE_KEY, value); } catch (_) { /* storage may be blocked */ }
  }
  function t(source) {
    const code = current;
    if (code === 'en') return source;
    return (TRANSLATIONS[code] && TRANSLATIONS[code][source]) || source;
  }
  function translateTextNode(node) {
    if (!originalText.has(node)) originalText.set(node, node.nodeValue);
    const raw = originalText.get(node);
    const trimmed = raw.trim();
    if (!trimmed || node.parentElement?.closest('[data-no-translate]')) return;
    const translated = t(trimmed);
    const start = raw.indexOf(trimmed);
    const end = start + trimmed.length;
    const nextValue = raw.slice(0, start) + translated + raw.slice(end);
    if (node.nodeValue !== nextValue) node.nodeValue = nextValue;
  }
  function translateAttributes(root) {
    const selectors = ['placeholder', 'title', 'aria-label'];
    const elements = [];
    if (root.nodeType === 1 && root.matches?.('[placeholder],[title],[aria-label]')) elements.push(root);
    if (root.querySelectorAll) elements.push(...root.querySelectorAll('[placeholder],[title],[aria-label]'));
    for (const el of elements) {
      let cache = originalAttrs.get(el);
      if (!cache) { cache = {}; originalAttrs.set(el, cache); }
      for (const attr of selectors) {
        if (!el.hasAttribute(attr)) continue;
        if (!(attr in cache)) cache[attr] = el.getAttribute(attr);
        el.setAttribute(attr, t(cache[attr]));
      }
    }
  }
  function translateTree(root) {
    if (!root || root.nodeType === 1 && root.closest?.('[data-no-translate]')) return;
    if (root.nodeType === 3) { translateTextNode(root); return; }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(translateTextNode);
    translateAttributes(root);
  }
  function syncPickers() {
    document.querySelectorAll('[data-language-select]').forEach(select => { select.value = current; });
  }
  function applyLanguage(code) {
    current = LANGUAGES.some(x => x.code === code) ? code : 'en';
    document.documentElement.lang = current;
    const lang = LANGUAGES.find(x => x.code === current);
    document.documentElement.dir = lang?.dir || 'ltr';
    safeSet(current);
    syncPickers();
    translateTree(document.body);
    document.dispatchEvent(new CustomEvent('smartschool:languagechange', { detail: { language: current } }));
  }
  function mountPicker(host) {
    if (host.dataset.mounted === 'true') return;
    host.dataset.mounted = 'true';
    const label = document.createElement('label');
    label.className = 'block text-xs font-semibold mb-1';
    label.dataset.i18n = 'Language';
    label.textContent = 'Language';
    const select = document.createElement('select');
    select.dataset.languageSelect = 'true';
    select.setAttribute('aria-label', 'Language');
    select.className = host.dataset.compact === 'true' ? 'text-xs rounded-lg px-2 py-1.5 w-auto min-w-32' : 'w-full rounded-lg px-3 py-2 text-sm';
    LANGUAGES.forEach(item => {
      const option = document.createElement('option');
      option.value = item.code;
      option.textContent = item.name;
      select.appendChild(option);
    });
    select.addEventListener('change', () => applyLanguage(select.value));
    host.append(label, select);
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-language-picker]').forEach(mountPicker);
    applyLanguage(safeGet());
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'childList') record.addedNodes.forEach(node => {
          if (node.nodeType === 1 || node.nodeType === 3) translateTree(node);
        });
        else if (record.type === 'characterData') translateTextNode(record.target);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  });

  window.SmartSchoolLanguage = {
    languages: LANGUAGES,
    get: () => current,
    set: applyLanguage,
    t
  };
})();
