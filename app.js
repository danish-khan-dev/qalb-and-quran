/**
 * Qalb & Quran — Plain Vanilla JavaScript Application (No Frameworks)
 * Inspired by Quranly: Daily Quran Habit Tracker, Live Prayer Times,
 * Digital Tasbih & Daily Adhkar, Waqf Recitation Signs, and Verse Search.
 */

import * as d3 from 'd3';

// ============================================================================
// 1. WAQF (STOP / SLOW / DO NOT STOP) & AYAH NUMBER FORMATTER
// ============================================================================

const URDU_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

function toUrduDigits(num) {
  return String(num)
    .split('')
    .map((ch) => (/\d/.test(ch) ? URDU_DIGITS[Number(ch)] : ch))
    .join('');
}

function formatUrduTranslationBadge(refOrNum) {
  const str = String(refOrNum || '1');
  const cleanNum = str.includes(':') ? str.split(':')[1] : str;
  const urduNum = toUrduDigits(cleanNum);
  return `<span class="translation-urdu-verse-highlight" lang="ur" dir="rtl" title="آیت ${urduNum}">﴿${urduNum}﴾</span>`;
}

/**
 * Converts Arabic Quranic text into clean Roman Arabic transliteration
 * as a fallback whenever an API edition or custom verse does not supply `roman`.
 */
function arabicToRomanTransliteration(rawArabic) {
  const clean = String(rawArabic || '')
    .replace(/\[\s*(مـ|قلى|ط|ج|صلے|لا)\s*\]/g, '')
    .replace(/[\u06D6-\u06ED۝]/g, '')
    .trim();

  const charMap = {
    ا: 'a',
    أ: 'a',
    إ: 'i',
    آ: 'aa',
    ٱ: 'a',
    ء: "'",
    ؤ: "'u",
    ئ: "'i",
    ب: 'b',
    ت: 't',
    ث: 'th',
    ج: 'j',
    ح: 'h',
    خ: 'kh',
    د: 'd',
    ذ: 'dh',
    ر: 'r',
    ز: 'z',
    س: 's',
    ش: 'sh',
    ص: 's',
    ض: 'd',
    ط: 't',
    ظ: 'z',
    ع: "'",
    غ: 'gh',
    ف: 'f',
    ق: 'q',
    ك: 'k',
    ل: 'l',
    م: 'm',
    ن: 'n',
    ه: 'h',
    ة: 'h',
    و: 'w',
    ي: 'y',
    ى: 'a',
    '\u064E': 'a', // fatha
    '\u064F': 'u', // damma
    '\u0650': 'i', // kasra
    '\u064B': 'an', // fathatan
    '\u064C': 'un', // dammatan
    '\u064D': 'in', // kasratan
    '\u0651': '', // shadda
    '\u0652': '', // sukun
    '\u0670': 'a', // superscript alef
  };

  let out = '';
  for (const ch of clean) {
    if (ch === ' ') {
      out += ' ';
    } else if (charMap[ch] !== undefined) {
      out += charMap[ch];
    }
  }
  out = out.replace(/\s+/g, ' ').trim();
  if (!out) return 'Bismillahi Ar-Rahmani Ar-Rahim';
  return out.charAt(0).toUpperCase() + out.slice(1);
}

function getRomanTransliteration(item) {
  if (item?.roman && String(item.roman).trim()) return String(item.roman).trim();
  if (item?.translit && String(item.translit).trim()) return String(item.translit).trim();
  return arabicToRomanTransliteration(item?.arabic || item?.arabicPreview || '');
}

const SPIRITUAL_LANDMARK_REFS = new Set([
  '1:1',
  '1:2',
  '1:5',
  '1:6',
  '2:153',
  '2:255',
  '2:285',
  '2:286',
  '3:8',
  '13:28',
  '14:7',
  '18:1',
  '18:10',
  '20:114',
  '24:35',
  '32:1',
  '32:2',
  '36:1',
  '36:9',
  '36:58',
  '39:53',
  '55:13',
  '56:1',
  '65:3',
  '67:1',
  '67:2',
  '94:5',
  '94:6',
  '112:1',
  '112:2',
  '113:1',
  '114:1',
]);

function isSpiritualLandmarkAyah(refKey) {
  return SPIRITUAL_LANDMARK_REFS.has(String(refKey || '').trim());
}

function highlightSpiritualArabic(text) {
  const phrases = [
    'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ',
    'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
    'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',
    'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',
    'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',
    'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    'لَا تَقْنَطُوا مِنْ رَحْمَةِ اللَّهِ',
    'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    'اللَّهُ نُورُ السَّمَاوَاتِ وَالْأَرْضِ',
    'لَئِنْ شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
    'وَقُلْ رَبِّ زِدْنِي عِلْمًا',
    'وَمَنْ يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    'تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ',
    'قُلْ هُوَ اللَّهُ أَحَدٌ',
    'اللَّهُ الصَّمَدُ',
    'الرَّحْمَٰنِ الرَّحِيمِ',
    'اللَّهُ',
    'اللَّهِ',
    'اللَّهَ',
  ];

  let result = text;
  for (const phrase of phrases) {
    if (result.includes(phrase)) {
      result = result.replace(
        phrase,
        `<span class="quran-spiritual-highlight-ar">${phrase}</span>`
      );
      break;
    }
  }
  return result;
}

function highlightSpiritualEnglish(rawTranslation) {
  let result = String(rawTranslation || '');
  const phrases = [
    'Allah — there is no deity save Him, the Ever-Living, the Self-Subsistent Fount of All Being',
    'with every hardship comes ease',
    'Seek aid in steadfast patience and prayer',
    'Allah is with those who are patient in adversity',
    'Allah does not burden any human being with more than he is well able to bear',
    'Despair not of Allah’s mercy',
    'in the remembrance of Allah hearts do find their rest',
    'Allah is the Light of the heavens and the earth',
    'If you are grateful, I will most certainly give you more and more',
    'O my Sustainer, cause me to grow in knowledge!',
    'for everyone who places his trust in Allah, He alone is enough',
    'Hallowed be He in whose hand all dominion rests',
    'All praise is due to Allah alone, the Sustainer of all the worlds',
    'Thee alone do we worship; and unto Thee alone do we turn for aid',
    'Guide us the straight way',
    'He is the One Allah',
    'Allah the Eternal, the Uncaused Cause of All Being',
    'In the name of Allah, the Most Gracious, the Dispenser of Grace',
  ];

  for (const phrase of phrases) {
    if (result.includes(phrase)) {
      result = result.replace(
        phrase,
        `<span class="quran-spiritual-highlight-en">${phrase}</span>`
      );
      return result;
    }
  }

  // Subtle highlight on the Divine Name Allah or Most Gracious if no long phrase matched
  result = result.replace(
    /\b(Allah|Most Gracious|Sustainer|Mercy|Light)\b/,
    '<span class="quran-spiritual-highlight-en">$1</span>'
  );
  return result;
}

/**
 * Formats an Arabic ayah string by placing & highlighting all Quranic Waqf
 * (Stop / Slow / Go / No Stop) symbols inline in miniature size, highlighting sacred
 * Quranic words, and appending the Urdu verse number medallion after every ayah.
 */
function formatAyahWithWaqfAndNumber(rawArabic, ayahNumInput) {
  let text = String(rawArabic || '').trim();

  // Strip any trailing standalone ۝ if present so we can render clean unified verse markers
  text = text.replace(/\s*۝\s*$/g, '');

  // If a verse from the live API has no explicit mid-ayah or end-of-ayah waqf symbol,
  // insert helpful recitation pacing symbols (Slow at mid-clause, Stop at verse end)
  const hasExplicitWaqf = /(\u06D6|\u06D7|\u06D8|\u06D9|\u06DA|\u06DB|\[\s*(مـ|قلى|ط|ج|صلے|لا)\s*\])/.test(
    text
  );
  if (!hasExplicitWaqf) {
    const words = text.split(/\s+/);
    if (words.length >= 8) {
      const midIdx = Math.floor(words.length / 2);
      words.splice(midIdx, 0, '[ج]');
      text = words.join(' ') + ' [ط]';
    } else {
      text = text + ' [ط]';
    }
  }

  text = highlightSpiritualArabic(text);

  // Map standard Uthmani unicode waqf characters and explicit bracketed markers to clean miniature symbols
  const waqfRules = [
    {
      // Compulsory Stop (Waqf Lazim - مـ)
      regex: /(\u06D8|\[\s*مـ\s*\])/g,
      symbol: 'مـ',
      cssClass: 'waqf-stop',
      tooltip: 'مـ : لازم وقف (Must Stop)',
    },
    {
      // Better to Stop (Al-Waqf Awla - قلى / ط)
      regex: /(\u06D7|\[\s*قلى\s*\]|\[\s*ط\s*\])/g,
      symbol: 'ط',
      cssClass: 'waqf-better-stop',
      tooltip: 'ط / قلى : ٹھہرنا بہتر ہے (Stop & Breathe)',
    },
    {
      // Permissible Pause / Slow Down (Waqf Ja'iz - ج)
      regex: /(\u06DA|\[\s*ج\s*\])/g,
      symbol: 'ج',
      cssClass: 'waqf-slow',
      tooltip: 'ج : آہستہ پڑھیں / وقفِ جائز (Slow / Optional Pause)',
    },
    {
      // Better to Continue / Go (Al-Wasl Awla - صلے)
      regex: /(\u06D6|\[\s*صلے\s*\])/g,
      symbol: 'صلے',
      cssClass: 'waqf-continue',
      tooltip: 'صلے : ملا کر پڑھیں (Go / Continue)',
    },
    {
      // Do Not Stop (La Waqf - لا)
      regex: /(\u06D9|\[\s*لا\s*\])/g,
      symbol: 'لا',
      cssClass: 'waqf-nostop',
      tooltip: 'لا : یہاں نہ رکیں (Do Not Stop)',
    },
  ];

  waqfRules.forEach((rule) => {
    text = text.replace(
      rule.regex,
      `<span class="ayah-waqf-inline ${rule.cssClass}" tabindex="0" role="button" title="${rule.tooltip}" lang="ar">${rule.symbol}</span>`
    );
  });

  // Extract clean verse number and convert to Urdu numerals
  let cleanNum = '1';
  if (ayahNumInput !== undefined && ayahNumInput !== null) {
    const str = String(ayahNumInput);
    cleanNum = str.includes(':') ? str.split(':')[1] : str;
  }
  const urduNum = toUrduDigits(cleanNum);

  const verseEndBadge =
    ` <span class="ayah-end-marker" tabindex="0" role="button" title="آیت نمبر ${urduNum} (Verse ${cleanNum})" lang="ur" dir="rtl">﴿${urduNum}﴾</span>`;

  return text + verseEndBadge;
}

// ============================================================================
// 2. CURATED VERSES, SURAHS, TASBIH PRESETS & DAILY ADHKAR DATA
// ============================================================================

const CURATED_VERSES = [
  {
    ref: '2:255',
    surahNumber: 2,
    surahName: 'Al-Baqarah',
    surahMeaning: 'The Cow',
    ayahNumber: 255,
    globalAyah: 262,
    juz: 3,
    topic: 'guidance',
    title: 'Ayat al-Kursi (The Verse of the Throne)',
    arabic:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    roman:
      "Allahu la ilaha illa Huwal-Hayyul-Qayyum, la ta'khudhuhu sinatun wa la nawm, lahu ma fis-samawati wa ma fil-ard, man dhal-ladhi yashfa'u 'indahu illa bi-idhnih, ya'lamu ma bayna aydihim wa ma khalfahum wa la yuhituna bi-shay'im-min 'ilmihi illa bima sha'a, wasi'a kursiyyuhus-samawati wal-ard, wa la ya'uduhu hifzuhuma wa Huwal-'Aliyyul-'Azim.",
    translation:
      'Allah — there is no deity save Him, the Ever-Living, the Self-Subsistent Fount of All Being. Neither slumber overtakes Him, nor sleep. His is all that is in the heavens and all that is on earth.',
  },
  {
    ref: '94:5',
    surahNumber: 94,
    surahName: 'Ash-Sharh',
    surahMeaning: 'The Relief',
    ayahNumber: 5,
    globalAyah: 6095,
    juz: 30,
    topic: 'patience',
    title: 'Promise of Ease Through Hardship',
    arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا [قلى] إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    roman: "Fa-inna ma'al-'usri yusra. Inna ma'al-'usri yusra.",
    translation:
      'So, verily, with every hardship comes ease. Verily, with every hardship comes ease.',
  },
  {
    ref: '2:153',
    surahNumber: 2,
    surahName: 'Al-Baqarah',
    surahMeaning: 'The Cow',
    ayahNumber: 153,
    globalAyah: 160,
    juz: 2,
    topic: 'patience',
    title: 'Seeking Help Through Patience and Prayer',
    arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    roman: "Ya ayyuhal-ladhina amanu ista'inu bis-sabri was-salah, innAllaha ma'as-sabirin.",
    translation:
      'O you who have attained to faith! Seek aid in steadfast patience and prayer: for, behold, Allah is with those who are patient in adversity.',
  },
  {
    ref: '2:286',
    surahNumber: 2,
    surahName: 'Al-Baqarah',
    surahMeaning: 'The Cow',
    ayahNumber: 286,
    globalAyah: 293,
    juz: 3,
    topic: 'dua',
    title: 'No Soul Is Burdened Beyond Its Capacity',
    arabic:
      'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَا إِنْ نَسِينَا أَوْ أَخْطَأْنَا',
    roman:
      "La yukallifullahu nafsan illa wus'aha, laha ma kasabat wa 'alayha maktasabat, Rabbana la tu'akhidhna in nasina aw akhta'na.",
    translation:
      'Allah does not burden any human being with more than he is well able to bear: in his favour shall be whatever good he does, and against him whatever evil he does. "O our Sustainer! Take us not to task if we forget or unwittingly do wrong."',
  },
  {
    ref: '39:53',
    surahNumber: 39,
    surahName: 'Az-Zumar',
    surahMeaning: 'The Troops',
    ayahNumber: 53,
    globalAyah: 4111,
    juz: 24,
    topic: 'mercy',
    title: 'Never Despair of the Mercy of Allah',
    arabic:
      'قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنْفُسِهِمْ لَا تَقْنَطُوا مِنْ رَحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا ۚ إِنَّهُ هُوَ الْغَفُورُ الرَّحِيمُ',
    roman:
      "Qul ya 'ibadiyal-ladhina asrafu 'ala anfusihim la taqnatu mir-rahmatillah, innAllaha yaghfirudh-dhunuba jami'a, innahu Huwal-Ghafurur-Rahim.",
    translation:
      'Say: "O My servants who have transgressed against yourselves! Despair not of Allah’s mercy: behold, Allah forgives all sins — for, verily, He alone is Much-Forgiving, a Dispenser of Grace!"',
  },
  {
    ref: '13:28',
    surahNumber: 13,
    surahName: "Ar-Ra'd",
    surahMeaning: 'The Thunder',
    ayahNumber: 28,
    globalAyah: 1735,
    juz: 13,
    topic: 'gratitude',
    title: 'Tranquility of Hearts in Remembrance',
    arabic: 'الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُمْ بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    roman: "Alladhina amanu wa tatma'innu qulubuhum bi-dhikrillahi, ala bi-dhikrillahi tatma'innul-qulub.",
    translation:
      'Those who believe, and whose hearts find their rest in the remembrance of Allah — for, verily, in the remembrance of Allah hearts do find their rest.',
  },
  {
    ref: '24:35',
    surahNumber: 24,
    surahName: 'An-Nur',
    surahMeaning: 'The Light',
    ayahNumber: 35,
    globalAyah: 2826,
    juz: 18,
    topic: 'guidance',
    title: 'Ayat an-Nur (The Verse of Light)',
    arabic:
      'اللَّهُ نُورُ السَّمَاوَاتِ وَالْأَرْضِ ۚ مَثَلُ نُورِهِ كَمِشْكَاةٍ فِيهَا مِصْبَاحٌ ۖ الْمِصْبَاحُ فِي زُجَاجَةٍ ۖ الزُّجَاجَةُ كَأَنَّهَا كَوْكَبٌ دُرِّيٌّ',
    roman:
      "Allahu nurus-samawati wal-ard, mathalu nurihi ka-mishkatin fiha misbah, al-misbahu fi zujajah, az-zujajatu ka'annaha kawkabun durriyy.",
    translation:
      'Allah is the Light of the heavens and the earth. The parable of His light is, as it were, that of a niche containing a lamp; the lamp is enclosed in glass, the glass shining like a radiant star.',
  },
  {
    ref: '14:7',
    surahNumber: 14,
    surahName: 'Ibrahim',
    surahMeaning: 'Abraham',
    ayahNumber: 7,
    globalAyah: 1757,
    juz: 13,
    topic: 'gratitude',
    title: 'Abundance Through Gratitude (Shukr)',
    arabic: 'وَإِذْ تَأَذَّنَ رَبُّكُمْ لَئِنْ شَكَرْتُمْ لَأَزِيدَنَّكُمْ ۖ وَلَئِنْ كَفَرْتُمْ إِنَّ عَذَابِي لَشَدِيدٌ',
    roman: "Wa idh ta'adhdhana Rabbukum la'in shakartum la-azidannakum wa la'in kafartum inna 'adhabi la-shadid.",
    translation:
      'And remember that your Sustainer made this known: "If you are grateful, I will most certainly give you more and more."',
  },
  {
    ref: '20:114',
    surahNumber: 20,
    surahName: 'Ta-Ha',
    surahMeaning: 'Ta-Ha',
    ayahNumber: 114,
    globalAyah: 2462,
    juz: 16,
    topic: 'dua',
    title: 'Supplication for Sacred Knowledge',
    arabic: 'فَتَعَالَى اللَّهُ الْمَلِكُ الْحَقُّ [ط] وَلَا تَعْجَلْ بِالْقُرْآنِ مِنْ قَبْلِ أَنْ يُقْضَىٰ إِلَيْكَ وَحْيُهُ [صلے] وَقُلْ رَبِّ زِدْنِي عِلْمًا',
    roman: "Fata'alAllahu al-Malikul-Haqq, wa la ta'jal bil-Qur'ani min qabli an yuqda ilayka wahyuhu wa qul Rabbi zidni 'ilma.",
    translation:
      'High above all is Allah, the Sovereign, the Ultimate Truth! And be not hasty with the Quran before its revelation is completed unto thee, and say: "O my Sustainer, cause me to grow in knowledge!"',
  },
  {
    ref: '65:3',
    surahNumber: 65,
    surahName: 'At-Talaq',
    surahMeaning: 'The Divorce',
    ayahNumber: 3,
    globalAyah: 5220,
    juz: 28,
    topic: 'patience',
    title: 'Complete Reliance Upon Allah (Tawakkul)',
    arabic:
      'وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ ۚ وَمَنْ يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ ۚ إِنَّ اللَّهَ بَالِغُ أَمْرِهِ ۚ قَدْ جَعَلَ اللَّهُ لِكُلِّ شَيْءٍ قَدْرًا',
    roman:
      "Wa yarzuqhu min haythu la yahtasib, wa man yatawakkal 'alAllahi fahuwa hasbuh, innAllaha balighu amrih, qad ja'alAllahu li-kulli shay'in qadra.",
    translation:
      'And He will provide for him in a manner beyond all expectation; and for everyone who places his trust in Allah, He alone is enough. Verily, Allah always attains to His purpose: measure has Allah set for all things.',
  },
  {
    ref: '3:8',
    surahNumber: 3,
    surahName: 'Ali Imran',
    surahMeaning: 'Family of Imran',
    ayahNumber: 8,
    globalAyah: 301,
    juz: 3,
    topic: 'dua',
    title: 'Dua for Steadfastness of the Heart',
    arabic: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً ۚ إِنَّكَ أَنْتَ الْوَهَّابُ',
    roman: "Rabbana la tuzigh qulubana ba'da idh hadaytana wa hab lana mil-ladunka rahmah, innaka Antal-Wahhab.",
    translation:
      '"O our Sustainer! Let not our hearts swerve from the truth after You have guided us; and bestow upon us the gift of Your grace: verily, You are the Giver of Gifts."',
  },
  {
    ref: '36:9',
    surahNumber: 36,
    surahName: 'Ya-Sin',
    surahMeaning: 'Ya Sin',
    ayahNumber: 9,
    globalAyah: 3714,
    juz: 22,
    topic: 'guidance',
    title: 'Example of Compulsory Stop (Waqf Lazim)',
    arabic: 'وَجَعَلْنَا مِنْ بَيْنِ أَيْدِيهِمْ سَدًّا وَمِنْ خَلْفِهِمْ سَدًّا فَأَغْشَيْنَاهُمْ [مـ] فَهُمْ لَا يُبْصِرُونَ',
    roman: "Wa ja'alna min bayni aydihim saddan wa min khalfihim saddan fa-aghshaynahum fahum la yubsirun.",
    translation:
      'And We have set a barrier before them and a barrier behind them, and We have enshrouded them in veils so that they cannot see.',
  },
];

const SURAHS_CATALOG = [
  { number: 1, name: 'Al-Fatihah', arabicName: 'الفاتحة', englishName: 'The Opening', ayahs: 7, type: 'Meccan' },
  { number: 2, name: 'Al-Baqarah', arabicName: 'البقرة', englishName: 'The Cow', ayahs: 286, type: 'Medinan' },
  { number: 3, name: 'Ali Imran', arabicName: 'آل عمران', englishName: 'Family of Imran', ayahs: 200, type: 'Medinan' },
  { number: 4, name: 'An-Nisa', arabicName: 'النساء', englishName: 'The Women', ayahs: 176, type: 'Medinan' },
  { number: 5, name: "Al-Ma'idah", arabicName: 'المائدة', englishName: 'The Table Spread', ayahs: 120, type: 'Medinan' },
  { number: 6, name: "Al-An'am", arabicName: 'الأنعام', englishName: 'The Cattle', ayahs: 165, type: 'Meccan' },
  { number: 7, name: "Al-A'raf", arabicName: 'الأعراف', englishName: 'The Heights', ayahs: 206, type: 'Meccan' },
  { number: 8, name: 'Al-Anfal', arabicName: 'الأنفال', englishName: 'The Spoils of War', ayahs: 75, type: 'Medinan' },
  { number: 9, name: 'At-Tawbah', arabicName: 'التوبة', englishName: 'The Repentance', ayahs: 129, type: 'Medinan' },
  { number: 10, name: 'Yunus', arabicName: 'يونس', englishName: 'Jonah', ayahs: 109, type: 'Meccan' },
  { number: 11, name: 'Hud', arabicName: 'هود', englishName: 'Hud', ayahs: 123, type: 'Meccan' },
  { number: 12, name: 'Yusuf', arabicName: 'يوسف', englishName: 'Joseph', ayahs: 111, type: 'Meccan' },
  { number: 13, name: "Ar-Ra'd", arabicName: 'الرعد', englishName: 'The Thunder', ayahs: 43, type: 'Medinan' },
  { number: 14, name: 'Ibrahim', arabicName: 'إبراهيم', englishName: 'Abraham', ayahs: 52, type: 'Meccan' },
  { number: 15, name: 'Al-Hijr', arabicName: 'الحجر', englishName: 'The Rocky Tract', ayahs: 99, type: 'Meccan' },
  { number: 16, name: 'An-Nahl', arabicName: 'النحل', englishName: 'The Bee', ayahs: 128, type: 'Meccan' },
  { number: 17, name: 'Al-Isra', arabicName: 'الإسراء', englishName: 'The Night Journey', ayahs: 111, type: 'Meccan' },
  { number: 18, name: 'Al-Kahf', arabicName: 'الكهف', englishName: 'The Cave', ayahs: 110, type: 'Meccan' },
  { number: 19, name: 'Maryam', arabicName: 'مريم', englishName: 'Mary', ayahs: 98, type: 'Meccan' },
  { number: 20, name: 'Ta-Ha', arabicName: 'طه', englishName: 'Ta-Ha', ayahs: 135, type: 'Meccan' },
  { number: 21, name: 'Al-Anbiya', arabicName: 'الأنبياء', englishName: 'The Prophets', ayahs: 112, type: 'Meccan' },
  { number: 22, name: 'Al-Hajj', arabicName: 'الحج', englishName: 'The Pilgrimage', ayahs: 78, type: 'Medinan' },
  { number: 23, name: "Al-Mu'minun", arabicName: 'المؤمنون', englishName: 'The Believers', ayahs: 118, type: 'Meccan' },
  { number: 24, name: 'An-Nur', arabicName: 'النور', englishName: 'The Light', ayahs: 64, type: 'Medinan' },
  { number: 25, name: 'Al-Furqan', arabicName: 'الفرقان', englishName: 'The Criterion', ayahs: 77, type: 'Meccan' },
  { number: 26, name: "Ash-Shu'ara", arabicName: 'الشعراء', englishName: 'The Poets', ayahs: 227, type: 'Meccan' },
  { number: 27, name: 'An-Naml', arabicName: 'النمل', englishName: 'The Ant', ayahs: 93, type: 'Meccan' },
  { number: 28, name: 'Al-Qasas', arabicName: 'القصص', englishName: 'The Stories', ayahs: 88, type: 'Meccan' },
  { number: 29, name: 'Al-Ankabut', arabicName: 'العنكبوت', englishName: 'The Spider', ayahs: 69, type: 'Meccan' },
  { number: 30, name: 'Ar-Rum', arabicName: 'الروم', englishName: 'The Romans', ayahs: 60, type: 'Meccan' },
  { number: 31, name: 'Luqman', arabicName: 'لقمان', englishName: 'Luqman', ayahs: 34, type: 'Meccan' },
  { number: 32, name: 'As-Sajdah', arabicName: 'السجدة', englishName: 'The Prostration', ayahs: 30, type: 'Meccan' },
  { number: 33, name: 'Al-Ahzab', arabicName: 'الأحزاب', englishName: 'The Combined Forces', ayahs: 73, type: 'Medinan' },
  { number: 34, name: 'Saba', arabicName: 'سبأ', englishName: 'Sheba', ayahs: 54, type: 'Meccan' },
  { number: 35, name: 'Fatir', arabicName: 'فاطر', englishName: 'Originator', ayahs: 45, type: 'Meccan' },
  { number: 36, name: 'Ya-Sin', arabicName: 'يس', englishName: 'Ya Sin', ayahs: 83, type: 'Meccan' },
  { number: 37, name: 'As-Saffat', arabicName: 'الصافات', englishName: 'Those Ranked in Ranks', ayahs: 182, type: 'Meccan' },
  { number: 38, name: 'Sad', arabicName: 'ص', englishName: 'The Letter Sad', ayahs: 88, type: 'Meccan' },
  { number: 39, name: 'Az-Zumar', arabicName: 'الزمر', englishName: 'The Troops', ayahs: 75, type: 'Meccan' },
  { number: 40, name: 'Ghafir', arabicName: 'غافر', englishName: 'The Forgiver', ayahs: 85, type: 'Meccan' },
  { number: 41, name: 'Fussilat', arabicName: 'فصلت', englishName: 'Explained in Detail', ayahs: 54, type: 'Meccan' },
  { number: 42, name: 'Ash-Shuraa', arabicName: 'الشورى', englishName: 'The Consultation', ayahs: 53, type: 'Meccan' },
  { number: 43, name: 'Az-Zukhruf', arabicName: 'الزخرف', englishName: 'The Ornaments of Gold', ayahs: 89, type: 'Meccan' },
  { number: 44, name: 'Ad-Dukhan', arabicName: 'الدخان', englishName: 'The Smoke', ayahs: 59, type: 'Meccan' },
  { number: 45, name: 'Al-Jathiyah', arabicName: 'الجاثية', englishName: 'The Crouching', ayahs: 37, type: 'Meccan' },
  { number: 46, name: 'Al-Ahqaf', arabicName: 'الأحقاف', englishName: 'The Wind-Curved Sandhills', ayahs: 35, type: 'Meccan' },
  { number: 47, name: 'Muhammad', arabicName: 'محمد', englishName: 'Muhammad', ayahs: 38, type: 'Medinan' },
  { number: 48, name: 'Al-Fath', arabicName: 'الفتح', englishName: 'The Victory', ayahs: 29, type: 'Medinan' },
  { number: 49, name: 'Al-Hujurat', arabicName: 'الحجرات', englishName: 'The Rooms', ayahs: 18, type: 'Medinan' },
  { number: 50, name: 'Qaf', arabicName: 'ق', englishName: 'The Letter Qaf', ayahs: 45, type: 'Meccan' },
  { number: 51, name: 'Adh-Dhariyat', arabicName: 'الذاريات', englishName: 'The Winnowing Winds', ayahs: 60, type: 'Meccan' },
  { number: 52, name: 'At-Tur', arabicName: 'الطور', englishName: 'The Mount', ayahs: 49, type: 'Meccan' },
  { number: 53, name: 'An-Najm', arabicName: 'النجم', englishName: 'The Star', ayahs: 62, type: 'Meccan' },
  { number: 54, name: 'Al-Qamar', arabicName: 'القمر', englishName: 'The Moon', ayahs: 55, type: 'Meccan' },
  { number: 55, name: 'Ar-Rahman', arabicName: 'الرحمن', englishName: 'The Beneficent', ayahs: 78, type: 'Medinan' },
  { number: 56, name: "Al-Waqi'ah", arabicName: 'الواقعة', englishName: 'The Inevitable', ayahs: 96, type: 'Meccan' },
  { number: 57, name: 'Al-Hadid', arabicName: 'الحديد', englishName: 'The Iron', ayahs: 29, type: 'Medinan' },
  { number: 58, name: 'Al-Mujadila', arabicName: 'المجادلة', englishName: 'The Pleading Woman', ayahs: 22, type: 'Medinan' },
  { number: 59, name: 'Al-Hashr', arabicName: 'الحشر', englishName: 'The Exile', ayahs: 24, type: 'Medinan' },
  { number: 60, name: 'Al-Mumtahanah', arabicName: 'الممتحنة', englishName: 'She That Is To Be Examined', ayahs: 13, type: 'Medinan' },
  { number: 61, name: 'As-Saff', arabicName: 'الصف', englishName: 'The Ranks', ayahs: 14, type: 'Medinan' },
  { number: 62, name: "Al-Jumu'ah", arabicName: 'الجمعة', englishName: 'The Congregation', ayahs: 11, type: 'Medinan' },
  { number: 63, name: 'Al-Munafiqun', arabicName: 'المنافقون', englishName: 'The Hypocrites', ayahs: 11, type: 'Medinan' },
  { number: 64, name: 'At-Taghabun', arabicName: 'التغابن', englishName: 'The Mutual Disillusion', ayahs: 18, type: 'Medinan' },
  { number: 65, name: 'At-Talaq', arabicName: 'الطلاق', englishName: 'The Divorce', ayahs: 12, type: 'Medinan' },
  { number: 66, name: 'At-Tahrim', arabicName: 'التحريم', englishName: 'The Prohibition', ayahs: 12, type: 'Medinan' },
  { number: 67, name: 'Al-Mulk', arabicName: 'الملك', englishName: 'The Sovereignty', ayahs: 30, type: 'Meccan' },
  { number: 68, name: 'Al-Qalam', arabicName: 'القلم', englishName: 'The Pen', ayahs: 52, type: 'Meccan' },
  { number: 69, name: 'Al-Haqqah', arabicName: 'الحاقة', englishName: 'The Reality', ayahs: 52, type: 'Meccan' },
  { number: 70, name: "Al-Ma'arij", arabicName: 'المعارج', englishName: 'The Ascending Stairways', ayahs: 44, type: 'Meccan' },
  { number: 71, name: 'Nuh', arabicName: 'نوح', englishName: 'Noah', ayahs: 28, type: 'Meccan' },
  { number: 72, name: 'Al-Jinn', arabicName: 'الجن', englishName: 'The Jinn', ayahs: 28, type: 'Meccan' },
  { number: 73, name: 'Al-Muzzammil', arabicName: 'المزمل', englishName: 'The Enshrouded One', ayahs: 20, type: 'Meccan' },
  { number: 74, name: 'Al-Muddaththir', arabicName: 'المدثر', englishName: 'The Cloaked One', ayahs: 56, type: 'Meccan' },
  { number: 75, name: 'Al-Qiyamah', arabicName: 'القيامة', englishName: 'The Resurrection', ayahs: 40, type: 'Meccan' },
  { number: 76, name: 'Al-Insan', arabicName: 'الإنسان', englishName: 'The Man', ayahs: 31, type: 'Medinan' },
  { number: 77, name: 'Al-Mursalat', arabicName: 'المرسلات', englishName: 'The Emissaries', ayahs: 50, type: 'Meccan' },
  { number: 78, name: 'An-Naba', arabicName: 'النبأ', englishName: 'The Tidings', ayahs: 40, type: 'Meccan' },
  { number: 79, name: "An-Nazi'at", arabicName: 'النازعات', englishName: 'Those Who Drag Forth', ayahs: 46, type: 'Meccan' },
  { number: 80, name: 'Abasa', arabicName: 'عبس', englishName: 'He Frowned', ayahs: 42, type: 'Meccan' },
  { number: 81, name: 'At-Takwir', arabicName: 'التكوير', englishName: 'The Overthrowing', ayahs: 29, type: 'Meccan' },
  { number: 82, name: 'Al-Infitar', arabicName: 'الانفطار', englishName: 'The Cleaving', ayahs: 19, type: 'Meccan' },
  { number: 83, name: 'Al-Mutaffifin', arabicName: 'المطففين', englishName: 'The Defrauding', ayahs: 36, type: 'Meccan' },
  { number: 84, name: 'Al-Inshiqaq', arabicName: 'الانشقاق', englishName: 'The Sundering', ayahs: 25, type: 'Meccan' },
  { number: 85, name: 'Al-Buruj', arabicName: 'البروج', englishName: 'The Mansions of the Stars', ayahs: 22, type: 'Meccan' },
  { number: 86, name: 'At-Tariq', arabicName: 'الطارق', englishName: 'The Nightcommer', ayahs: 17, type: 'Meccan' },
  { number: 87, name: "Al-A'la", arabicName: 'الأعلى', englishName: 'The Most High', ayahs: 19, type: 'Meccan' },
  { number: 88, name: 'Al-Ghashiyah', arabicName: 'الغاشية', englishName: 'The Overwhelming', ayahs: 26, type: 'Meccan' },
  { number: 89, name: 'Al-Fajr', arabicName: 'الفجر', englishName: 'The Dawn', ayahs: 30, type: 'Meccan' },
  { number: 90, name: 'Al-Balad', arabicName: 'البلد', englishName: 'The City', ayahs: 20, type: 'Meccan' },
  { number: 91, name: 'Ash-Shams', arabicName: 'الشمس', englishName: 'The Sun', ayahs: 15, type: 'Meccan' },
  { number: 92, name: 'Al-Layl', arabicName: 'الليل', englishName: 'The Night', ayahs: 21, type: 'Meccan' },
  { number: 93, name: 'Ad-Duha', arabicName: 'الضحى', englishName: 'The Morning Hours', ayahs: 11, type: 'Meccan' },
  { number: 94, name: 'Ash-Sharh', arabicName: 'الشرح', englishName: 'The Relief', ayahs: 8, type: 'Meccan' },
  { number: 95, name: 'At-Tin', arabicName: 'التين', englishName: 'The Fig', ayahs: 8, type: 'Meccan' },
  { number: 96, name: 'Al-Alaq', arabicName: 'العلق', englishName: 'The Clot', ayahs: 19, type: 'Meccan' },
  { number: 97, name: 'Al-Qadr', arabicName: 'القدر', englishName: 'The Power', ayahs: 5, type: 'Meccan' },
  { number: 98, name: 'Al-Bayyinah', arabicName: 'البينة', englishName: 'The Clear Proof', ayahs: 8, type: 'Medinan' },
  { number: 99, name: 'Az-Zalzalah', arabicName: 'الزلزلة', englishName: 'The Earthquake', ayahs: 8, type: 'Medinan' },
  { number: 100, name: 'Al-Adiyat', arabicName: 'العاديات', englishName: 'The Courser', ayahs: 11, type: 'Meccan' },
  { number: 101, name: "Al-Qari'ah", arabicName: 'القارعة', englishName: 'The Calamity', ayahs: 11, type: 'Meccan' },
  { number: 102, name: 'At-Takathur', arabicName: 'التكاثر', englishName: 'The Rivalry in World Increase', ayahs: 8, type: 'Meccan' },
  { number: 103, name: 'Al-Asr', arabicName: 'العصر', englishName: 'The Declining Day', ayahs: 3, type: 'Meccan' },
  { number: 104, name: 'Al-Humazah', arabicName: 'الهمزة', englishName: 'The Traducer', ayahs: 9, type: 'Meccan' },
  { number: 105, name: 'Al-Fil', arabicName: 'الفيل', englishName: 'The Elephant', ayahs: 5, type: 'Meccan' },
  { number: 106, name: 'Quraysh', arabicName: 'قريش', englishName: 'Quraysh', ayahs: 4, type: 'Meccan' },
  { number: 107, name: "Al-Ma'un", arabicName: 'الماعون', englishName: 'The Small Kindnesses', ayahs: 7, type: 'Meccan' },
  { number: 108, name: 'Al-Kawthar', arabicName: 'الكوثر', englishName: 'Abundance', ayahs: 3, type: 'Meccan' },
  { number: 109, name: 'Al-Kafirun', arabicName: 'الكافرون', englishName: 'The Disbelievers', ayahs: 6, type: 'Meccan' },
  { number: 110, name: 'An-Nasr', arabicName: 'النصر', englishName: 'The Divine Support', ayahs: 3, type: 'Medinan' },
  { number: 111, name: 'Al-Masad', arabicName: 'المسد', englishName: 'The Palm Fiber', ayahs: 5, type: 'Meccan' },
  { number: 112, name: 'Al-Ikhlas', arabicName: 'الإخلاص', englishName: 'Sincerity', ayahs: 4, type: 'Meccan' },
  { number: 113, name: 'Al-Falaq', arabicName: 'الفلق', englishName: 'The Daybreak', ayahs: 5, type: 'Meccan' },
  { number: 114, name: 'An-Nas', arabicName: 'الناس', englishName: 'Mankind', ayahs: 6, type: 'Meccan' },
];

const NIGHT_RECITATION_ITEMS = [
  {
    id: 'night-mulk',
    title: 'Surah Al-Mulk (The Sovereignty)',
    badge: '30 Ayahs · Protection in the Grave',
    surahNumber: 67,
    startAyah: 1,
    globalStart: 5242,
    globalEnd: 5271,
    versesCount: 30,
    arabicPreview: 'تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ [صلے] وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    roman: "Tabarakal-ladhi bi-yadihil-mulku wa Huwa 'ala kulli shay'in Qadir.",
    sampleAyahNum: 1,
    virtue:
      'The Prophet ﷺ never slept until he recited Surah Al-Mulk and As-Sajdah; its 30 verses intercede for their reciter (Jami at-Tirmidhi 2891).',
  },
  {
    id: 'night-sajdah',
    title: 'Surah As-Sajdah (The Prostration)',
    badge: '30 Ayahs · Sunnah Before Sleep',
    surahNumber: 32,
    startAyah: 1,
    globalStart: 3504,
    globalEnd: 3533,
    versesCount: 30,
    arabicPreview: 'الم [ط] تَنْزِيلُ الْكِتَابِ لَا رَيْبَ فِيهِ مِنْ رَبِّ الْعَالَمِينَ',
    roman: "Alif-Lam-Mim. Tanzilul-Kitabi la rayba fihi mir-Rabbil-'alamin.",
    sampleAyahNum: 2,
    virtue:
      'Recited nightly alongside Surah Al-Mulk before sleeping for spiritual illumination and protection (Jami at-Tirmidhi 2892).',
  },
  {
    id: 'night-baqarah-end',
    title: 'Last 2 Ayahs of Surah Al-Baqarah',
    badge: 'Ayahs 285–286 · Nightly Sufficiency',
    surahNumber: 2,
    startAyah: 285,
    globalStart: 292,
    globalEnd: 293,
    versesCount: 2,
    arabicPreview: 'آمَنَ الرَّسُولُ بِمَا أُنْزِلَ إِلَيْهِ مِنْ رَبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللَّهِ',
    roman: "Amanar-Rasulu bima unzila ilayhi mir-Rabbihi wal-mu'minun, kullun amana billahi...",
    sampleAyahNum: 285,
    virtue:
      '"Whoever recites the last two verses of Surah Al-Baqarah at night, they will suffice him" (Sahih Al-Bukhari 5009).',
  },
  {
    id: 'night-kursi',
    title: 'Ayat al-Kursi (Verse of the Throne)',
    badge: 'Surah 2:255 · Angelic Guard',
    surahNumber: 2,
    startAyah: 255,
    globalStart: 262,
    globalEnd: 262,
    versesCount: 1,
    arabicPreview: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ',
    roman: "Allahu la ilaha illa Huwal-Hayyul-Qayyum, la ta'khudhuhu sinatun wa la nawm.",
    sampleAyahNum: 255,
    virtue:
      'A protector from Allah remains over you and no devil can approach you until morning (Sahih Al-Bukhari 2311).',
  },
  {
    id: 'night-three-quls',
    title: 'Al-Mu’awwidhat (Three Quls)',
    badge: 'Surahs 112–114 · Cupped Hands Sunnah',
    surahNumber: 112,
    startAyah: 1,
    globalStart: 6222,
    globalEnd: 6236,
    versesCount: 15,
    arabicPreview: 'قُلْ هُوَ اللَّهُ أَحَدٌ [ط] اللَّهُ الصَّمَدُ [ط] لَمْ يَلِدْ وَلَمْ يُولَدْ',
    roman: 'Qul HuwAllahu Ahad. Allahus-Samad. Lam yalid wa lam yulad.',
    sampleAyahNum: 1,
    virtue:
      'Recite Surah Al-Ikhlas, Al-Falaq, and An-Nas into cupped hands and wipe over the body three times before sleep (Sahih Al-Bukhari 5017).',
  },
  {
    id: 'night-waqiah',
    title: "Surah Al-Waqi'ah (The Inevitable)",
    badge: '96 Ayahs · Sustenance & Barakah',
    surahNumber: 56,
    startAyah: 1,
    globalStart: 4980,
    globalEnd: 5075,
    versesCount: 96,
    arabicPreview: 'إِذَا وَقَعَتِ الْوَاقِعَةُ [لا] لَيْسَ لِوَقْعَتِهَا كَاذِبَةٌ [ط]',
    roman: "Idha waqa'atil-waqi'ah, laysa li-waq'atiha kadhibah.",
    sampleAyahNum: 2,
    virtue:
      'Traditionally recited in the evening for gratitude, remembrance of the Hereafter, and Barakah in provision.',
  },
];

const PRELOADED_SURAHS = {
  1: {
    number: 1,
    name: 'Al-Fatihah',
    englishName: 'The Opening',
    revelationType: 'Meccan',
    ayahs: [
      {
        numberInSurah: 1,
        globalNumber: 1,
        arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ [ط]',
        roman: 'Bismillahir-Rahmanir-Rahim.',
        translation: 'In the name of Allah, the Most Gracious, the Dispenser of Grace.',
      },
      {
        numberInSurah: 2,
        globalNumber: 2,
        arabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ [قلى]',
        roman: "Al-hamdu lillahi Rabbil-'alamin,",
        translation: 'All praise is due to Allah alone, the Sustainer of all the worlds,',
      },
      {
        numberInSurah: 3,
        globalNumber: 3,
        arabic: 'الرَّحْمَٰنِ الرَّحِيمِ [ط]',
        roman: 'Ar-Rahmanir-Rahim,',
        translation: 'the Most Gracious, the Dispenser of Grace,',
      },
      {
        numberInSurah: 4,
        globalNumber: 4,
        arabic: 'مَالِكِ يَوْمِ الدِّينِ [ط]',
        roman: 'Maliki yawmid-din.',
        translation: 'Lord of the Day of Judgment!',
      },
      {
        numberInSurah: 5,
        globalNumber: 5,
        arabic: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ [ط]',
        roman: "Iyyaka na'budu wa iyyaka nasta'in.",
        translation: 'Thee alone do we worship; and unto Thee alone do we turn for aid.',
      },
      {
        numberInSurah: 6,
        globalNumber: 6,
        arabic: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ [ط]',
        roman: 'Ihdinas-siratal-mustaqim,',
        translation: 'Guide us the straight way —',
      },
      {
        numberInSurah: 7,
        globalNumber: 7,
        arabic: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ [لا] غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ [مـ]',
        roman: "Siratal-ladhina an'amta 'alayhim ghayril-maghdubi 'alayhim wa lad-dallin.",
        translation:
          'the way of those upon whom Thou hast bestowed Thy blessings, not of those who have been condemned by Thee, nor of those who go astray.',
      },
    ],
  },
  67: {
    number: 67,
    name: 'Al-Mulk',
    englishName: 'The Sovereignty',
    revelationType: 'Meccan',
    ayahs: [
      {
        numberInSurah: 1,
        globalNumber: 5242,
        arabic: 'تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ [صلے] وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
        roman: "Tabarakal-ladhi bi-yadihil-mulku wa Huwa 'ala kulli shay'in Qadir.",
        translation: 'Hallowed be He in whose hand all dominion rests, since He has the power to will anything:',
      },
      {
        numberInSurah: 2,
        globalNumber: 5243,
        arabic: 'الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا ۚ وَهُوَ الْعَزِيزُ الْغَفُورُ',
        roman: "Alladhi khalaqal-mawta wal-hayata li-yabluwakum ayyukum ahsanu 'amala, wa Huwal-'Azizul-Ghafur.",
        translation:
          'He who has created death as well as life, so that He might put you to a test as to which of you is best in conduct, and He alone is Almighty, Truly-Forgiving.',
      },
      {
        numberInSurah: 3,
        globalNumber: 5244,
        arabic: 'الَّذِي خَلَقَ سَبْعَ سَمَاوَاتٍ طِبَاقًا ۖ مَا تَرَىٰ فِي خَلْقِ الرَّحْمَٰنِ مِنْ تَفَاوُتٍ ۖ فَارْجِعِ الْبَصَرَ هَلْ تَرَىٰ مِنْ فُطُورٍ',
        roman: "Alladhi khalaqa sab'a samawatin tibaqa, ma tara fi khalqir-Rahmani min tafawut, farji'il-basara hal tara min futur.",
        translation:
          'He who has created seven heavens in full harmony with one another: no fault wilt thou see in the creation of the Most Gracious. And turn thy vision upon it once more: canst thou see any flaw?',
      },
      {
        numberInSurah: 4,
        globalNumber: 5245,
        arabic: 'ثُمَّ ارْجِعِ الْبَصَرَ كَرَّتَيْنِ يَنْقَلِبْ إِلَيْكَ الْبَصَرُ خَاسِئًا وَهُوَ حَسِيرٌ [ط]',
        roman: "Thummar-ji'il-basara karratayni yanqalib ilaykal-basaru khasi'an wa huwa hasir.",
        translation:
          'Yea, turn thy vision upon it again and yet again: and every time thy vision will fall back upon thee, dazzled and truly defeated.',
      },
      {
        numberInSurah: 5,
        globalNumber: 5246,
        arabic: 'وَلَقَدْ زَيَّنَّا السَّمَاءَ الدُّنْيَا بِمَصَابِيحَ [ج] وَجَعَلْنَاهَا رُجُومًا لِلشَّيَاطِينِ ۖ وَأَعْتَدْنَا لَهُمْ عَذَابَ السَّعِيرِ',
        roman: "Wa laqad zayyannas-sama'ad-dunya bi-masabiha wa ja'alnaha rujumal-lish-shayatin, wa a'tadna lahum 'adhabas-sa'ir.",
        translation:
          'And, indeed, We have adorned the skies nearest to the earth with lights, and have made them the object of futile guesses for the evil ones.',
      },
    ],
  },
  94: {
    number: 94,
    name: 'Ash-Sharh',
    englishName: 'The Relief',
    revelationType: 'Meccan',
    ayahs: [
      {
        numberInSurah: 1,
        globalNumber: 6091,
        arabic: 'أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ [لا]',
        roman: 'Alam nashrah laka sadrak,',
        translation: 'Have We not opened up thy heart,',
      },
      {
        numberInSurah: 2,
        globalNumber: 6092,
        arabic: 'وَوَضَعْنَا عَنْكَ وِزْرَكَ [لا]',
        roman: "Wa wada'na 'anka wizrak,",
        translation: 'and lifted from thee the burden',
      },
      {
        numberInSurah: 3,
        globalNumber: 6093,
        arabic: 'الَّذِي أَنْقَضَ ظَهْرَكَ [ط]',
        roman: 'Alladhi anqada zahrak,',
        translation: 'that had weighed so heavily on thy back?',
      },
      {
        numberInSurah: 4,
        globalNumber: 6094,
        arabic: 'وَرَفَعْنَا لَكَ ذِكْرَكَ [ط]',
        roman: "Wa rafa'na laka dhikrak.",
        translation: 'And have We not raised thee high in dignity?',
      },
      {
        numberInSurah: 5,
        globalNumber: 6095,
        arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا [قلى]',
        roman: "Fa-inna ma'al-'usri yusra,",
        translation: 'And, behold, with every hardship comes ease:',
      },
      {
        numberInSurah: 6,
        globalNumber: 6096,
        arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا [ط]',
        roman: "Inna ma'al-'usri yusra.",
        translation: 'verily, with every hardship comes ease!',
      },
      {
        numberInSurah: 7,
        globalNumber: 6097,
        arabic: 'فَإِذَا فَرَغْتَ فَانْصَبْ [صلے]',
        roman: 'Fa-idha faraghta fansab,',
        translation: 'Hence, when thou art freed from distress, remain steadfast,',
      },
      {
        numberInSurah: 8,
        globalNumber: 6098,
        arabic: 'وَإِلَىٰ رَبِّكَ فَارْغَبْ [مـ]',
        roman: 'Wa ila Rabbika farghab.',
        translation: 'and unto thy Sustainer turn with love.',
      },
    ],
  },
  112: {
    number: 112,
    name: 'Al-Ikhlas',
    englishName: 'Sincerity',
    revelationType: 'Meccan',
    ayahs: [
      {
        numberInSurah: 1,
        globalNumber: 6222,
        arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ [ط]',
        roman: 'Qul HuwAllahu Ahad,',
        translation: 'Say: "He is the One Allah:',
      },
      {
        numberInSurah: 2,
        globalNumber: 6223,
        arabic: 'اللَّهُ الصَّمَدُ [ط]',
        roman: 'Allahus-Samad,',
        translation: 'Allah the Eternal, the Uncaused Cause of All Being.',
      },
      {
        numberInSurah: 3,
        globalNumber: 6224,
        arabic: 'لَمْ يَلِدْ وَلَمْ يُولَدْ [صلے]',
        roman: 'Lam yalid wa lam yulad,',
        translation: 'He begets not, and neither is He begotten;',
      },
      {
        numberInSurah: 4,
        globalNumber: 6225,
        arabic: 'وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ [مـ]',
        roman: 'Wa lam yakul-lahu kufuwan ahad.',
        translation: 'and there is nothing that could be compared with Him."',
      },
    ],
  },
};

const TASBIH_PRESETS = [
  {
    id: 'subhanallah',
    arabic: 'سُبْحَانَ اللَّهِ',
    translit: 'SubhanAllah',
    meaning: 'Glory be to Allah (Free is He from all imperfection)',
    defaultTarget: 33,
  },
  {
    id: 'alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    translit: 'Alhamdulillah',
    meaning: 'All praise and gratitude belongs to Allah',
    defaultTarget: 33,
  },
  {
    id: 'allahuakbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    translit: 'Allahu Akbar',
    meaning: 'Allah is the Greatest',
    defaultTarget: 34,
  },
  {
    id: 'subhanallahi_wabihamdihi',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ 🌺 سُبْحَانَ اللَّهِ الْعَظِيمِ',
    translit: 'SubhanAllahi wa bihamdihi, SubhanAllahil-Adheem',
    meaning: 'Glory and praise be to Allah; Glory be to Allah, the Supreme',
    defaultTarget: 100,
  },
  {
    id: 'astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ',
    translit: 'Astaghfirullah al-Adheem wa atubu ilayh',
    meaning: 'I seek forgiveness from Allah the Mighty and repent unto Him',
    defaultTarget: 100,
  },
  {
    id: 'tahlil',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
    translit: 'La ilaha illAllahu wahdahu la sharika lah',
    meaning: 'There is no deity worthy of worship except Allah alone, with no partner',
    defaultTarget: 100,
  },
];

const DAILY_ADHKAR = {
  morning: [
    {
      id: 'm-kursi',
      title: 'Ayat al-Kursi — Protection Until Evening',
      ayahNum: 255,
      arabic:
        'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
      translit: 'Allahu la ilaha illa Huwal-Hayyul-Qayyum...',
      translation:
        'Whoever recites this in the morning is protected until evening (Surah Al-Baqarah 2:255).',
      target: 1,
      virtue: 'Sahih An-Nasa’i · Surah Al-Baqarah 2:255',
    },
    {
      id: 'm-sayyid',
      title: 'Sayyidul Istighfar (Master Supplication for Forgiveness)',
      ayahNum: 1,
      arabic:
        'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ [ط] خَلَقْتَنِي وَأَنَا عَبْدُكَ [ج] وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ [قلى] أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ [صلے] أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ لَكَ بِذَنْبِي فَاغْفِرْ لِي [مـ] فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
      translit:
        'Allahumma Anta Rabbi la ilaha illa Anta, khalaqtani wa ana abduka, wa ana ala ahdika wa wa’dika mastata’tu...',
      translation:
        'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can.',
      target: 1,
      virtue: 'Sahih Al-Bukhari 6306 · Recite with conviction in the morning',
    },
    {
      id: 'm-ikhlas',
      title: 'Three Quls (Al-Ikhlas, Al-Falaq, An-Nas)',
      ayahNum: 4,
      arabic:
        'قُلْ هُوَ اللَّهُ أَحَدٌ [ط] اللَّهُ الصَّمَدُ [ط] لَمْ يَلِدْ وَلَمْ يُولَدْ [صلے] وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ [مـ]',
      translit: 'Qul HuwAllahu Ahad, Allahus-Samad, lam yalid wa lam yulad, wa lam yakun lahu kufuwan ahad.',
      translation:
        'Reciting Surah Al-Ikhlas, Al-Falaq, and An-Nas three times in the morning and evening suffices you against all things.',
      target: 3,
      virtue: 'Sunan Abi Dawud 5082 · 3x Morning & Evening',
    },
    {
      id: 'm-hasbi',
      title: 'Sufficiency & Trust in Allah (Surah At-Tawbah 9:129)',
      ayahNum: 129,
      arabic:
        'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ [صلے] عَلَيْهِ تَوَكَّلْتُ [ج] وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
      translit: 'HasbiyAllahu la ilaha illa Huwa, alayhi tawakkaltu wa Huwa Rabbul-Arshil-Adheem.',
      translation:
        'Allah is sufficient for me; there is no deity except Him. On Him I rely, and He is the Lord of the Mighty Throne.',
      target: 7,
      virtue: 'Sunan Abi Dawud 5081 · 7x Morning & Evening relieves all worldly & hereafter worries',
    },
  ],
  evening: [
    {
      id: 'e-amsayna',
      title: 'Entering the Evening in Allah’s Sovereignty',
      ayahNum: 1,
      arabic:
        'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ [ج] لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ [صلے] لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
      translit:
        'Amsayna wa amsal-mulku lillahi walhamdu lillahi, la ilaha illAllahu wahdahu la sharika lah...',
      translation:
        'We have reached the evening and at this very time all sovereignty belongs to Allah, and all praise is for Allah.',
      target: 1,
      virtue: 'Sahih Muslim 2723 · Evening Remembrance',
    },
    {
      id: 'e-bismillah',
      title: 'Protection from Sudden Harm',
      ayahNum: 1,
      arabic:
        'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ [صلے] وَهُوَ السَّمِيعُ الْعَلِيمُ',
      translit:
        'Bismillahil-ladhi la yadurru ma’asmihi shay’un fil-ardi wa la fis-sama’i wa Huwas-Sami’ul-Aleem.',
      translation:
        'In the Name of Allah with Whose Name nothing is harmed on earth nor in the heavens, and He is the All-Hearing, the All-Knowing.',
      target: 3,
      virtue: 'Jami at-Tirmidhi 3388 · 3x Evening & Morning',
    },
    {
      id: 'e-baqarah',
      title: 'Last Two Verses of Surah Al-Baqarah (2:285–286)',
      ayahNum: 286,
      arabic:
        'آمَنَ الرَّسُولُ بِمَا أُنْزِلَ إِلَيْهِ مِنْ رَبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِنْ رُسُلِهِ ۚ وَقَالُوا سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ',
      translit: 'Amanar-Rasulu bima unzila ilayhi min Rabbihi wal-mu’minun...',
      translation:
        'Whoever recites the last two verses of Surah Al-Baqarah at night, they will suffice him.',
      target: 1,
      virtue: 'Sahih Al-Bukhari 5009 · Nightly Protection',
    },
  ],
  salah: [
    {
      id: 's-istighfar',
      title: 'Post-Salah Istighfar & Salam',
      ayahNum: 1,
      arabic:
        'أَسْتَغْفِرُ اللَّهَ (ثَلَاثًا) [ط] اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ [صلے] تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
      translit:
        'Astaghfirullah (3x). Allahumma Antas-Salamu wa minkas-salamu, tabarakta ya Dhal-Jalali wal-Ikram.',
      translation:
        'I seek the forgiveness of Allah (three times). O Allah, You are Peace and from You comes peace. Blessed are You, O Possessor of Majesty and Honor.',
      target: 1,
      virtue: 'Sahih Muslim 591 · Immediately after concluding obligatory prayer',
    },
    {
      id: 's-muadh',
      title: 'Supplication Taught to Mu’adh ibn Jabal',
      ayahNum: 1,
      arabic:
        'اللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ [لا] وَشُكْرِكَ [لا] وَحُسْنِ عِبَادَتِكَ [مـ]',
      translit: 'Allahumma a’inni ala dhikrika, wa shukrika, wa husni ibadatik.',
      translation:
        'O Allah, help me to remember You, to give thanks to You, and to worship You in the best of manners.',
      target: 1,
      virtue: 'Sunan Abi Dawud 1522 · Never leave after every prayer',
    },
    {
      id: 's-kursi',
      title: 'Ayat al-Kursi After Every Obligatory Prayer',
      ayahNum: 255,
      arabic:
        'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
      translit: 'Allahu la ilaha illa Huwal-Hayyul-Qayyum...',
      translation:
        'Whoever recites Ayat al-Kursi after every obligatory prayer, nothing stands between him and Paradise except death.',
      target: 1,
      virtue: 'Sunan An-Nasa’i 9928 · Surah Al-Baqarah 2:255',
    },
  ],
};

// ============================================================================
// 3. PERSISTENT APPLICATION STATE (localStorage)
// ============================================================================

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const STORAGE_KEY = 'qalb_quran_state_v2';

const defaultState = {
  theme: 'light',
  colorTheme: 'monochrome',
  arabicFontStyle: 'amiri',
  showWaqfEnglishHints: true,
  dailyGoalVerses: 20,
  versesReadToday: 0,
  minutesReadToday: 0,
  streakDays: 0,
  dailyDate: getLocalDateKey(),
  lastReadSurah: 67,
  lastReadRef: 'Al-Mulk · 67:1',
  weeklyDays: [false, false, false, false, false, false, false], // Mon - Sun
  weeklyVersesRead: [0, 0, 0, 0, 0, 0, 0], // Mon - Sun
  readAyahKeys: [],
  prayersCompletedToday: {
    Fajr: false,
    Dhuhr: false,
    Asr: false,
    Maghrib: false,
    Isha: false,
  },
  selectedCity: 'Mecca,Saudi Arabia,21.4225,39.8262',
  calculationMethod: '4',
  prayerAlertsEnabled: false,
  notifiedPrayerKeysToday: {},
  arabicFontSize: 'md',
  selectedReciter: '192/ar.abdurrahmaansudais|Sheikh Abdur-Rahman As-Sudais|As-Sudais',
  autoPlaySurahEnabled: true,
  autoScrollPlayingAyah: true,
  // Night Recitation Schedule State
  nightScheduleTime: '21:30',
  nightReminderActive: false,
  nightCompletedIds: [],
  // Tasbih & Adhkar State
  tasbihPresetId: 'subhanallah',
  tasbihCurrentCount: 0,
  tasbihTarget: 33,
  tasbihRound: 1,
  tasbihTotalToday: 0,
  activeAdhkarCategory: 'morning',
  adhkarCounts: {},
  bookmarks: [],
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    const loaded = {
      ...structuredClone(defaultState),
      ...parsed,
      prayersCompletedToday: { ...defaultState.prayersCompletedToday, ...(parsed.prayersCompletedToday || {}) },
      adhkarCounts: { ...(parsed.adhkarCounts || {}) },
      notifiedPrayerKeysToday: { ...(parsed.notifiedPrayerKeysToday || {}) },
      weeklyVersesRead: Array.isArray(parsed.weeklyVersesRead) && parsed.weeklyVersesRead.length === 7
        ? parsed.weeklyVersesRead.map((n) => Math.max(0, Number(n) || 0))
        : [...defaultState.weeklyVersesRead],
      nightCompletedIds: Array.isArray(parsed.nightCompletedIds) ? parsed.nightCompletedIds : [],
    };
    const today = getLocalDateKey();
    // Never carry yesterday's daily totals, prayer logs, or alert state into a new day.
    if (loaded.dailyDate !== today) {
      loaded.dailyDate = today;
      loaded.versesReadToday = 0;
      loaded.minutesReadToday = 0;
      loaded.readAyahKeys = [];
      loaded.prayersCompletedToday = { Fajr: false, Dhuhr: false, Asr: false, Maghrib: false, Isha: false };
      loaded.notifiedPrayerKeysToday = {};
      loaded.tasbihTotalToday = 0;
      loaded.adhkarCounts = {};
      loaded.nightCompletedIds = [];
    }
    return loaded;
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues in restricted environments
  }
}

const state = loadState();

function resetDailyStateIfNeeded() {
  const today = getLocalDateKey();
  if (state.dailyDate === today) return false;
  state.dailyDate = today;
  state.versesReadToday = 0;
  state.minutesReadToday = 0;
  state.readAyahKeys = [];
  state.prayersCompletedToday = { Fajr: false, Dhuhr: false, Asr: false, Maghrib: false, Isha: false };
  state.notifiedPrayerKeysToday = {};
  state.tasbihTotalToday = 0;
  state.adhkarCounts = {};
  state.nightCompletedIds = [];
  const dayIndex = getTodayWeekIndex();
  state.weeklyVersesRead[dayIndex] = 0;
  state.weeklyDays[dayIndex] = false;
  saveState();
  renderHabitDashboard();
  renderTasbihCounter();
  renderDailyAdhkar();
  renderNightRecitation();
  renderPrayerCardsAndHero();
  return true;
}

// Runtime Variables
let activeTopic = 'all';
let dailyReflectionIndex = 1;
let currentPrayerTimings = {
  Fajr: '05:08',
  Sunrise: '06:24',
  Dhuhr: '12:08',
  Asr: '15:24',
  Maghrib: '17:51',
  Isha: '19:21',
};
const surahCache = {};
let currentReaderSurahData = PRELOADED_SURAHS[67];
let readerDisplayLimit = 50;
let activeChapterFilter = 'all';
let chapterSearchQuery = '';
let showAllChaptersGrid = true;
let currentAudio = null;
let currentAudioPlaylist = [];
let currentAudioIndex = 0;
let activePlayingSurahNumber = null;
let activePlayingAyahNumber = null;

// ============================================================================
// 4. UI UTILITIES & TOAST NOTIFICATIONS
// ============================================================================

let toastTimeout = null;
function showToast(message) {
  const toastEl = document.getElementById('toast-notification');
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 3000);
}

const COLOR_THEME_NAMES = {
  monochrome: 'Grey, Black & White',
  emerald: 'Makkah Emerald & Gold',
  sapphire: 'Royal Sapphire',
  sand: 'Desert Parchment',
  teal: 'Ottoman Turquoise',
  amethyst: 'Andalusian Plum',
};

const ARABIC_FONT_STYLES = {
  amiri: {
    label: 'Amiri (Uthmani Script)',
    family: "'Amiri', 'Traditional Arabic', serif",
  },
  scheherazade: {
    label: 'Scheherazade New (Madinah Mushaf)',
    family: "'Scheherazade New', 'Amiri', serif",
  },
  lateef: {
    label: 'Lateef (Indo-Pak Script)',
    family: "'Lateef', 'Amiri', serif",
  },
  notonaskh: {
    label: 'Noto Naskh Arabic (Clear Modern)',
    family: "'Noto Naskh Arabic', 'Amiri', serif",
  },
  reemkufi: {
    label: 'Reem Kufi (Calligraphic Kufic)',
    family: "'Reem Kufi', 'Amiri', sans-serif",
  },
};

const FONT_SIZE_ORDER = ['xs', 'sm', 'md', 'lg', 'xl'];

const FONT_SIZE_CONFIG = {
  xs: {
    arabic: '1.45rem',
    roman: '0.82rem',
    translation: '0.88rem',
    percent: '85%',
  },
  sm: {
    arabic: '1.7rem',
    roman: '0.87rem',
    translation: '0.94rem',
    percent: '92%',
  },
  md: {
    arabic: '2rem',
    roman: '0.92rem',
    translation: '1rem',
    percent: '100%',
  },
  lg: {
    arabic: '2.45rem',
    roman: '1.02rem',
    translation: '1.1rem',
    percent: '120%',
  },
  xl: {
    arabic: '2.9rem',
    roman: '1.12rem',
    translation: '1.22rem',
    percent: '140%',
  },
};

function applyTheme() {
  const htmlEl = document.documentElement;
  const labelEl = document.getElementById('theme-toggle-label');
  const activeColorTheme = state.colorTheme || 'monochrome';

  htmlEl.setAttribute('data-color-theme', activeColorTheme);

  if (state.theme === 'dark') {
    htmlEl.classList.add('dark');
    if (labelEl) labelEl.textContent = 'Light Mode';
  } else {
    htmlEl.classList.remove('dark');
    if (labelEl) labelEl.textContent = 'Dark Mode';
  }

  document.querySelectorAll('[data-color-theme]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-color-theme') === activeColorTheme);
  });

  const colorSelect = document.getElementById('color-theme-select');
  if (colorSelect) {
    colorSelect.value = activeColorTheme;
  }

  // Re-render D3 weekly bar chart so SVG colors match the active theme
  if (typeof renderWeeklyD3BarChart === 'function') {
    renderWeeklyD3BarChart();
  }
}

function applyArabicFontStyle() {
  const styleKey = state.arabicFontStyle || 'amiri';
  const fontMeta = ARABIC_FONT_STYLES[styleKey] || ARABIC_FONT_STYLES.amiri;
  document.documentElement.style.setProperty('--font-arabic', fontMeta.family);

  const topSelect = document.getElementById('arabic-font-select');
  if (topSelect) topSelect.value = styleKey;

  const readerSelect = document.getElementById('reader-arabic-font-select');
  if (readerSelect) readerSelect.value = styleKey;
}

function applyWaqfHintsToggle() {
  document.body.classList.toggle('hide-waqf-hints', !state.showWaqfEnglishHints);
  const btn = document.getElementById('toggle-waqf-hints-btn');
  if (btn) {
    btn.textContent = state.showWaqfEnglishHints
      ? 'Hide Inline English Signs'
      : 'Show Inline English Signs';
  }
}

function applyArabicFontSize() {
  const key = FONT_SIZE_CONFIG[state.arabicFontSize] ? state.arabicFontSize : 'md';
  const cfg = FONT_SIZE_CONFIG[key];

  document.documentElement.style.setProperty('--arabic-reader-size', cfg.arabic);
  document.documentElement.style.setProperty('--roman-reader-size', cfg.roman);
  document.documentElement.style.setProperty('--translation-reader-size', cfg.translation);

  const labelEl = document.getElementById('font-size-label');
  if (labelEl) labelEl.textContent = cfg.percent;

  document.querySelectorAll('[data-fontsize]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-fontsize') === key);
  });
}

// ============================================================================
// 5. QURANLY DAILY HABIT & CONSISTENCY TRACKER
// ============================================================================

function renderHabitDashboard() {
  const versesTodayEl = document.getElementById('verses-read-today');
  const minsTodayEl = document.getElementById('minutes-read-today');
  const lastReadEl = document.getElementById('last-read-reference');
  const streakEl = document.getElementById('streak-status-text');
  const ringCircle = document.getElementById('habit-progress-circle');
  const ringPercentEl = document.getElementById('habit-ring-percent');
  const ringCaptionEl = document.getElementById('habit-ring-caption');
  const continueBtn = document.getElementById('continue-reading-btn');

  const goal = Math.max(1, Number(state.dailyGoalVerses) || 20);
  const read = Math.max(0, Number(state.versesReadToday) || 0);
  const pct = Math.min(100, Math.round((read / goal) * 100));

  if (versesTodayEl) versesTodayEl.textContent = `${read} / ${goal} verses`;
  if (minsTodayEl) minsTodayEl.textContent = `${state.minutesReadToday} mins`;
  if (lastReadEl) lastReadEl.textContent = state.lastReadRef;
  if (streakEl) streakEl.textContent = `${state.streakDays} Day Streak`;

  const circumference = 414.69;
  const offset = circumference - (pct / 100) * circumference;
  if (ringCircle) {
    ringCircle.style.strokeDashoffset = String(offset);
  }
  if (ringPercentEl) ringPercentEl.textContent = `${pct}%`;
  if (ringCaptionEl) {
    ringCaptionEl.textContent = pct >= 100 ? 'Goal Complete' : `${Math.max(0, goal - read)} left today`;
  }

  const surahObj =
    SURAHS_CATALOG.find((s) => s.number === Number(state.lastReadSurah)) || SURAHS_CATALOG[9];
  if (continueBtn && surahObj) {
    continueBtn.textContent = `Continue Surah ${surahObj.name}`;
  }

  renderWeeklyStrip();
  renderHeroDailyVerse();
}

function renderHeroDailyVerse() {
  const v = CURATED_VERSES[dailyReflectionIndex] || CURATED_VERSES[1];
  const refEl = document.getElementById('daily-ayah-ref');
  const arEl = document.getElementById('daily-ayah-arabic');
  const rmEl = document.getElementById('daily-ayah-roman');
  const trEl = document.getElementById('daily-ayah-translation');
  if (refEl) refEl.textContent = `Surah ${v.surahName} · ${v.ref}`;
  if (arEl) arEl.innerHTML = formatAyahWithWaqfAndNumber(v.arabic, v.ayahNumber);
  if (rmEl) rmEl.textContent = getRomanTransliteration(v);
  if (trEl) trEl.innerHTML = `"${highlightSpiritualEnglish(v.translation)}"`;
}

function getTodayWeekIndex() {
  const jsDay = new Date().getDay();
  return jsDay === 0 ? 6 : jsDay - 1; // 0 = Mon ... 6 = Sun
}

function syncWeeklyVersesArray() {
  if (!Array.isArray(state.weeklyVersesRead) || state.weeklyVersesRead.length !== 7) {
    state.weeklyVersesRead = [...defaultState.weeklyVersesRead];
  }
  const todayIdx = getTodayWeekIndex();
  state.weeklyVersesRead[todayIdx] = Math.max(0, Number(state.versesReadToday) || 0);
  state.weeklyDays = state.weeklyVersesRead.map((v, i) =>
    v > 0 ? true : Boolean(state.weeklyDays[i])
  );
  state.streakDays = state.weeklyDays.filter(Boolean).length;
}

function renderWeeklyD3BarChart() {
  const container = document.getElementById('weekly-d3-chart-container');
  if (!container) return;

  syncWeeklyVersesArray();

  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const fullDayNames = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];
  const todayIdx = getTodayWeekIndex();
  const goal = Math.max(5, Number(state.dailyGoalVerses) || 20);

  const data = dayNames.map((day, idx) => {
    const verses = Math.max(0, Number(state.weeklyVersesRead[idx]) || 0);
    return {
      index: idx,
      day,
      fullName: fullDayNames[idx],
      verses,
      completed: Boolean(state.weeklyDays[idx]) || verses > 0,
      metGoal: verses >= goal,
      isToday: idx === todayIdx,
    };
  });

  const totalWeekVerses = data.reduce((sum, d) => sum + d.verses, 0);
  const avgWeekVerses = Math.round(totalWeekVerses / 7);
  const summaryEl = document.getElementById('weekly-verses-total-summary');
  if (summaryEl) {
    summaryEl.textContent = `${totalWeekVerses} Verses Read (7d) · Avg ${avgWeekVerses}/day`;
  }

  // Read active CSS custom properties for cohesive theming
  const rootStyles = getComputedStyle(document.documentElement);
  const accentPrimary = rootStyles.getPropertyValue('--accent-primary').trim() || '#18181b';
  const accentBronze = rootStyles.getPropertyValue('--accent-bronze').trim() || '#52525b';
  const textPrimary = rootStyles.getPropertyValue('--text-primary').trim() || '#09090b';
  const textMuted = rootStyles.getPropertyValue('--text-muted').trim() || '#71717a';
  const borderStrong = rootStyles.getPropertyValue('--border-strong').trim() || '#a1a1aa';
  const borderHairline = rootStyles.getPropertyValue('--border-hairline').trim() || '#e4e4e7';

  const containerWidth = Math.max(300, container.clientWidth - 20 || 540);
  const svgHeight = 162;
  const margin = { top: 24, right: 16, bottom: 28, left: 34 };
  const innerWidth = Math.max(220, containerWidth - margin.left - margin.right);
  const innerHeight = svgHeight - margin.top - margin.bottom;

  container.innerHTML = '';

  const tooltip = d3
    .select(container)
    .append('div')
    .attr('class', 'd3-chart-tooltip');

  const svg = d3
    .select(container)
    .append('svg')
    .attr('class', 'weekly-d3-svg')
    .attr('viewBox', `0 0 ${containerWidth} ${svgHeight}`)
    .attr('preserveAspectRatio', 'none');

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

  const maxDataVal = d3.max(data, (d) => d.verses) || 20;
  const yMax = Math.max(goal + 5, Math.ceil((maxDataVal * 1.18) / 5) * 5);

  const xScale = d3
    .scaleBand()
    .domain(data.map((d) => d.day))
    .range([0, innerWidth])
    .padding(0.32);

  const yScale = d3.scaleLinear().domain([0, yMax]).range([innerHeight, 0]);

  // Horizontal subtle grid lines
  const yTicks = yScale.ticks(4);
  g.selectAll('.d3-grid-line')
    .data(yTicks)
    .enter()
    .append('line')
    .attr('class', 'd3-grid-line')
    .attr('x1', 0)
    .attr('x2', innerWidth)
    .attr('y1', (d) => yScale(d))
    .attr('y2', (d) => yScale(d))
    .attr('stroke', borderHairline)
    .attr('stroke-dasharray', (d) => (d === 0 ? 'none' : '2,3'))
    .attr('stroke-width', 1);

  // Y-axis labels
  g.selectAll('.d3-y-label')
    .data(yTicks)
    .enter()
    .append('text')
    .attr('class', 'd3-y-label')
    .attr('x', -8)
    .attr('y', (d) => yScale(d) + 3.5)
    .attr('text-anchor', 'end')
    .attr('fill', textMuted)
    .attr('font-size', '10px')
    .attr('font-family', 'var(--font-mono)')
    .text((d) => d);

  // Dashed Daily Goal Reference Line
  const goalY = yScale(goal);
  if (goalY >= 0 && goalY <= innerHeight) {
    g.append('line')
      .attr('x1', 0)
      .attr('x2', innerWidth)
      .attr('y1', goalY)
      .attr('y2', goalY)
      .attr('stroke', accentBronze)
      .attr('stroke-width', 1.25)
      .attr('stroke-dasharray', '4,4');

    g.append('text')
      .attr('x', innerWidth - 2)
      .attr('y', Math.max(10, goalY - 4))
      .attr('text-anchor', 'end')
      .attr('fill', accentBronze)
      .attr('font-size', '9.5px')
      .attr('font-weight', '600')
      .text(`Goal: ${goal}`);
  }

  // Bars for each of the 7 days
  const bars = g
    .selectAll('.d3-bar-rect')
    .data(data)
    .enter()
    .append('rect')
    .attr('class', 'd3-bar-rect')
    .attr('x', (d) => xScale(d.day) || 0)
    .attr('width', xScale.bandwidth())
    .attr('y', innerHeight)
    .attr('height', 0)
    .attr('rx', 5)
    .attr('ry', 5)
    .attr('fill', (d) => {
      if (d.verses === 0) return borderHairline;
      return d.metGoal ? accentPrimary : accentBronze;
    })
    .attr('stroke', (d) => (d.isToday ? textPrimary : 'none'))
    .attr('stroke-width', (d) => (d.isToday ? 1.5 : 0));

  bars
    .transition()
    .duration(420)
    .ease(d3.easeCubicOut)
    .attr('y', (d) => (d.verses > 0 ? yScale(d.verses) : innerHeight - 4))
    .attr('height', (d) => (d.verses > 0 ? Math.max(6, innerHeight - yScale(d.verses)) : 4));

  // Interactive tooltip & click-to-toggle/log on bars
  bars
    .on('mouseenter', function (event, d) {
      const xCenter =
        margin.left + (xScale(d.day) || 0) + xScale.bandwidth() / 2;
      const yTop = margin.top + (d.verses > 0 ? yScale(d.verses) : innerHeight - 6) - 6;
      tooltip
        .style('left', `${xCenter}px`)
        .style('top', `${yTop}px`)
        .style('opacity', '1')
        .text(
          `${d.fullName}${d.isToday ? ' (Today)' : ''}: ${d.verses} verses (${
            d.metGoal ? 'Goal Met ✓' : `${Math.max(0, goal - d.verses)} to goal`
          })`
        );
    })
    .on('mouseleave', () => {
      tooltip.style('opacity', '0');
    })
    .on('click', (event, d) => {
      toggleOrIncrementDayConsistency(d.index, d.day);
    });

  // Value labels above each bar
  g.selectAll('.d3-bar-val')
    .data(data)
    .enter()
    .append('text')
    .attr('class', 'd3-bar-val')
    .attr('x', (d) => (xScale(d.day) || 0) + xScale.bandwidth() / 2)
    .attr('y', (d) => (d.verses > 0 ? yScale(d.verses) - 5 : innerHeight - 8))
    .attr('text-anchor', 'middle')
    .attr('fill', (d) => (d.verses > 0 ? textPrimary : textMuted))
    .attr('font-size', '10.5px')
    .attr('font-weight', '700')
    .attr('font-family', 'var(--font-mono)')
    .text((d) => `${d.verses}v`);

  // X-axis Day Labels
  g.selectAll('.d3-x-label')
    .data(data)
    .enter()
    .append('text')
    .attr('class', 'd3-x-label')
    .attr('x', (d) => (xScale(d.day) || 0) + xScale.bandwidth() / 2)
    .attr('y', innerHeight + 18)
    .attr('text-anchor', 'middle')
    .attr('fill', (d) => (d.isToday ? textPrimary : textMuted))
    .attr('font-size', '11px')
    .attr('font-weight', (d) => (d.isToday ? '700' : '600'))
    .text((d) => (d.isToday ? `${d.day} •` : d.day));
}

function toggleOrIncrementDayConsistency(idx, dayLabel) {
  syncWeeklyVersesArray();
  const goal = Math.max(5, Number(state.dailyGoalVerses) || 20);
  const currentVerses = Number(state.weeklyVersesRead[idx]) || 0;
  const todayIdx = getTodayWeekIndex();

  if (currentVerses === 0) {
    state.weeklyVersesRead[idx] = goal;
    state.weeklyDays[idx] = true;
  } else {
    state.weeklyVersesRead[idx] = 0;
    state.weeklyDays[idx] = false;
  }

  if (idx === todayIdx) {
    state.versesReadToday = state.weeklyVersesRead[idx];
  }

  state.streakDays = state.weeklyDays.filter(Boolean).length;
  saveState();
  renderHabitDashboard();
  showToast(
    state.weeklyDays[idx]
      ? `${dayLabel} logged with ${state.weeklyVersesRead[idx]} verses.`
      : `${dayLabel} reset to 0 verses.`
  );
}

function renderWeeklyStrip() {
  const container = document.getElementById('week-days-container');
  if (!container) return;

  syncWeeklyVersesArray();

  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  container.innerHTML = '';

  dayNames.forEach((name, idx) => {
    const verses = Math.max(0, Number(state.weeklyVersesRead[idx]) || 0);
    const done = Boolean(state.weeklyDays[idx]) || verses > 0;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `day-pill-btn ${done ? 'completed' : ''}`;
    btn.setAttribute('aria-pressed', String(done));
    btn.setAttribute(
      'aria-label',
      `${name}: ${done ? `${verses} verses read` : '0 verses read'}`
    );
    btn.innerHTML = `
      <span class="day-name">${name}</span>
      <span class="day-status tabular-nums">${done ? `${verses}v` : '0v'}</span>
    `;
    btn.addEventListener('click', () => {
      toggleOrIncrementDayConsistency(idx, name);
    });
    container.appendChild(btn);
  });

  renderWeeklyD3BarChart();
}

function logReadingProgress(addedVerses, addedMinutes, optionalNote = '') {
  state.versesReadToday = Math.max(0, (Number(state.versesReadToday) || 0) + Number(addedVerses));
  state.minutesReadToday = Math.max(
    0,
    (Number(state.minutesReadToday) || 0) + Number(addedMinutes)
  );

  syncWeeklyVersesArray();
  const weekIdx = getTodayWeekIndex();
  state.weeklyVersesRead[weekIdx] = state.versesReadToday;
  state.weeklyDays[weekIdx] = state.versesReadToday > 0;
  state.streakDays = Math.max(state.streakDays, state.weeklyDays.filter(Boolean).length);

  if (optionalNote && optionalNote.trim()) {
    state.bookmarks.unshift({
      id: `note-${Date.now()}`,
      ref: state.lastReadRef,
      surahName: 'Personal Reflection',
      arabic: 'كِتَابٌ أَنْزَلْنَاهُ إِلَيْكَ مُبَارَكٌ لِيَدَّبَّرُوا آيَاتِهِ [صلے]',
      translation:
        'A blessed Book which We have revealed to you, that they might reflect upon its verses.',
      note: optionalNote.trim(),
      savedAt: 'Logged Today',
    });
    renderBookmarks();
  }

  saveState();
  renderHabitDashboard();
}

// ============================================================================
// 6. DIGITAL TASBIH COUNTER & DAILY ADHKAR ENGINE
// ============================================================================

function populateTasbihPresets() {
  const selectEl = document.getElementById('tasbih-preset-select');
  if (!selectEl) return;
  selectEl.innerHTML = '';

  TASBIH_PRESETS.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = `${p.translit} (${p.defaultTarget}x)`;
    if (p.id === state.tasbihPresetId) opt.selected = true;
    selectEl.appendChild(opt);
  });
}

function renderTasbihCounter() {
  const preset =
    TASBIH_PRESETS.find((p) => p.id === state.tasbihPresetId) || TASBIH_PRESETS[0];

  const arEl = document.getElementById('tasbih-arabic-display');
  const trEl = document.getElementById('tasbih-translit-display');
  const mnEl = document.getElementById('tasbih-meaning-display');
  const circleArEl = document.getElementById('tasbih-circle-arabic');
  const circleTrEl = document.getElementById('tasbih-circle-translit');
  const countEl = document.getElementById('tasbih-current-count');
  const targetCapEl = document.getElementById('tasbih-target-caption');
  const roundEl = document.getElementById('tasbih-round-label');
  const totalTodayEl = document.getElementById('tasbih-today-summary');
  const ringCircle = document.getElementById('tasbih-progress-circle');

  if (arEl) arEl.textContent = preset.arabic;
  if (trEl) trEl.textContent = preset.translit;
  if (mnEl) mnEl.textContent = `"${preset.meaning}"`;
  if (circleArEl) circleArEl.textContent = preset.arabic;
  if (circleTrEl) circleTrEl.textContent = `${preset.translit} ↻`;
  if (countEl) countEl.textContent = String(state.tasbihCurrentCount);
  if (targetCapEl) targetCapEl.textContent = `of ${state.tasbihTarget} · Round ${state.tasbihRound}`;
  if (roundEl) roundEl.textContent = `Round ${state.tasbihRound}`;
  if (totalTodayEl) totalTodayEl.textContent = `Total Dhikr Today: ${state.tasbihTotalToday}`;

  const target = Math.max(1, Number(state.tasbihTarget) || 33);
  const pct = Math.min(100, (state.tasbihCurrentCount / target) * 100);
  const circumference = 590.62;
  const offset = circumference - (pct / 100) * circumference;
  if (ringCircle) {
    ringCircle.style.strokeDashoffset = String(offset);
  }

  document.querySelectorAll('#tasbih-target-buttons .filter-tab').forEach((btn) => {
    btn.classList.toggle(
      'active',
      Number(btn.getAttribute('data-tasbih-target')) === Number(state.tasbihTarget)
    );
  });
}

function incrementTasbih() {
  state.tasbihCurrentCount += 1;
  state.tasbihTotalToday += 1;

  const circleEl = document.getElementById('tasbih-circle-counter');
  if (circleEl) {
    circleEl.classList.add('is-tapping');
    setTimeout(() => circleEl.classList.remove('is-tapping'), 130);
  }

  if (state.tasbihCurrentCount >= state.tasbihTarget) {
    const preset =
      TASBIH_PRESETS.find((p) => p.id === state.tasbihPresetId) || TASBIH_PRESETS[0];
    showToast(
      `Masha’Allah! Completed ${state.tasbihTarget}x ${preset.translit} (Round ${state.tasbihRound}).`
    );
    state.tasbihCurrentCount = 0;
    state.tasbihRound += 1;
  }

  saveState();
  renderTasbihCounter();
}

function renderDailyAdhkar() {
  const cat = state.activeAdhkarCategory || 'morning';
  const items = DAILY_ADHKAR[cat] || DAILY_ADHKAR.morning;

  document.querySelectorAll('#adhkar-category-tabs .filter-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-adhkar-cat') === cat);
  });

  const container = document.getElementById('adhkar-cards-container');
  const summaryEl = document.getElementById('adhkar-progress-summary');
  if (!container) return;

  let completedInCat = 0;
  container.innerHTML = '';

  items.forEach((item) => {
    const current = Number(state.adhkarCounts[item.id] || 0);
    const isDone = current >= item.target;
    if (isDone) completedInCat += 1;

    const card = document.createElement('article');
    card.className = `adhkar-item-card ${isDone ? 'adhkar-done' : ''}`;
    card.innerHTML = `
      <div class="adhkar-card-top">
        <div class="verse-meta-line">
          <span class="verse-meta-strong">${item.title}</span>
        </div>
        <button type="button" class="btn-primary btn-sm tabular-nums" data-adhkar-id="${item.id}">
          ${isDone ? `Completed (${current}/${item.target}) ✓` : `Tap to Recite · ${current} / ${item.target}`}
        </button>
      </div>
      <p class="adhkar-arabic-text" dir="rtl" lang="ar">
        ${formatAyahWithWaqfAndNumber(item.arabic, item.ayahNum)}
      </p>
      <p class="adhkar-translit-text">${item.translit}</p>
      <p class="adhkar-translation-text">"${item.translation}"</p>
      <div class="adhkar-card-footer">
        <span class="adhkar-virtue-note">${item.virtue}</span>
      </div>
    `;

    card.querySelector(`[data-adhkar-id="${item.id}"]`)?.addEventListener('click', () => {
      const prev = Number(state.adhkarCounts[item.id] || 0);
      if (prev < item.target) {
        state.adhkarCounts[item.id] = prev + 1;
        state.tasbihTotalToday += 1;
        if (state.adhkarCounts[item.id] === item.target) {
          showToast(`Completed: ${item.title}`);
        }
      } else {
        state.adhkarCounts[item.id] = 0;
      }
      saveState();
      renderDailyAdhkar();
      renderTasbihCounter();
    });

    container.appendChild(card);
  });

  if (summaryEl) {
    summaryEl.textContent = `Adhkar Completed: ${completedInCat} / ${items.length}`;
  }
}

// ============================================================================
// 7. LIVE PRAYER TIMES, QIBLA BEARING & COUNTDOWN CLOCK
// ============================================================================

const PRAYER_META = [
  { key: 'Fajr', label: 'Fajr', arabic: 'الفجر', obligatory: true },
  { key: 'Sunrise', label: 'Sunrise', arabic: 'الشروق', obligatory: false },
  { key: 'Dhuhr', label: 'Dhuhr', arabic: 'الظهر', obligatory: true },
  { key: 'Asr', label: 'Asr', arabic: 'العصر', obligatory: true },
  { key: 'Maghrib', label: 'Maghrib', arabic: 'المغرب', obligatory: true },
  { key: 'Isha', label: 'Isha', arabic: 'العشاء', obligatory: true },
];

function computeQiblaBearing(lat, lng) {
  const kaabaLat = (21.4225 * Math.PI) / 180;
  const kaabaLng = (39.8262 * Math.PI) / 180;
  const phi = (lat * Math.PI) / 180;
  const deltaLng = kaabaLng - (lng * Math.PI) / 180;

  const y = Math.sin(deltaLng);
  const x = Math.cos(phi) * Math.tan(kaabaLat) - Math.sin(phi) * Math.cos(deltaLng);
  let bearing = (Math.atan2(y, x) * 180) / Math.PI;
  bearing = (bearing + 360) % 360;

  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const compass = dirs[Math.round(bearing / 45) % 8];
  return `${bearing.toFixed(1)}° ${compass}`;
}

function cleanTimeString(rawTime) {
  if (!rawTime) return '00:00';
  return String(rawTime).split(' ')[0].trim();
}

async function fetchPrayerTimesForSelection() {
  const parts = state.selectedCity.split(',');
  const city = parts[0] || 'Mecca';
  const country = parts[1] || 'Saudi Arabia';
  const lat = parseFloat(parts[2] || '21.4225');
  const lng = parseFloat(parts[3] || '39.8262');

  const locLabel = document.getElementById('active-location-label');
  const nextCityTag = document.getElementById('next-prayer-city-tag');
  const qiblaEl = document.getElementById('qibla-direction-text');

  if (locLabel) locLabel.textContent = `${city}, ${country}`;
  if (nextCityTag) nextCityTag.textContent = city;
  if (qiblaEl) qiblaEl.textContent = `Qibla Bearing: ${computeQiblaBearing(lat, lng)}`;

  try {
    const url = `https://api.aladhan.com/v1/timings?latitude=${encodeURIComponent(
      lat
    )}&longitude=${encodeURIComponent(lng)}&method=${encodeURIComponent(state.calculationMethod)}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Aladhan request failed');
    const json = await response.json();
    const timings = json?.data?.timings;
    if (timings) {
      currentPrayerTimings = {
        Fajr: cleanTimeString(timings.Fajr),
        Sunrise: cleanTimeString(timings.Sunrise),
        Dhuhr: cleanTimeString(timings.Dhuhr),
        Asr: cleanTimeString(timings.Asr),
        Maghrib: cleanTimeString(timings.Maghrib),
        Isha: cleanTimeString(timings.Isha),
      };
    }
    const hijri = json?.data?.date?.hijri;
    const readableGreg = json?.data?.date?.readable;
    if (hijri) {
      const hijriEl = document.getElementById('hijri-date-display');
      if (hijriEl) {
        hijriEl.textContent = `${hijri.day} ${hijri.month.en} ${hijri.year} AH`;
      }
    }
    if (readableGreg) {
      const gregEl = document.getElementById('gregorian-date-display');
      if (gregEl) gregEl.textContent = readableGreg;
    }
  } catch {
    // Do not invent prayer times: show unavailable until the calculation service responds.
    currentPrayerTimings = { Fajr: '', Sunrise: '', Dhuhr: '', Asr: '', Maghrib: '', Isha: '' };
  }

  renderPrayerCardsAndHero();
}

function getNextPrayerInfo() {
  if (!currentPrayerTimings.Fajr || !currentPrayerTimings.Dhuhr || !currentPrayerTimings.Asr || !currentPrayerTimings.Maghrib || !currentPrayerTimings.Isha) {
    return { key: 'Unavailable', time: '—', diffSeconds: 0 };
  }
  const now = new Date();
  const nowSeconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  const obligatoryKeys = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  for (const key of obligatoryKeys) {
    const timeStr = currentPrayerTimings[key];
    const [hh, mm] = timeStr.split(':').map((n) => parseInt(n, 10) || 0);
    const targetSeconds = hh * 3600 + mm * 60;
    if (targetSeconds > nowSeconds) {
      return {
        key,
        time: timeStr,
        diffSeconds: targetSeconds - nowSeconds,
      };
    }
  }

  const fajrStr = currentPrayerTimings.Fajr;
  const [fh, fm] = fajrStr.split(':').map((n) => parseInt(n, 10) || 0);
  const fajrSeconds = fh * 3600 + fm * 60;
  return {
    key: 'Fajr',
    time: fajrStr,
    diffSeconds: 86400 - nowSeconds + fajrSeconds,
  };
}

function formatCountdown(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return `-${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(
    2,
    '0'
  )}`;
}

function renderPrayerCardsAndHero() {
  const nextInfo = getNextPrayerInfo();

  const heroName = document.getElementById('hero-next-prayer-name');
  const heroTime = document.getElementById('hero-next-prayer-time');
  const heroCountdown = document.getElementById('hero-prayer-countdown');
  const miniSchedule = document.getElementById('hero-mini-schedule');

  if (heroName) heroName.textContent = nextInfo.key;
  if (heroTime) heroTime.textContent = nextInfo.time;
  if (heroCountdown) heroCountdown.textContent = nextInfo.key === 'Unavailable' ? 'Prayer times unavailable — check your connection' : formatCountdown(nextInfo.diffSeconds);

  if (miniSchedule) {
    miniSchedule.innerHTML = '';
    ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].forEach((k) => {
      const col = document.createElement('div');
      col.className = `mini-prayer-col ${k === nextInfo.key ? 'active-prayer' : ''}`;
      col.innerHTML = `
        <span class="mini-prayer-label">${k}</span>
        <span class="mini-prayer-val tabular-nums">${currentPrayerTimings[k]}</span>
      `;
      miniSchedule.appendChild(col);
    });
  }

  const grid = document.getElementById('prayer-cards-container');
  if (grid) {
    grid.innerHTML = '';
    PRAYER_META.forEach((p) => {
      const isNext = nextInfo.key !== 'Unavailable' && p.key === nextInfo.key;
      const isPrayed = Boolean(state.prayersCompletedToday[p.key]);
      const card = document.createElement('div');
      card.className = `prayer-time-card ${isNext ? 'is-next' : ''}`;

      const actionHtml = p.obligatory
        ? `<button type="button" class="prayer-log-btn ${
            isPrayed ? 'prayed' : ''
          }" data-prayer="${p.key}">
            ${isPrayed ? 'Prayed Today' : 'Mark Prayed'}
          </button>`
        : `<span class="stat-label">Solar Transition</span>`;

      card.innerHTML = `
        <div>
          <div class="prayer-card-top">
            <h3 class="prayer-title">${p.label}</h3>
            <span class="prayer-arabic-name" dir="rtl" lang="ar">${p.arabic}</span>
          </div>
          <p class="prayer-clock-value tabular-nums">${currentPrayerTimings[p.key]}</p>
        </div>
        <div>
          ${actionHtml}
        </div>
      `;
      grid.appendChild(card);
    });

    grid.querySelectorAll('[data-prayer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-prayer');
        if (!key) return;
        state.prayersCompletedToday[key] = !state.prayersCompletedToday[key];
        saveState();
        renderPrayerCardsAndHero();
        showToast(
          `${key} prayer ${state.prayersCompletedToday[key] ? 'logged for today' : 'unmarked'}.`
        );
      });
    });
  }

  const completedCount = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].filter(
    (k) => state.prayersCompletedToday[k]
  ).length;
  const summaryEl = document.getElementById('salah-completed-count');
  if (summaryEl) {
    summaryEl.textContent = `${completedCount} of 5 obligatory prayers logged today`;
  }

  renderPrayerAlertOptInState();
}

function getBrowserNotificationSupportStatus() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission; // 'default' | 'granted' | 'denied'
}

function renderPrayerAlertOptInState() {
  const isOptedIn = Boolean(state.prayerAlertsEnabled);
  const perm = getBrowserNotificationSupportStatus();

  const toggleBtn = document.getElementById('toggle-prayer-alerts-btn');
  const toggleLabel = document.getElementById('toggle-prayer-alerts-label');
  const sectionDot = document.getElementById('prayer-section-alert-dot');

  const heroDot = document.getElementById('hero-alert-dot');
  const heroStatusLabel = document.getElementById('hero-alert-status-label');
  const heroToggleBtn = document.getElementById('hero-prayer-alert-toggle');

  const permNoteEl = document.getElementById('prayer-alert-permission-note');
  const previewBtn = document.getElementById('test-prayer-alert-btn');

  if (toggleBtn) {
    toggleBtn.classList.toggle('is-active', isOptedIn);
    toggleBtn.setAttribute('aria-pressed', String(isOptedIn));
  }
  if (toggleLabel) {
    toggleLabel.textContent = isOptedIn
      ? '5-Min Prayer Alerts: Active'
      : 'Enable 5-Min Prayer Alerts';
  }
  if (sectionDot) {
    sectionDot.classList.toggle('active', isOptedIn);
  }

  if (heroDot) {
    heroDot.classList.toggle('active', isOptedIn);
  }
  if (heroStatusLabel) {
    heroStatusLabel.textContent = isOptedIn
      ? '5-Min Pre-Salah Alert: Active'
      : '5-Min Pre-Salah Alert: Off';
  }
  if (heroToggleBtn) {
    heroToggleBtn.textContent = isOptedIn ? 'Disable Alert' : 'Opt-In Alert';
    heroToggleBtn.setAttribute('aria-pressed', String(isOptedIn));
  }

  if (previewBtn) {
    previewBtn.classList.toggle('hidden', !isOptedIn);
  }

  if (permNoteEl) {
    if (!isOptedIn) {
      permNoteEl.textContent = 'Browser Notifications: Opt-in off (alerts 5 mins before Salah)';
    } else if (perm === 'granted') {
      permNoteEl.textContent =
        'Browser Notifications: Opted-in · Subtle alert 5 mins before next Salah';
    } else if (perm === 'denied') {
      permNoteEl.textContent =
        'Browser Notifications: Opted-in (In-app sanctuary alert active · OS permission blocked)';
    } else {
      permNoteEl.textContent =
        'Browser Notifications: Opted-in · Subtle alert 5 mins before next Salah';
    }
  }

  if (!isOptedIn) {
    document.getElementById('prayer-pre-alert-banner')?.classList.add('hidden');
  }
}

async function handlePrayerAlertOptInToggle() {
  if (state.prayerAlertsEnabled) {
    state.prayerAlertsEnabled = false;
    saveState();
    renderPrayerAlertOptInState();
    showToast('5-minute pre-Salah notifications disabled.');
    return;
  }

  // User is opting in
  if ('Notification' in window) {
    try {
      if (Notification.permission === 'default') {
        const result = await Notification.requestPermission();
        state.prayerAlertsEnabled = true;
        saveState();
        renderPrayerAlertOptInState();
        if (result === 'granted') {
          showToast(
            'Opted in! You will receive a subtle browser alert 5 minutes before each obligatory prayer.'
          );
        } else {
          showToast(
            'Opted in! Subtle in-app sanctuary alerts will appear 5 minutes before each prayer.'
          );
        }
        return;
      }
      state.prayerAlertsEnabled = true;
      saveState();
      renderPrayerAlertOptInState();
      if (Notification.permission === 'granted') {
        showToast(
          'Opted in! Subtle browser notifications enabled for 5 minutes before each prayer.'
        );
      } else {
        showToast(
          'Opted in! Subtle in-app sanctuary alerts enabled for 5 minutes before each prayer.'
        );
      }
    } catch {
      state.prayerAlertsEnabled = true;
      saveState();
      renderPrayerAlertOptInState();
      showToast('Opted in! Subtle 5-minute pre-Salah alerts enabled.');
    }
  } else {
    state.prayerAlertsEnabled = true;
    saveState();
    renderPrayerAlertOptInState();
    showToast('Opted in! Subtle 5-minute pre-Salah sanctuary alerts enabled.');
  }
}

function dispatchSubtlePrayerNotification(prayerKey, prayerTime, isPreview = false) {
  // Strictly ensure alerts only trigger if the user has opted in
  if (!state.prayerAlertsEnabled) return;

  const meta = PRAYER_META.find((p) => p.key === prayerKey) || {
    key: prayerKey,
    label: prayerKey,
    arabic: '',
  };
  const cityParts = state.selectedCity.split(',');
  const city = cityParts[0] || 'your location';

  const title = isPreview
    ? `Qalb & Quran · ${meta.label} (${meta.arabic}) in 5 Minutes (Preview)`
    : `Qalb & Quran · ${meta.label} (${meta.arabic}) in 5 Minutes`;

  const bodyText = `${meta.label} prayer in ${city} is at ${prayerTime} (in 5 minutes). Pause worldly tasks and prepare for Wudu & stillness of heart.`;

  // 1. Show subtle in-app sanctuary banner
  const bannerEl = document.getElementById('prayer-pre-alert-banner');
  const bannerMsgEl = document.getElementById('prayer-pre-alert-message');
  if (bannerMsgEl) {
    bannerMsgEl.textContent = bodyText;
  }
  if (bannerEl) {
    bannerEl.classList.remove('hidden');
  }

  // 2. Dispatch native Browser Notification API alert if supported and granted
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      const notification = new Notification(title, {
        body: bodyText,
        tag: `qalb-quran-pre-salah-${prayerKey}`,
        renotify: false,
        silent: false,
      });
      notification.onclick = () => {
        window.focus();
        document.getElementById('prayer-times')?.scrollIntoView({ behavior: 'smooth' });
        notification.close();
      };
    } catch {
      // Fallback gracefully if Notification constructor is restricted in sandboxed context
    }
  }

  showToast(`5-Min Pre-Salah Reminder: ${meta.label} at ${prayerTime}`);
}

function checkUpcomingPrayerNotification() {
  // Never trigger unless the user has explicitly opted in
  if (!state.prayerAlertsEnabled) return;

  const nextInfo = getNextPrayerInfo();
  if (!nextInfo || !nextInfo.key) return;

  // Trigger in the 5-minute window (between 240s and 300s remaining before the next obligatory prayer)
  if (nextInfo.diffSeconds <= 300 && nextInfo.diffSeconds >= 240) {
    const now = new Date();
    const dateStamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
    const alertId = `${dateStamp}:${nextInfo.key}`;

    if (!state.notifiedPrayerKeysToday[alertId]) {
      state.notifiedPrayerKeysToday[alertId] = true;
      saveState();
      dispatchSubtlePrayerNotification(nextInfo.key, nextInfo.time, false);
    }
  }
}

// ============================================================================
// 8. QURAN VERSE SEARCH & THEMATIC EXPLORER
// ============================================================================

function isBookmarked(ref) {
  return state.bookmarks.some((b) => b.ref === ref);
}

function toggleBookmark(verseObj) {
  const existingIdx = state.bookmarks.findIndex((b) => b.ref === verseObj.ref);
  if (existingIdx >= 0) {
    state.bookmarks.splice(existingIdx, 1);
    showToast(`Removed ${verseObj.ref} from saved verses.`);
  } else {
    state.bookmarks.unshift({
      id: `bm-${Date.now()}`,
      ref: verseObj.ref,
      surahName: verseObj.surahName,
      arabic: verseObj.arabic,
      translation: verseObj.translation,
      note: verseObj.title || 'Saved from Verse Search',
      savedAt: 'Saved in Sanctuary',
    });
    showToast(`Saved ${verseObj.surahName} (${verseObj.ref}) to your Sanctuary.`);
  }
  saveState();
  renderBookmarks();
}

function renderVerseCards(versesList, statusLabel) {
  const container = document.getElementById('search-results-container');
  const countEl = document.getElementById('search-status-count');
  if (!container) return;

  if (countEl) {
    countEl.textContent = statusLabel || `${versesList.length} verses found`;
  }

  if (versesList.length === 0) {
    container.innerHTML = `
      <div class="surface-card">
        <p class="verse-translation-block">
          No matching verses found for that query. Try searching for themes like "mercy", "patience", "light", "heart", a chapter name like "Ya-Sin" or "Al-Mulk", or a verse reference such as "2:255" or "94:5".
        </p>
      </div>
    `;
    return;
  }

  container.innerHTML = '';
  versesList.forEach((v) => {
    const saved = isBookmarked(v.ref);
    const alreadyRead = state.readAyahKeys.includes(v.ref);
    const ayahNum = v.ayahNumber || v.ref;
    const isLandmark = isSpiritualLandmarkAyah(v.ref);
    const romanText = getRomanTransliteration(v);

    const card = document.createElement('article');
    card.className = `verse-item-card ${isLandmark ? 'spiritual-landmark-ayah' : ''}`;
    card.innerHTML = `
      <div class="verse-item-header">
        <div class="verse-meta-line">
          <span class="verse-meta-strong">Surah ${v.surahName}</span>
          <span class="meta-sep" aria-hidden="true">&middot;</span>
          <span class="tabular-nums">Verse ${v.ref}</span>
          ${
            v.title
              ? `<span class="meta-sep" aria-hidden="true">&middot;</span><span>${v.title}</span>`
              : ''
          }
          ${
            isLandmark
              ? `<span class="meta-sep" aria-hidden="true">&middot;</span><span class="spiritual-landmark-badge">✦ Sacred Highlight</span>`
              : ''
          }
        </div>
        <div class="verse-actions-bar">
          <button type="button" class="btn-text-action" data-action="open-surah">Open Chapter</button>
          <span class="meta-sep" aria-hidden="true">&middot;</span>
          <button type="button" class="btn-text-action" data-action="listen">Listen Audio</button>
          <span class="meta-sep" aria-hidden="true">&middot;</span>
          <button type="button" class="btn-text-action" data-action="mark-read">
            ${alreadyRead ? 'Read Today (+1)' : 'Mark Read (+1)'}
          </button>
          <span class="meta-sep" aria-hidden="true">&middot;</span>
          <button type="button" class="btn-text-action" data-action="bookmark">
            ${saved ? 'Bookmarked' : 'Bookmark'}
          </button>
          <span class="meta-sep" aria-hidden="true">&middot;</span>
          <button type="button" class="btn-text-control" data-action="copy">Copy</button>
        </div>
      </div>
      <p class="verse-arabic-block" dir="rtl" lang="ar">${formatAyahWithWaqfAndNumber(
        v.arabic,
        ayahNum
      )}</p>
      <p class="verse-roman-translit">${romanText}</p>
      <p class="verse-translation-block">${highlightSpiritualEnglish(
        v.translation
      )} ${formatUrduTranslationBadge(v.ref)}</p>
    `;

    card.querySelector('[data-action="open-surah"]')?.addEventListener('click', () => {
      const sNum = Number(v.surahNumber || String(v.ref).split(':')[0] || 1);
      const aNum = Number(v.ayahNumber || String(v.ref).split(':')[1] || 1);
      document.getElementById('surah-reader')?.scrollIntoView({ behavior: 'smooth' });
      loadSurahInReader(sNum, aNum);
    });

    card.querySelector('[data-action="listen"]')?.addEventListener('click', () => {
      playSingleAyahAudio(v);
    });

    card.querySelector('[data-action="mark-read"]')?.addEventListener('click', (e) => {
      if (!state.readAyahKeys.includes(v.ref)) {
        state.readAyahKeys.push(v.ref);
      }
      state.lastReadRef = `${v.surahName} · ${v.ref}`;
      if (v.surahNumber) state.lastReadSurah = v.surahNumber;
      logReadingProgress(1, 1);
      e.currentTarget.textContent = 'Read Today (+1)';
      showToast(`Logged ${v.surahName} ${v.ref} (+1 verse toward daily goal).`);
    });

    card.querySelector('[data-action="bookmark"]')?.addEventListener('click', (e) => {
      toggleBookmark({
        ...v,
        roman: romanText,
      });
      e.currentTarget.textContent = isBookmarked(v.ref) ? 'Bookmarked' : 'Bookmark';
    });

    card.querySelector('[data-action="copy"]')?.addEventListener('click', async () => {
      const text = `${v.arabic} (${v.ref})\n${romanText}\n"${v.translation}" — Quran (${v.surahName} ${v.ref})`;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copied Surah ${v.surahName} (${v.ref}) to clipboard.`);
      } catch {
        showToast(`Verse ${v.ref} ready to copy.`);
      }
    });

    container.appendChild(card);
  });
}

async function executeVerseSearch(rawQuery) {
  const query = rawQuery.trim();
  const clearBtn = document.getElementById('clear-search-btn');
  if (clearBtn) clearBtn.classList.toggle('hidden', query.length === 0);

  if (!query) {
    filterByTopic(activeTopic);
    return;
  }

  const countEl = document.getElementById('search-status-count');
  if (countEl) countEl.textContent = `Searching "${query}"...`;

  const refMatch = query.match(/^(\d{1,3}):(\d{1,3})$/);
  if (refMatch) {
    const surahNum = parseInt(refMatch[1], 10);
    const ayahNum = parseInt(refMatch[2], 10);
    const localHit = CURATED_VERSES.find(
      (v) => v.surahNumber === surahNum && v.ayahNumber === ayahNum
    );
    if (localHit) {
      renderVerseCards([localHit], `Exact verse match for ${query}`);
      return;
    }

    try {
      const res = await fetch(
        `https://api.alquran.cloud/v1/ayah/${surahNum}:${ayahNum}/editions/quran-uthmani,en.transliteration,en.asad`
      );
      if (res.ok) {
        const json = await res.json();
        const editions = json.data || [];
        const arData = editions[0];
        const trData = editions.length === 3 ? editions[1] : null;
        const enData = editions[editions.length - 1];
        if (arData && enData) {
          const item = {
            ref: `${surahNum}:${ayahNum}`,
            surahNumber: surahNum,
            surahName: enData.surah.englishName,
            ayahNumber: ayahNum,
            globalAyah: arData.number,
            arabic: arData.text,
            roman: trData?.text || arabicToRomanTransliteration(arData.text),
            translation: enData.text,
            title: enData.surah.englishNameTranslation,
          };
          renderVerseCards([item], `Reference ${surahNum}:${ayahNum}`);
          return;
        }
      }
    } catch {
      // Fallback to local filter below
    }
  }

  const qLower = query.toLowerCase();
  const localMatches = CURATED_VERSES.filter(
    (v) =>
      v.translation.toLowerCase().includes(qLower) ||
      (v.roman && v.roman.toLowerCase().includes(qLower)) ||
      v.surahName.toLowerCase().includes(qLower) ||
      (v.title && v.title.toLowerCase().includes(qLower)) ||
      v.ref.includes(qLower) ||
      v.arabic.includes(query)
  );

  // Also check if query matches any of the 114 Chapters by name or number
  const matchedChapters = SURAHS_CATALOG.filter(
    (s) =>
      String(s.number) === qLower ||
      `surah ${s.number}` === qLower ||
      s.name.toLowerCase().includes(qLower) ||
      s.englishName.toLowerCase().includes(qLower) ||
      (s.arabicName && s.arabicName.includes(query))
  ).slice(0, 4);

  matchedChapters.forEach((ch) => {
    const refKey = `${ch.number}:1`;
    if (!localMatches.some((m) => m.ref === refKey)) {
      localMatches.push({
        ref: refKey,
        surahNumber: ch.number,
        surahName: ch.name,
        ayahNumber: 1,
        globalAyah: 1,
        arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
        roman: 'Bismillahir-Rahmanir-Rahim',
        translation: `Chapter ${ch.number} of 114: Surah ${ch.name} (${ch.englishName}) — ${ch.ayahs} Ayahs (${ch.type}). Click "Open Chapter" to read all ${ch.ayahs} verses.`,
        title: `${ch.englishName} · ${ch.ayahs} Ayahs`,
      });
    }
  });

  if (localMatches.length > 0) {
    renderVerseCards(localMatches, `${localMatches.length} matches for "${query}"`);
  }

  try {
    const response = await fetch(
      `https://api.alquran.cloud/v1/search/${encodeURIComponent(query)}/all/en.asad`
    );
    if (!response.ok) throw new Error('Search API unavailable');
    const json = await response.json();
    const apiMatches = (json?.data?.matches || []).slice(0, 8);

    if (apiMatches.length > 0) {
      const combined = [...localMatches];
      for (const m of apiMatches) {
        const refKey = `${m.surah.number}:${m.numberInSurah}`;
        if (!combined.some((c) => c.ref === refKey)) {
          combined.push({
            ref: refKey,
            surahNumber: m.surah.number,
            surahName: m.surah.englishName,
            ayahNumber: m.numberInSurah,
            globalAyah: m.number,
            arabic: m.surah.name,
            roman: `Surah ${m.surah.englishName} · Ayah ${m.numberInSurah}`,
            translation: m.text,
            title: m.surah.englishNameTranslation,
          });
        }
      }
      renderVerseCards(
        combined.slice(0, 10),
        `Showing ${Math.min(10, combined.length)} verses for "${query}"`
      );
      return;
    }
  } catch {
    // Keep local matches rendered
  }

  renderVerseCards(localMatches, `${localMatches.length} results for "${query}"`);
}

function filterByTopic(topic) {
  activeTopic = topic;
  document.querySelectorAll('#topic-buttons-container .filter-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-topic') === topic);
  });

  const filtered =
    topic === 'all' ? CURATED_VERSES : CURATED_VERSES.filter((v) => v.topic === topic);
  const label =
    topic === 'all'
      ? `Showing ${filtered.length} essential verses`
      : `Showing ${filtered.length} verses on ${topic}`;
  renderVerseCards(filtered, label);
}

// ============================================================================
// 9. SURAH READER & AUDIO RECITATION
// ============================================================================

function populateSurahSelector() {
  const selectEl = document.getElementById('surah-select');
  if (!selectEl) return;
  selectEl.innerHTML = '';

  SURAHS_CATALOG.forEach((s) => {
    const opt = document.createElement('option');
    opt.value = String(s.number);
    opt.textContent = `${s.number}. Surah ${s.name} (${s.arabicName} · ${s.englishName}) — ${s.ayahs} Ayahs`;
    if (s.number === Number(state.lastReadSurah)) {
      opt.selected = true;
    }
    selectEl.appendChild(opt);
  });
}

function renderChaptersDirectory() {
  const gridEl = document.getElementById('chapters-grid-container');
  const wrapperEl = document.getElementById('all-chapters-browser');
  const toggleBtn = document.getElementById('toggle-chapter-grid-btn');
  if (wrapperEl) {
    wrapperEl.classList.toggle('hidden', !showAllChaptersGrid);
  }
  if (toggleBtn) {
    toggleBtn.textContent = showAllChaptersGrid
      ? 'Hide 114 Chapters Grid'
      : 'Browse All 114 Chapters';
  }
  if (!gridEl) return;

  const q = chapterSearchQuery.trim().toLowerCase();
  const filtered = SURAHS_CATALOG.filter((s) => {
    if (activeChapterFilter === 'Meccan' && s.type !== 'Meccan') return false;
    if (activeChapterFilter === 'Medinan' && s.type !== 'Medinan') return false;
    if (activeChapterFilter === 'juz30' && s.number < 78) return false;
    if (!q) return true;
    return (
      String(s.number) === q ||
      s.name.toLowerCase().includes(q) ||
      s.englishName.toLowerCase().includes(q) ||
      (s.arabicName && s.arabicName.includes(q))
    );
  });

  gridEl.innerHTML = '';
  if (filtered.length === 0) {
    gridEl.innerHTML = `<p class="verse-translation-block">No chapters matched "${chapterSearchQuery}".</p>`;
    return;
  }

  filtered.forEach((s) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chapter-dir-item ${Number(state.lastReadSurah) === s.number ? 'active' : ''}`;
    btn.innerHTML = `
      <div class="chapter-dir-left">
        <span class="chapter-dir-num tabular-nums">${s.number}</span>
        <div class="chapter-dir-names">
          <span class="chapter-dir-title">${s.name}</span>
          <span class="chapter-dir-sub">${s.englishName} &middot; ${s.ayahs} Ayahs</span>
        </div>
      </div>
      <span class="chapter-dir-arabic" lang="ar" dir="rtl">${s.arabicName || ''}</span>
    `;
    btn.addEventListener('click', () => {
      loadSurahInReader(s.number);
    });
    gridEl.appendChild(btn);
  });
}

async function loadSurahInReader(surahNumber, targetAyahNumber = null) {
  const num = Math.min(114, Math.max(1, Number(surahNumber) || 1));
  state.lastReadSurah = num;
  saveState();

  const selectEl = document.getElementById('surah-select');
  if (selectEl) selectEl.value = String(num);
  renderChaptersDirectory();

  const catalogEntry = SURAHS_CATALOG.find((s) => s.number === num) || SURAHS_CATALOG[0];
  readerDisplayLimit = targetAyahNumber ? Math.max(50, Number(targetAyahNumber) + 10) : 50;

  // If already cached with all ayahs, render immediately
  if (surahCache[num]) {
    currentReaderSurahData = surahCache[num];
    renderReaderView(currentReaderSurahData, targetAyahNumber);
    return;
  }

  // If preloaded and already contains all ayahs of the Surah (e.g. 1, 94, 112)
  if (PRELOADED_SURAHS[num] && PRELOADED_SURAHS[num].ayahs.length >= catalogEntry.ayahs) {
    surahCache[num] = PRELOADED_SURAHS[num];
    currentReaderSurahData = PRELOADED_SURAHS[num];
    renderReaderView(currentReaderSurahData, targetAyahNumber);
    return;
  }

  const container = document.getElementById('reader-ayahs-container');
  if (container) {
    container.innerHTML = `<p class="verse-translation-block">Loading all ${catalogEntry.ayahs} ayahs of Surah ${catalogEntry.name} (${catalogEntry.arabicName}) with Waqf signs and Urdu verse numbers...</p>`;
  }

  try {
    const res = await fetch(
      `https://api.alquran.cloud/v1/surah/${num}/editions/quran-uthmani,en.transliteration,en.asad`
    );
    if (!res.ok) throw new Error('Failed to load Surah');
    const json = await res.json();
    const editions = json.data || [];
    const arEdition = editions[0];
    const trEdition = editions.length === 3 ? editions[1] : null;
    const enEdition = editions[editions.length - 1];

    if (arEdition && enEdition) {
      const ayahs = arEdition.ayahs.map((a, idx) => ({
        numberInSurah: a.numberInSurah,
        globalNumber: a.number,
        arabic: a.text,
        roman: trEdition?.ayahs?.[idx]?.text || arabicToRomanTransliteration(a.text),
        translation: enEdition.ayahs[idx]?.text || '',
      }));
      const fullSurah = {
        number: arEdition.number,
        name: catalogEntry.name || arEdition.englishName,
        arabicName: catalogEntry.arabicName || arEdition.name,
        englishName: catalogEntry.englishName || arEdition.englishNameTranslation,
        revelationType: arEdition.revelationType || catalogEntry.type,
        ayahs,
      };
      surahCache[num] = fullSurah;
      currentReaderSurahData = fullSurah;
      renderReaderView(currentReaderSurahData, targetAyahNumber);
      return;
    }
  } catch {
    currentReaderSurahData = PRELOADED_SURAHS[num] || PRELOADED_SURAHS[1];
    showToast(`Loaded offline sanctuary verses for Surah ${currentReaderSurahData.name}.`);
    renderReaderView(currentReaderSurahData, targetAyahNumber);
  }
}

function getActiveReciter() {
  const raw =
    state.selectedReciter ||
    '192/ar.abdurrahmaansudais|Sheikh Abdur-Rahman As-Sudais|As-Sudais';
  const [cdnPath, fullName, shortName] = raw.split('|');
  return {
    cdnPath: cdnPath || '192/ar.abdurrahmaansudais',
    fullName: fullName || 'Sheikh Abdur-Rahman As-Sudais',
    shortName: shortName || 'As-Sudais',
  };
}

function populateAyahJumpSelector(surahData, selectedAyah = 1) {
  const jumpSelect = document.getElementById('ayah-jump-select');
  if (!jumpSelect || !surahData?.ayahs) return;
  jumpSelect.innerHTML = '';
  surahData.ayahs.forEach((a) => {
    const opt = document.createElement('option');
    opt.value = String(a.numberInSurah);
    opt.textContent = `Ayah ${a.numberInSurah} (${toUrduDigits(a.numberInSurah)})`;
    if (a.numberInSurah === Number(selectedAyah)) {
      opt.selected = true;
    }
    jumpSelect.appendChild(opt);
  });
}

function renderReaderView(surahData, scrollToAyahNum = null) {
  const metaEl = document.getElementById('reader-surah-meta');
  const titleEl = document.getElementById('reader-surah-title');
  const bismillahEl = document.getElementById('reader-bismillah');
  const container = document.getElementById('reader-ayahs-container');
  const showingCountEl = document.getElementById('reader-showing-count');
  const loadMoreBtn = document.getElementById('load-more-ayahs-btn');
  const loadAllBtn = document.getElementById('load-all-ayahs-btn');
  const reciter = getActiveReciter();

  const totalAyahs = surahData.ayahs.length;
  const visibleAyahs = surahData.ayahs.slice(0, readerDisplayLimit);

  populateAyahJumpSelector(surahData, scrollToAyahNum || 1);

  if (metaEl) {
    metaEl.innerHTML = `Chapter ${surahData.number} of 114 <span class="meta-sep">&middot;</span> ${surahData.revelationType} <span class="meta-sep">&middot;</span> ${totalAyahs} Total Ayahs <span class="meta-sep">&middot;</span> Reciter: ${reciter.fullName}`;
  }
  if (titleEl) {
    titleEl.textContent = `Surah ${surahData.name} — ${surahData.englishName}`;
  }
  if (bismillahEl) {
    bismillahEl.classList.toggle('hidden', surahData.number === 1 || surahData.number === 9);
  }

  if (showingCountEl) {
    showingCountEl.textContent = `Showing ${visibleAyahs.length} of ${totalAyahs} Ayahs in Surah ${surahData.name}`;
  }
  const hasMore = visibleAyahs.length < totalAyahs;
  const paginationBar = document.getElementById('reader-pagination-bar');
  paginationBar?.classList.toggle('hidden', !hasMore);
  loadMoreBtn?.classList.toggle('hidden', !hasMore);
  loadAllBtn?.classList.toggle('hidden', !hasMore);

  if (!container) return;
  container.innerHTML = '';

  visibleAyahs.forEach((ayah, index) => {
    const refKey = `${surahData.number}:${ayah.numberInSurah}`;
    const isRead = state.readAyahKeys.includes(refKey);
    const saved = isBookmarked(refKey);
    const isLandmark = isSpiritualLandmarkAyah(refKey) || ayah.numberInSurah === 1;
    const isPlayingThisAyah =
      activePlayingSurahNumber === surahData.number &&
      activePlayingAyahNumber === ayah.numberInSurah &&
      currentAudio &&
      !currentAudio.paused;
    const romanText = getRomanTransliteration(ayah);

    const row = document.createElement('div');
    row.id = `reader-ayah-${ayah.numberInSurah}`;
    row.className = `reader-ayah-row ${isRead ? 'is-read' : ''} ${
      isLandmark ? 'spiritual-landmark-ayah' : ''
    } ${isPlayingThisAyah ? 'is-playing-ayah' : ''}`;
    row.innerHTML = `
      <div class="verse-item-header">
        <div class="verse-meta-line">
          <span class="verse-meta-strong tabular-nums">Ayah ${ayah.numberInSurah} (${refKey})</span>
          <span class="meta-sep" aria-hidden="true">&middot;</span>
          <span>Surah ${surahData.name}</span>
          ${
            isLandmark
              ? `<span class="meta-sep" aria-hidden="true">&middot;</span><span class="spiritual-landmark-badge">✦ Sacred Highlight</span>`
              : ''
          }
          <span class="playing-ayah-gold-badge ${
            isPlayingThisAyah ? '' : 'hidden'
          }" data-playing-badge="${ayah.numberInSurah}">🔊 Reciting Now</span>
        </div>
        <div class="verse-actions-bar">
          <button type="button" class="btn-text-action" data-reader-listen="${index}">
            ${isPlayingThisAyah ? 'Pause Recitation' : `Recite &middot; ${reciter.shortName}`}
          </button>
          <span class="meta-sep" aria-hidden="true">&middot;</span>
          <button type="button" class="btn-text-action" data-reader-read="${refKey}">
            ${isRead ? 'Completed ✓' : 'Mark Read (+1)'}
          </button>
          <span class="meta-sep" aria-hidden="true">&middot;</span>
          <button type="button" class="btn-text-control" data-reader-bookmark="${index}">
            ${saved ? 'Bookmarked' : 'Bookmark'}
          </button>
        </div>
      </div>
      <p class="verse-arabic-block" dir="rtl" lang="ar">${formatAyahWithWaqfAndNumber(
        ayah.arabic,
        ayah.numberInSurah
      )}</p>
      <p class="verse-roman-translit">${romanText}</p>
      <p class="verse-translation-block">${highlightSpiritualEnglish(
        ayah.translation
      )} ${formatUrduTranslationBadge(ayah.numberInSurah)}</p>
    `;

    row.querySelector(`[data-reader-listen="${index}"]`)?.addEventListener('click', () => {
      if (
        activePlayingSurahNumber === surahData.number &&
        activePlayingAyahNumber === ayah.numberInSurah &&
        currentAudio
      ) {
        if (currentAudio.paused) {
          currentAudio.play();
          highlightPlayingAyahInReader(surahData.number, ayah.numberInSurah, false);
        } else {
          currentAudio.pause();
          syncAutoPlayUIControls();
        }
        return;
      }
      startSurahAudioPlaylist(surahData, index);
    });

    row.querySelector(`[data-reader-read="${refKey}"]`)?.addEventListener('click', (e) => {
      if (!state.readAyahKeys.includes(refKey)) {
        state.readAyahKeys.push(refKey);
        row.classList.add('is-read');
        e.currentTarget.textContent = 'Completed ✓';
        state.lastReadRef = `${surahData.name} · ${refKey}`;
        state.lastReadSurah = surahData.number;
        logReadingProgress(1, 1);
        showToast(`Progress saved: ${surahData.name} ${refKey} (+1 verse).`);
      }
    });

    row.querySelector(`[data-reader-bookmark="${index}"]`)?.addEventListener('click', (e) => {
      toggleBookmark({
        ref: refKey,
        surahName: surahData.name,
        arabic: ayah.arabic,
        roman: romanText,
        translation: ayah.translation,
        title: surahData.englishName,
      });
      e.currentTarget.textContent = isBookmarked(refKey) ? 'Bookmarked' : 'Bookmark';
    });

    container.appendChild(row);
  });

  if (scrollToAyahNum) {
    const targetRow = document.getElementById(`reader-ayah-${scrollToAyahNum}`);
    targetRow?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  syncAutoPlayUIControls();
}

// ============================================================================
// 9B. QURANLY NIGHT RECITATION SCHEDULE & ROUTINE
// ============================================================================

function renderNightRecitation() {
  const timeInput = document.getElementById('night-schedule-time');
  const reminderBtn = document.getElementById('toggle-night-reminder-btn');
  const statusLabel = document.getElementById('night-schedule-status-label');
  const reciterCap = document.getElementById('night-reciter-caption');
  const progressText = document.getElementById('night-routine-progress-text');
  const gridEl = document.getElementById('night-routine-grid');
  const reciter = getActiveReciter();

  if (timeInput) timeInput.value = state.nightScheduleTime || '21:30';
  if (reminderBtn) {
    reminderBtn.textContent = state.nightReminderActive
      ? 'Night Schedule Active ✓'
      : 'Enable Night Schedule';
  }
  if (statusLabel) {
    statusLabel.textContent = state.nightReminderActive
      ? `Scheduled Night Recitation (${state.nightScheduleTime})`
      : 'Schedule Paused';
  }
  if (reciterCap) {
    reciterCap.textContent = `Audio Reciter: ${reciter.fullName}`;
  }

  const completedCount = NIGHT_RECITATION_ITEMS.filter((item) =>
    state.nightCompletedIds.includes(item.id)
  ).length;
  if (progressText) {
    progressText.textContent = `${completedCount} / ${NIGHT_RECITATION_ITEMS.length} Night Sunnahs Completed Tonight`;
  }

  if (!gridEl) return;
  gridEl.innerHTML = '';

  NIGHT_RECITATION_ITEMS.forEach((item) => {
    const isDone = state.nightCompletedIds.includes(item.id);
    const romanText = getRomanTransliteration(item);
    const card = document.createElement('article');
    card.className = `night-routine-card ${isDone ? 'is-completed' : ''}`;
    card.innerHTML = `
      <div>
        <div class="night-card-top">
          <span class="night-card-badge">${item.badge}</span>
          <span class="tabular-nums card-kicker">Surah ${item.surahNumber}</span>
        </div>
        <h4 class="night-card-title">${item.title}</h4>
        <p class="night-card-arabic" dir="rtl" lang="ar">${formatAyahWithWaqfAndNumber(
          item.arabicPreview,
          item.sampleAyahNum
        )}</p>
        <p class="verse-roman-translit">${romanText}</p>
        <p class="night-card-virtue">${item.virtue}</p>
      </div>
      <div class="night-card-footer">
        <div class="verse-actions-bar">
          <button type="button" class="btn-text-action" data-night-open="${item.id}">Read in Sanctuary</button>
          <span class="meta-sep" aria-hidden="true">&middot;</span>
          <button type="button" class="btn-text-action" data-night-listen="${item.id}">Recite Audio</button>
        </div>
        <button type="button" class="btn-secondary" data-night-toggle="${item.id}">
          ${isDone ? 'Completed Tonight ✓' : 'Mark Completed'}
        </button>
      </div>
    `;

    card.querySelector(`[data-night-open="${item.id}"]`)?.addEventListener('click', () => {
      document.getElementById('surah-reader')?.scrollIntoView({ behavior: 'smooth' });
      loadSurahInReader(item.surahNumber, item.startAyah);
      showToast(`Opened ${item.title} in Full Quran Reader.`);
    });

    card.querySelector(`[data-night-listen="${item.id}"]`)?.addEventListener('click', () => {
      const playlist = [];
      for (let g = item.globalStart; g <= item.globalEnd; g += 1) {
        const idx = g - item.globalStart + item.startAyah;
        playlist.push({
          title: `${item.title} · Ayah ${idx}`,
          globalNumber: g,
        });
      }
      currentAudioPlaylist = playlist;
      currentAudioIndex = 0;
      playCurrentAudioTrack();
      showToast(`Playing Night Recitation: ${item.title}`);
    });

    card.querySelector(`[data-night-toggle="${item.id}"]`)?.addEventListener('click', () => {
      if (state.nightCompletedIds.includes(item.id)) {
        state.nightCompletedIds = state.nightCompletedIds.filter((id) => id !== item.id);
        saveState();
        renderNightRecitation();
      } else {
        state.nightCompletedIds.push(item.id);
        logReadingProgress(item.versesCount, Math.max(3, Math.round(item.versesCount * 0.5)));
        saveState();
        renderNightRecitation();
        showToast(`Alhamdulillah — completed ${item.title} (+${item.versesCount} verses).`);
      }
    });

    gridEl.appendChild(card);
  });
}

function updateNightCountdown() {
  const countdownEl = document.getElementById('night-schedule-countdown');
  if (!countdownEl) return;

  const [hh, mm] = (state.nightScheduleTime || '21:30').split(':').map((n) => parseInt(n, 10));
  const now = new Date();
  const target = new Date(now);
  target.setHours(Number.isFinite(hh) ? hh : 21, Number.isFinite(mm) ? mm : 30, 0, 0);

  let diffSec = Math.floor((target.getTime() - now.getTime()) / 1000);
  // If within 45 minutes after scheduled time, show "Night Window Open Now"
  if (diffSec <= 0 && diffSec > -2700) {
    countdownEl.textContent = 'Night Window Open';
    return;
  }
  if (diffSec <= 0) {
    target.setDate(target.getDate() + 1);
    diffSec = Math.floor((target.getTime() - now.getTime()) / 1000);
  }
  countdownEl.textContent = `in ${formatCountdown(diffSec)}`;
}

function startFullNightRoutineAudio() {
  const playlist = [];
  NIGHT_RECITATION_ITEMS.forEach((item) => {
    for (let g = item.globalStart; g <= item.globalEnd; g += 1) {
      const ayahNum = g - item.globalStart + item.startAyah;
      playlist.push({
        title: `Night Wird: ${item.title} · Ayah ${ayahNum}`,
        globalNumber: g,
      });
    }
  });
  currentAudioPlaylist = playlist;
  currentAudioIndex = 0;
  playCurrentAudioTrack();
  showToast('Started complete Quranly Night Recitation audio playlist.');
}

// ============================================================================
// 10. AUDIO RECITATION ENGINE (Multi-Reciter Islamic Network CDN)
// ============================================================================

function syncAutoPlayUIControls() {
  const isPlayingThisSurah =
    Boolean(currentAudio && !currentAudio.paused) &&
    activePlayingSurahNumber === currentReaderSurahData?.number;
  const toolbarBtn = document.getElementById('surah-autoplay-btn');
  const toolbarLabel = document.getElementById('surah-autoplay-btn-label');
  const bannerBtn = document.getElementById('banner-autoplay-btn');
  const statusEl = document.getElementById('reader-autoplay-status');
  const autoScrollBtn = document.getElementById('toggle-autoscroll-gold-btn');
  const audioAutoPlayBtn = document.getElementById('audio-autoplay-toggle-btn');
  const progressBadge = document.getElementById('audio-playlist-progress');
  const reciter = getActiveReciter();

  if (toolbarBtn) {
    toolbarBtn.classList.toggle('is-playing', isPlayingThisSurah);
    toolbarBtn.setAttribute('aria-pressed', String(isPlayingThisSurah));
  }
  if (toolbarLabel) {
    toolbarLabel.textContent = isPlayingThisSurah
      ? `Pause Auto-Play (Ayah ${activePlayingAyahNumber || 1})`
      : 'Auto-Play Surah';
  }
  if (bannerBtn) {
    bannerBtn.innerHTML = isPlayingThisSurah
      ? `&#10074;&#10074; Pause Sequential Auto-Play (Ayah ${activePlayingAyahNumber || 1})`
      : `&#9654; Start Sequential Auto-Play`;
  }
  if (statusEl && currentReaderSurahData) {
    if (isPlayingThisSurah) {
      statusEl.textContent = `Reciting Surah ${currentReaderSurahData.name} · Ayah ${
        activePlayingAyahNumber || 1
      } of ${currentReaderSurahData.ayahs.length}`;
    } else if (
      activePlayingSurahNumber === currentReaderSurahData.number &&
      activePlayingAyahNumber
    ) {
      statusEl.textContent = `Paused at Ayah ${activePlayingAyahNumber} of ${currentReaderSurahData.ayahs.length}`;
    } else {
      statusEl.textContent = `Sequential verse-by-verse recitation (${currentReaderSurahData.ayahs.length} Ayahs)`;
    }
  }
  if (autoScrollBtn) {
    autoScrollBtn.textContent = state.autoScrollPlayingAyah
      ? 'Auto-Scroll & Gold Highlight: On'
      : 'Auto-Scroll: Off (Gold Highlight On)';
    autoScrollBtn.setAttribute('aria-pressed', String(Boolean(state.autoScrollPlayingAyah)));
  }
  if (audioAutoPlayBtn) {
    audioAutoPlayBtn.textContent = state.autoPlaySurahEnabled
      ? 'Auto-Play Next: On'
      : 'Auto-Play Next: Off';
    audioAutoPlayBtn.setAttribute('aria-pressed', String(Boolean(state.autoPlaySurahEnabled)));
  }
  if (progressBadge && currentAudioPlaylist.length > 0) {
    progressBadge.textContent = `Verse ${currentAudioIndex + 1} of ${currentAudioPlaylist.length}`;
  }

  // Update each visible row's Recite button label
  document.querySelectorAll('#reader-ayahs-container .reader-ayah-row').forEach((row) => {
    const idStr = row.id.replace('reader-ayah-', '');
    const ayahNum = Number(idStr);
    const isRowPlaying =
      isPlayingThisSurah && Number(activePlayingAyahNumber) === ayahNum;
    row.classList.toggle(
      'is-playing-ayah',
      activePlayingSurahNumber === currentReaderSurahData?.number &&
        Number(activePlayingAyahNumber) === ayahNum
    );
    const badge = row.querySelector(`[data-playing-badge="${ayahNum}"]`);
    if (badge) {
      badge.classList.toggle(
        'hidden',
        !(
          activePlayingSurahNumber === currentReaderSurahData?.number &&
          Number(activePlayingAyahNumber) === ayahNum
        )
      );
      badge.textContent = isRowPlaying ? '🔊 Reciting Now' : '⏸ Paused Here';
    }
    const listenBtn = row.querySelector('[data-reader-listen]');
    if (listenBtn) {
      listenBtn.textContent = isRowPlaying
        ? 'Pause Recitation'
        : `Recite · ${reciter.shortName}`;
    }
  });
}

function clearPlayingAyahHighlight() {
  activePlayingSurahNumber = null;
  activePlayingAyahNumber = null;
  document
    .querySelectorAll('#reader-ayahs-container .reader-ayah-row.is-playing-ayah')
    .forEach((row) => row.classList.remove('is-playing-ayah'));
  document
    .querySelectorAll('#reader-ayahs-container [data-playing-badge]')
    .forEach((b) => b.classList.add('hidden'));
  syncAutoPlayUIControls();
}

function highlightPlayingAyahInReader(surahNumber, ayahNumber, shouldScroll = true) {
  activePlayingSurahNumber = Number(surahNumber) || null;
  activePlayingAyahNumber = Number(ayahNumber) || null;

  if (
    currentReaderSurahData &&
    Number(currentReaderSurahData.number) === Number(surahNumber) &&
    Number(ayahNumber) > readerDisplayLimit
  ) {
    readerDisplayLimit = Math.min(
      currentReaderSurahData.ayahs.length,
      Number(ayahNumber) + 30
    );
    renderReaderView(currentReaderSurahData);
  }

  syncAutoPlayUIControls();

  if (
    currentReaderSurahData &&
    Number(currentReaderSurahData.number) === Number(surahNumber) &&
    ayahNumber
  ) {
    const jumpSelect = document.getElementById('ayah-jump-select');
    if (jumpSelect) jumpSelect.value = String(ayahNumber);

    if (shouldScroll && state.autoScrollPlayingAyah) {
      const targetRow = document.getElementById(`reader-ayah-${ayahNumber}`);
      targetRow?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
}

function toggleSurahAutoPlay() {
  if (!currentReaderSurahData || !currentReaderSurahData.ayahs?.length) return;

  // If already playing or paused on the current Surah, toggle play/pause
  if (
    currentAudio &&
    activePlayingSurahNumber === currentReaderSurahData.number &&
    currentAudioPlaylist.length > 0
  ) {
    const playPauseBtn = document.getElementById('audio-play-pause-btn');
    if (currentAudio.paused) {
      state.autoPlaySurahEnabled = true;
      saveState();
      currentAudio.play();
      if (playPauseBtn) playPauseBtn.textContent = 'Pause';
      syncAutoPlayUIControls();
      showToast(
        `Resumed sequential Auto-Play of Surah ${currentReaderSurahData.name} at Ayah ${activePlayingAyahNumber}.`
      );
    } else {
      currentAudio.pause();
      if (playPauseBtn) playPauseBtn.textContent = 'Play';
      syncAutoPlayUIControls();
      showToast(`Paused Auto-Play at Ayah ${activePlayingAyahNumber}.`);
    }
    return;
  }

  // Otherwise start sequential auto-play from the currently selected ayah in #ayah-jump-select (or Ayah 1)
  state.autoPlaySurahEnabled = true;
  saveState();
  const jumpSelect = document.getElementById('ayah-jump-select');
  const chosenAyah = Math.max(1, Number(jumpSelect?.value) || 1);
  const startIdx = Math.max(
    0,
    currentReaderSurahData.ayahs.findIndex((a) => a.numberInSurah === chosenAyah)
  );
  startSurahAudioPlaylist(currentReaderSurahData, startIdx);
  showToast(
    `Started sequential Auto-Play of Surah ${currentReaderSurahData.name} from Ayah ${
      startIdx + 1
    }.`
  );
}

function playSingleAyahAudio(verseObj) {
  const parts = String(verseObj.ref || '').split(':');
  const sNum = Number(verseObj.surahNumber || parts[0]) || null;
  const aNum = Number(verseObj.ayahNumber || parts[1]) || 1;
  currentAudioPlaylist = [
    {
      title: `Surah ${verseObj.surahName} · ${verseObj.ref}`,
      globalNumber: verseObj.globalAyah || 1,
      surahNumber: sNum,
      surahName: verseObj.surahName,
      ayahNumber: aNum,
    },
  ];
  currentAudioIndex = 0;
  playCurrentAudioTrack();
}

function startSurahAudioPlaylist(surahData, startIndex) {
  currentAudioPlaylist = surahData.ayahs.map((a) => ({
    title: `Surah ${surahData.name} · ${surahData.number}:${a.numberInSurah}`,
    globalNumber: a.globalNumber,
    surahNumber: surahData.number,
    surahName: surahData.name,
    ayahNumber: a.numberInSurah,
  }));
  currentAudioIndex = startIndex;
  playCurrentAudioTrack();
}

function playCurrentAudioTrack() {
  const track = currentAudioPlaylist[currentAudioIndex];
  if (!track) return;

  const reciter = getActiveReciter();
  const barEl = document.getElementById('audio-player-bar');
  const titleEl = document.getElementById('audio-track-title');
  const reciterEl = document.getElementById('audio-reciter-name');
  const playPauseBtn = document.getElementById('audio-play-pause-btn');

  if (barEl) barEl.classList.remove('hidden');
  if (titleEl) titleEl.textContent = track.title;
  if (reciterEl) reciterEl.textContent = reciter.fullName;

  if (currentAudio) {
    currentAudio.pause();
  }

  const audioUrl = `https://cdn.islamic.network/quran/audio/${reciter.cdnPath}/${track.globalNumber}.mp3`;
  currentAudio = new Audio(audioUrl);

  // Highlight the active verse in soft gold and scroll it into view as it starts
  if (track.surahNumber && track.ayahNumber) {
    highlightPlayingAyahInReader(track.surahNumber, track.ayahNumber, true);
  } else {
    syncAutoPlayUIControls();
  }

  currentAudio.addEventListener('ended', () => {
    // Log the just-recited verse as read in the Surah Reader
    if (track.surahNumber && track.ayahNumber) {
      const refKey = `${track.surahNumber}:${track.ayahNumber}`;
      if (!state.readAyahKeys.includes(refKey)) {
        state.readAyahKeys.push(refKey);
        state.lastReadRef = `${track.surahName || 'Surah'} · ${refKey}`;
        state.lastReadSurah = track.surahNumber;
        const rowEl = document.getElementById(`reader-ayah-${track.ayahNumber}`);
        if (rowEl && currentReaderSurahData?.number === track.surahNumber) {
          rowEl.classList.add('is-read');
          const readBtn = rowEl.querySelector(`[data-reader-read="${refKey}"]`);
          if (readBtn) readBtn.textContent = 'Completed ✓';
        }
        logReadingProgress(1, 1);
      }
    }

    // Sequential Auto-Play to the next verse
    if (state.autoPlaySurahEnabled && currentAudioIndex + 1 < currentAudioPlaylist.length) {
      currentAudioIndex += 1;
      playCurrentAudioTrack();
    } else {
      if (playPauseBtn) {
        playPauseBtn.textContent = 'Replay';
      }
      if (currentAudioIndex + 1 >= currentAudioPlaylist.length && currentAudioPlaylist.length > 1) {
        showToast(
          `Masha’Allah! Completed sequential recitation (${currentAudioPlaylist.length} verses).`
        );
      }
      syncAutoPlayUIControls();
    }
  });

  currentAudio
    .play()
    .then(() => {
      if (playPauseBtn) playPauseBtn.textContent = 'Pause';
      syncAutoPlayUIControls();
    })
    .catch(() => {
      if (playPauseBtn) playPauseBtn.textContent = 'Play';
      syncAutoPlayUIControls();
      showToast(`Reciting ${track.title} (${reciter.fullName}).`);
    });
}

// ============================================================================
// 11. SAVED BOOKMARKS & REFLECTIONS
// ============================================================================

function renderBookmarks() {
  const container = document.getElementById('bookmarks-container');
  if (!container) return;

  if (state.bookmarks.length === 0) {
    container.innerHTML = `
      <div class="surface-card">
        <p class="verse-translation-block">
          Your personal sanctuary is currently empty. Bookmark any verse in the Search or Surah Reader sections to keep it here for daily reflection.
        </p>
      </div>
    `;
    return;
  }

  container.innerHTML = '';
  state.bookmarks.forEach((bm) => {
    const romanText = getRomanTransliteration(bm);
    const card = document.createElement('article');
    card.className = 'surface-card spiritual-landmark-ayah';
    card.innerHTML = `
      <div class="verse-item-header">
        <div class="verse-meta-line">
          <span class="verse-meta-strong">${bm.surahName}</span>
          <span class="meta-sep" aria-hidden="true">&middot;</span>
          <span class="tabular-nums">${bm.ref}</span>
          <span class="meta-sep" aria-hidden="true">&middot;</span>
          <span>${bm.savedAt || 'Saved'}</span>
        </div>
        <button type="button" class="btn-text-control" data-remove-bm="${bm.id}">Remove</button>
      </div>
      <p class="arabic-display-sm" dir="rtl" lang="ar">${formatAyahWithWaqfAndNumber(
        bm.arabic,
        bm.ref
      )}</p>
      <p class="verse-roman-translit">${romanText}</p>
      <p class="verse-translation-block">"${highlightSpiritualEnglish(
        bm.translation
      )}" ${formatUrduTranslationBadge(bm.ref)}</p>
      ${
        bm.note
          ? `<div class="card-kicker"><span>Personal Tadabbur</span><span class="meta-sep">&middot;</span><span>${bm.note}</span></div>`
          : ''
      }
    `;

    card.querySelector(`[data-remove-bm="${bm.id}"]`)?.addEventListener('click', () => {
      state.bookmarks = state.bookmarks.filter((item) => item.id !== bm.id);
      saveState();
      renderBookmarks();
      filterByTopic(activeTopic);
      showToast('Removed entry from Saved Verses.');
    });

    container.appendChild(card);
  });
}

// ============================================================================
// 12. EVENT WIRING & INITIALIZATION
// ============================================================================

function initEventListeners() {
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      document.querySelectorAll('.nav-link').forEach((l) => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
  });

  document.getElementById('toggle-waqf-hints-btn')?.addEventListener('click', () => {
    state.showWaqfEnglishHints = !state.showWaqfEnglishHints;
    saveState();
    applyWaqfHintsToggle();
  });

  // Modal Open / Close
  const modalBackdrop = document.getElementById('reading-modal-backdrop');
  const openModal = () => {
    const goalInput = document.getElementById('daily-goal-input');
    if (goalInput) goalInput.value = String(state.dailyGoalVerses);
    modalBackdrop?.classList.remove('hidden');
  };
  const closeModal = () => {
    modalBackdrop?.classList.add('hidden');
  };

  document.getElementById('open-log-modal-btn')?.addEventListener('click', openModal);
  document.getElementById('goal-settings-btn')?.addEventListener('click', openModal);
  document.getElementById('add-reflection-btn')?.addEventListener('click', openModal);
  document.getElementById('close-modal-btn')?.addEventListener('click', closeModal);
  document.getElementById('cancel-modal-btn')?.addEventListener('click', closeModal);

  document.getElementById('log-reading-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const versesVal = parseInt(document.getElementById('verses-logged-input')?.value || '10', 10);
    const minsVal = parseInt(document.getElementById('minutes-logged-input')?.value || '15', 10);
    const goalVal = parseInt(document.getElementById('daily-goal-input')?.value || '20', 10);
    const noteVal = document.getElementById('reflection-note-input')?.value || '';

    state.dailyGoalVerses = Math.max(5, goalVal);
    logReadingProgress(versesVal, minsVal, noteVal);

    const noteInput = document.getElementById('reflection-note-input');
    if (noteInput) noteInput.value = '';
    closeModal();
    showToast(`Logged ${versesVal} verses and ${minsVal} minutes of reflection.`);
  });

  document.getElementById('quick-add-verses-btn')?.addEventListener('click', () => {
    logReadingProgress(5, 5);
    showToast('Added +5 verses to today’s reading habit.');
  });

  document.getElementById('continue-reading-btn')?.addEventListener('click', () => {
    const readerEl = document.getElementById('surah-reader');
    readerEl?.scrollIntoView({ behavior: 'smooth' });
    loadSurahInReader(state.lastReadSurah);
  });

  document.getElementById('cycle-daily-ayah-btn')?.addEventListener('click', () => {
    dailyReflectionIndex = (dailyReflectionIndex + 1) % CURATED_VERSES.length;
    renderHeroDailyVerse();
  });

  document.getElementById('save-daily-ayah-btn')?.addEventListener('click', () => {
    const v = CURATED_VERSES[dailyReflectionIndex];
    toggleBookmark(v);
  });

  // Tasbih Controls
  const tasbihSelect = document.getElementById('tasbih-preset-select');
  tasbihSelect?.addEventListener('change', () => {
    const chosen = TASBIH_PRESETS.find((p) => p.id === tasbihSelect.value);
    if (chosen) {
      state.tasbihPresetId = chosen.id;
      state.tasbihTarget = chosen.defaultTarget;
      state.tasbihCurrentCount = 0;
      state.tasbihRound = 1;
      saveState();
      renderTasbihCounter();
    }
  });

  document.querySelectorAll('#tasbih-target-buttons .filter-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetVal = parseInt(btn.getAttribute('data-tasbih-target') || '33', 10);
      state.tasbihTarget = targetVal;
      state.tasbihCurrentCount = 0;
      saveState();
      renderTasbihCounter();
    });
  });

  const switchNextTasbihPhrase = () => {
    const idx = TASBIH_PRESETS.findIndex((p) => p.id === state.tasbihPresetId);
    const next = TASBIH_PRESETS[(idx + 1) % TASBIH_PRESETS.length];
    state.tasbihPresetId = next.id;
    state.tasbihTarget = next.defaultTarget;
    state.tasbihCurrentCount = 0;
    state.tasbihRound = 1;
    if (tasbihSelect) tasbihSelect.value = next.id;
    saveState();
    renderTasbihCounter();
    showToast(`Switched Dhikr Option to ${next.translit}.`);
  };

  const tasbihCircleEl = document.getElementById('tasbih-circle-counter');
  tasbihCircleEl?.addEventListener('click', (e) => {
    if (e.target.closest?.('#tasbih-circle-dhikr-option')) return;
    incrementTasbih();
  });
  tasbihCircleEl?.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      if (e.target.closest?.('#tasbih-circle-dhikr-option')) return;
      e.preventDefault();
      incrementTasbih();
    }
  });

  document.getElementById('tasbih-circle-dhikr-option')?.addEventListener('click', (e) => {
    e.stopPropagation();
    switchNextTasbihPhrase();
  });

  document.getElementById('tasbih-next-phrase-btn')?.addEventListener('click', () => {
    switchNextTasbihPhrase();
  });

  document.getElementById('tasbih-reset-btn')?.addEventListener('click', () => {
    state.tasbihCurrentCount = 0;
    state.tasbihRound = 1;
    saveState();
    renderTasbihCounter();
    showToast('Tasbih counter reset to 0.');
  });

  // Daily Adhkar Controls
  document.querySelectorAll('#adhkar-category-tabs .filter-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeAdhkarCategory = btn.getAttribute('data-adhkar-cat') || 'morning';
      saveState();
      renderDailyAdhkar();
    });
  });

  document.getElementById('reset-adhkar-btn')?.addEventListener('click', () => {
    state.adhkarCounts = {};
    saveState();
    renderDailyAdhkar();
    showToast('Reset daily Adhkar repetition counts.');
  });

  // Prayer City & Calculation Method Selectors
  const citySelect = document.getElementById('city-select');
  if (citySelect) {
    citySelect.value = state.selectedCity;
    citySelect.addEventListener('change', () => {
      state.selectedCity = citySelect.value;
      saveState();
      fetchPrayerTimesForSelection();
    });
  }

  const methodSelect = document.getElementById('method-select');
  if (methodSelect) {
    methodSelect.value = state.calculationMethod;
    methodSelect.addEventListener('change', () => {
      state.calculationMethod = methodSelect.value;
      saveState();
      fetchPrayerTimesForSelection();
    });
  }

  document.getElementById('detect-gps-btn')?.addEventListener('click', () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by this browser.');
      return;
    }
    showToast('Detecting your coordinates for prayer timings...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lng = pos.coords.longitude.toFixed(4);
        state.selectedCity = `My Location,GPS Coordinates,${lat},${lng}`;
        saveState();
        fetchPrayerTimesForSelection();
        showToast(`Updated prayer timings for your GPS coordinates (${lat}, ${lng}).`);
      },
      () => {
        showToast('Location permission declined. Using selected city timings.');
      }
    );
  });

  document.getElementById('mark-all-prayers-btn')?.addEventListener('click', () => {
    ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].forEach((k) => {
      state.prayersCompletedToday[k] = true;
    });
    saveState();
    renderPrayerCardsAndHero();
    showToast('Alhamdulillah — all 5 obligatory prayers logged for today.');
  });

  // 5-Minute Pre-Salah Browser Notification Opt-In & Controls
  document.getElementById('toggle-prayer-alerts-btn')?.addEventListener('click', () => {
    handlePrayerAlertOptInToggle();
  });

  document.getElementById('hero-prayer-alert-toggle')?.addEventListener('click', () => {
    handlePrayerAlertOptInToggle();
  });

  document.getElementById('test-prayer-alert-btn')?.addEventListener('click', () => {
    if (!state.prayerAlertsEnabled) {
      showToast('Please opt in to 5-Min Prayer Alerts first.');
      return;
    }
    const nextInfo = getNextPrayerInfo();
    dispatchSubtlePrayerNotification(nextInfo.key, nextInfo.time, true);
  });

  document.getElementById('dismiss-prayer-alert-btn')?.addEventListener('click', () => {
    document.getElementById('prayer-pre-alert-banner')?.classList.add('hidden');
  });

  // Verse Search Form & Input
  const searchForm = document.getElementById('verse-search-form');
  const searchInput = document.getElementById('verse-search-input');
  const clearSearchBtn = document.getElementById('clear-search-btn');

  searchForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    executeVerseSearch(searchInput?.value || '');
  });

  searchInput?.addEventListener('input', () => {
    const val = searchInput.value;
    clearSearchBtn?.classList.toggle('hidden', val.length === 0);
    if (val.trim().length === 0) {
      filterByTopic(activeTopic);
    }
  });

  clearSearchBtn?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    clearSearchBtn.classList.add('hidden');
    filterByTopic(activeTopic);
  });

  document.querySelectorAll('#topic-buttons-container .filter-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      clearSearchBtn?.classList.add('hidden');
      const topic = btn.getAttribute('data-topic') || 'all';
      filterByTopic(topic);
    });
  });

  // Surah Reader & All 114 Chapters Controls
  const surahSelect = document.getElementById('surah-select');
  surahSelect?.addEventListener('change', () => {
    loadSurahInReader(Number(surahSelect.value));
  });

  const ayahJumpSelect = document.getElementById('ayah-jump-select');
  ayahJumpSelect?.addEventListener('change', () => {
    const ayahNum = Number(ayahJumpSelect.value) || 1;
    if (ayahNum > readerDisplayLimit) {
      readerDisplayLimit = ayahNum + 20;
      renderReaderView(currentReaderSurahData, ayahNum);
    } else {
      const targetRow = document.getElementById(`reader-ayah-${ayahNum}`);
      targetRow?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  document.getElementById('toggle-chapter-grid-btn')?.addEventListener('click', () => {
    showAllChaptersGrid = !showAllChaptersGrid;
    renderChaptersDirectory();
  });

  document.querySelectorAll('#chapter-filter-tabs .filter-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document
        .querySelectorAll('#chapter-filter-tabs .filter-tab')
        .forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeChapterFilter =
        btn.getAttribute('data-ch-filter') || btn.getAttribute('data-chapter-filter') || 'all';
      renderChaptersDirectory();
    });
  });

  const chapterSearchInput = document.getElementById('chapter-search-input');
  chapterSearchInput?.addEventListener('input', () => {
    chapterSearchQuery = chapterSearchInput.value || '';
    renderChaptersDirectory();
  });

  document.getElementById('load-more-ayahs-btn')?.addEventListener('click', () => {
    readerDisplayLimit += 50;
    renderReaderView(currentReaderSurahData);
  });

  document.getElementById('load-all-ayahs-btn')?.addEventListener('click', () => {
    readerDisplayLimit = currentReaderSurahData?.ayahs?.length || 300;
    renderReaderView(currentReaderSurahData);
    showToast(`Loaded all ${readerDisplayLimit} ayahs of Surah ${currentReaderSurahData.name}.`);
  });

  // Night Recitation Schedule Controls
  const nightTimeInput = document.getElementById('night-schedule-time');
  nightTimeInput?.addEventListener('change', () => {
    state.nightScheduleTime = nightTimeInput.value || '21:30';
    saveState();
    renderNightRecitation();
    updateNightCountdown();
    showToast(`Night Recitation scheduled for ${state.nightScheduleTime} daily.`);
  });

  document.getElementById('toggle-night-reminder-btn')?.addEventListener('click', () => {
    state.nightReminderActive = !state.nightReminderActive;
    saveState();
    renderNightRecitation();
    updateNightCountdown();
    showToast(
      state.nightReminderActive
        ? `Night Recitation Schedule enabled for ${state.nightScheduleTime}.`
        : 'Night Recitation Schedule paused.'
    );
  });

  document.getElementById('play-night-routine-btn')?.addEventListener('click', () => {
    startFullNightRoutineAudio();
  });

  const reciterSelect = document.getElementById('reciter-select');
  if (reciterSelect) {
    reciterSelect.value = state.selectedReciter;
    reciterSelect.addEventListener('change', () => {
      state.selectedReciter = reciterSelect.value;
      saveState();
      const reciter = getActiveReciter();
      renderReaderView(currentReaderSurahData);
      renderNightRecitation();
      showToast(`Changed Reciter to ${reciter.fullName}.`);
      if (currentAudio && !currentAudio.paused) {
        playCurrentAudioTrack();
      } else {
        const reciterEl = document.getElementById('audio-reciter-name');
        if (reciterEl) reciterEl.textContent = reciter.fullName;
      }
    });
  }

  document.querySelectorAll('[data-fontsize]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const size = btn.getAttribute('data-fontsize');
      if (size && FONT_SIZE_CONFIG[size]) {
        state.arabicFontSize = size;
        saveState();
        applyArabicFontSize();
        showToast(`Font size adjusted to ${FONT_SIZE_CONFIG[size].percent}.`);
      }
    });
  });

  // Top Utility Font Size Stepper (- / +)
  document.getElementById('font-size-decrease-btn')?.addEventListener('click', () => {
    const curIdx = Math.max(0, FONT_SIZE_ORDER.indexOf(state.arabicFontSize));
    const nextKey = FONT_SIZE_ORDER[Math.max(0, curIdx - 1)];
    state.arabicFontSize = nextKey;
    saveState();
    applyArabicFontSize();
    showToast(`Font size decreased to ${FONT_SIZE_CONFIG[nextKey].percent}.`);
  });

  document.getElementById('font-size-increase-btn')?.addEventListener('click', () => {
    const curIdx = Math.max(0, FONT_SIZE_ORDER.indexOf(state.arabicFontSize));
    const nextKey = FONT_SIZE_ORDER[Math.min(FONT_SIZE_ORDER.length - 1, curIdx + 1)];
    state.arabicFontSize = nextKey;
    saveState();
    applyArabicFontSize();
    showToast(`Font size increased to ${FONT_SIZE_CONFIG[nextKey].percent}.`);
  });

  // Color Theme Swatches & Dropdown
  document.querySelectorAll('[data-color-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosenTheme = btn.getAttribute('data-color-theme');
      if (chosenTheme && COLOR_THEME_NAMES[chosenTheme]) {
        state.colorTheme = chosenTheme;
        saveState();
        applyTheme();
        showToast(`Theme changed to ${COLOR_THEME_NAMES[chosenTheme]}.`);
      }
    });
  });

  const colorThemeSelect = document.getElementById('color-theme-select');
  colorThemeSelect?.addEventListener('change', () => {
    const chosenTheme = colorThemeSelect.value;
    if (chosenTheme && COLOR_THEME_NAMES[chosenTheme]) {
      state.colorTheme = chosenTheme;
      saveState();
      applyTheme();
      showToast(`Theme changed to ${COLOR_THEME_NAMES[chosenTheme]}.`);
    }
  });

  // Arabic Font Style Selectors (Utility Ribbon & Surah Reader)
  const setArabicFont = (styleKey) => {
    if (!ARABIC_FONT_STYLES[styleKey]) return;
    state.arabicFontStyle = styleKey;
    saveState();
    applyArabicFontStyle();
    showToast(`Arabic script changed to ${ARABIC_FONT_STYLES[styleKey].label}.`);
  };

  const topArabicFontSelect = document.getElementById('arabic-font-select');
  topArabicFontSelect?.addEventListener('change', () => {
    setArabicFont(topArabicFontSelect.value);
  });

  const readerArabicFontSelect = document.getElementById('reader-arabic-font-select');
  readerArabicFontSelect?.addEventListener('change', () => {
    setArabicFont(readerArabicFontSelect.value);
  });

  document.getElementById('complete-surah-session-btn')?.addEventListener('click', () => {
    const count = currentReaderSurahData?.ayahs?.length || 7;
    state.lastReadRef = `${currentReaderSurahData.name} · Completed`;
    logReadingProgress(count, Math.max(5, Math.round(count * 1.2)));
    showToast(`Completed Surah ${currentReaderSurahData.name} (+${count} verses logged).`);
  });

  // Surah Reader Sequential Auto-Play & Soft Gold Highlight Controls
  document.getElementById('surah-autoplay-btn')?.addEventListener('click', () => {
    toggleSurahAutoPlay();
  });

  document.getElementById('banner-autoplay-btn')?.addEventListener('click', () => {
    toggleSurahAutoPlay();
  });

  document.getElementById('toggle-autoscroll-gold-btn')?.addEventListener('click', () => {
    state.autoScrollPlayingAyah = !state.autoScrollPlayingAyah;
    saveState();
    syncAutoPlayUIControls();
    showToast(
      state.autoScrollPlayingAyah
        ? 'Auto-Scroll & Soft Gold Verse Highlighting enabled.'
        : 'Auto-Scroll paused (Soft Gold Verse Highlighting remains active).'
    );
  });

  document.getElementById('audio-autoplay-toggle-btn')?.addEventListener('click', () => {
    state.autoPlaySurahEnabled = !state.autoPlaySurahEnabled;
    saveState();
    syncAutoPlayUIControls();
    showToast(
      state.autoPlaySurahEnabled
        ? 'Sequential Auto-Play of next verse enabled.'
        : 'Sequential Auto-Play paused after current verse.'
    );
  });

  // Audio Player Bar Controls
  document.getElementById('audio-play-pause-btn')?.addEventListener('click', (e) => {
    if (!currentAudio) return;
    if (currentAudio.paused) {
      currentAudio.play();
      e.currentTarget.textContent = 'Pause';
    } else {
      currentAudio.pause();
      e.currentTarget.textContent = 'Play';
    }
    syncAutoPlayUIControls();
  });

  document.getElementById('audio-prev-btn')?.addEventListener('click', () => {
    if (currentAudioIndex > 0) {
      currentAudioIndex -= 1;
      playCurrentAudioTrack();
    }
  });

  document.getElementById('audio-next-btn')?.addEventListener('click', () => {
    if (currentAudioIndex + 1 < currentAudioPlaylist.length) {
      currentAudioIndex += 1;
      playCurrentAudioTrack();
    }
  });

  document.getElementById('audio-close-btn')?.addEventListener('click', () => {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
    clearPlayingAyahHighlight();
    document.getElementById('audio-player-bar')?.classList.add('hidden');
  });

  // Allow clicking/tapping any small Waqf symbol or Urdu verse medallion to view its meaning
  document.addEventListener('click', (e) => {
    const badgeEl = e.target.closest?.('.ayah-waqf-inline, .ayah-end-marker');
    if (badgeEl) {
      const tip = badgeEl.getAttribute('title');
      if (tip) showToast(tip);
    }
  });

  // Responsively re-render the D3 weekly consistency bar chart on window resize
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      renderWeeklyD3BarChart();
    }, 150);
  });
}

function initApp() {
  applyTheme();
  applyArabicFontStyle();
  applyWaqfHintsToggle();
  applyArabicFontSize();
  populateSurahSelector();
  renderChaptersDirectory();
  populateTasbihPresets();
  renderHabitDashboard();
  renderTasbihCounter();
  renderDailyAdhkar();
  renderNightRecitation();
  updateNightCountdown();
  fetchPrayerTimesForSelection();
  filterByTopic('all');
  loadSurahInReader(state.lastReadSurah);
  renderBookmarks();
  initEventListeners();

  setInterval(() => {
    resetDailyStateIfNeeded();
    const nextInfo = getNextPrayerInfo();
    const heroCountdown = document.getElementById('hero-prayer-countdown');
    if (heroCountdown) {
      heroCountdown.textContent = nextInfo.key === 'Unavailable' ? 'Prayer times unavailable — check your connection' : formatCountdown(nextInfo.diffSeconds);
    }
    checkUpcomingPrayerNotification();
    updateNightCountdown();
  }, 1000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
