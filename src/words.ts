// Tulisan per bahasa: [lucu, cantik]. Bahasa tiap negara ditentukan otomatis
// dari kode negaranya. Bahasa yang ga ada di daftar ini pakai bahasa Inggris.

// Dipakai untuk Indonesia dan laut.
const HOME = ['Opi Comel'];

const byLanguage: Record<string, string[]> = {
  id: HOME,
  ms: ['Opi Comel', 'Opi Cantik'], // di Melayu, "cute" memang "comel"
  en: ['Cute Opi', 'Pretty Opi', 'Adorable Opi', 'Lovely Opi'],
  es: ['Opi linda', 'Opi bonita', 'Opi preciosa', 'Opi adorable'],
  pt: ['Opi fofa', 'Opi linda', 'Opi bonita'],
  fr: ['Opi mignonne', 'Opi jolie'],
  de: ['Opi ist süß', 'Opi ist hübsch'],
  it: ['Opi carina', 'Opi bella'],
  nl: ['Opi is schattig', 'Opi is mooi'],
  ca: ['Opi bufona', 'Opi bonica'],
  ht: ['Opi bèl'],
  ru: ['Opi милая', 'Opi красивая', 'Opi прелестная', 'Opi очаровательная'],
  uk: ['Opi мила', 'Opi красива'],
  be: ['Opi мілая', 'Opi прыгожая'],
  pl: ['Opi urocza', 'Opi śliczna'],
  cs: ['Roztomilá Opi', 'Krásná Opi'],
  sk: ['Roztomilá Opi', 'Krásna Opi'],
  hu: ['Cuki Opi', 'Szép Opi'],
  ro: ['Opi drăguță', 'Opi frumoasă'],
  bg: ['Opi е сладка', 'Opi е красива'],
  sr: ['Opi је слатка', 'Opi је лепа'],
  hr: ['Opi je slatka', 'Opi je lijepa'],
  bs: ['Opi je slatka', 'Opi je lijepa'],
  sl: ['Opi je srčkana', 'Opi je lepa'],
  mk: ['Opi е слатка', 'Opi е убава'],
  sq: ['Opi e ëmbël', 'Opi e bukur'],
  el: ['Η Opi είναι γλυκιά', 'Η Opi είναι όμορφη'],
  tr: ['Sevimli Opi', 'Güzel Opi'],
  az: ['Sevimli Opi', 'Gözəl Opi'],
  uz: ['Yoqimtoy Opi', 'Go‘zal Opi'],
  kk: ['Сүйкімді Opi', 'Әдемі Opi'],
  ky: ['Сүйкүмдүү Opi', 'Сулуу Opi'],
  tk: ['Söýkümli Opi', 'Owadan Opi'],
  tg: ['Opi ширин', 'Opi зебо'],
  mn: ['Хөөрхөн Opi', 'Үзэсгэлэнтэй Opi'],
  da: ['Opi er sød', 'Opi er smuk'],
  nb: ['Opi er søt', 'Opi er vakker'],
  no: ['Opi er søt', 'Opi er vakker'],
  sv: ['Opi är söt', 'Opi är vacker'],
  fi: ['Opi on söpö', 'Opi on kaunis'],
  is: ['Opi er sæt', 'Opi er falleg'],
  et: ['Opi on armas', 'Opi on ilus'],
  lv: ['Opi ir mīļa', 'Opi ir skaista'],
  lt: ['Opi miela', 'Opi graži'],
  mt: ['Opi ħelwa', 'Opi sabiħa'],
  ar: ['Opi لطيفة', 'Opi جميلة', 'Opi حلوة'],
  he: ['Opi חמודה', 'Opi יפה'],
  fa: ['Opi بامزه', 'Opi زیبا'],
  ur: ['پیاری Opi', 'خوبصورت Opi'],
  hi: ['प्यारी Opi', 'सुंदर Opi', 'ख़ूबसूरत Opi'],
  bn: ['মিষ্টি Opi', 'সুন্দরী Opi'],
  ne: ['प्यारी Opi', 'राम्री Opi'],
  si: ['හුරතල් Opi', 'ලස්සන Opi'],
  th: ['Opi น่ารัก', 'Opi สวย'],
  lo: ['Opi ໜ້າຮັກ', 'Opi ງາມ'],
  km: ['Opi គួរឱ្យស្រលាញ់', 'Opi ស្អាត'],
  my: ['Opi ချစ်စရာလေး', 'Opi လှတယ်'],
  vi: ['Opi dễ thương', 'Opi xinh đẹp'],
  fil: ['Cute si Opi', 'Maganda si Opi'],
  zh: ['Opi 好可爱', 'Opi 好漂亮', 'Opi 真美', 'Opi 萌萌哒'],
  'zh-Hant': ['Opi 好可愛', 'Opi 好漂亮', 'Opi 真美'],
  ja: ['Opi かわいい', 'Opi きれい', 'Opi 美しい'],
  ko: ['귀여운 Opi', '예쁜 Opi'],
  ka: ['საყვარელი Opi', 'ლამაზი Opi'],
  hy: ['Սիրուն Opi', 'Գեղեցիկ Opi'],
  am: ['ቆንጆ Opi'],
  sw: ['Opi anapendeza', 'Opi ni mrembo'],
  rw: ['Opi ni mwiza'],
  so: ['Opi waa qurux badan'],
  mg: ['Tsara tarehy i Opi'],

  // Bahasa daerah di negara besar
  yue: ['Opi 好得意', 'Opi 好靓'],
  'yue-Hant': ['Opi 好得意', 'Opi 好靚'],
  ug: ['ئوماق Opi', 'چىرايلىق Opi'],
  bo: ['Opi སྙིང་རྗེ་མོ'],
  tt: ['Сөйкемле Opi', 'Матур Opi'],
  ba: ['Һөйкөмлө Opi', 'Матур Opi'],
  cv: ['Хитре Opi'],
  ce: ['Хаза Opi'],
  sah: ['Кэрэ Opi'],
  ta: ['அழகான Opi', 'Opi அழகு'],
  te: ['అందమైన Opi', 'ముద్దుల Opi'],
  kn: ['ಸುಂದರ Opi', 'ಮುದ್ದು Opi'],
  ml: ['സുന്ദരി Opi', 'ഓമന Opi'],
  mr: ['गोड Opi', 'सुंदर Opi'],
  gu: ['સુંદર Opi', 'વહાલી Opi'],
  pa: ['ਸੋਹਣੀ Opi', 'ਪਿਆਰੀ Opi'],
  or: ['ସୁନ୍ଦର Opi'],
  as: ['ধুনীয়া Opi', 'মৰমী Opi'],
  ps: ['ښکلې Opi'],
  ku: ['Opi xweşik'],
  ckb: ['Opi جوانە'],
  eu: ['Opi polita'],
  gl: ['Opi fermosa', 'Opi xeitosa'],
  cy: ['Opi ddel', 'Opi bert'],
  gd: ['Opi bhòidheach'],
  ha: ['Opi kyakkyawa'],
  yo: ['Opi rẹwà'],
  ig: ['Opi mara mma'],
  zu: ['Opi muhle'],
  xh: ['Opi mhle'],
  af: ['Opi is oulik', 'Opi is mooi'],
  haw: ['Opi nani'],
  mi: ['Opi ātaahua'],
  qu: ['Sumaq Opi'],
  gn: ['Opi porã'],
  om: ['Opi bareedduu'],
  ceb: ['Gwapa si Opi'],

  // Negara yang sebelumnya masih fallback ke Inggris
  ti: ['ጽብቕቲ Opi'],
  sn: ['Opi akanaka'],
  sm: ['Opi aulelei'],
  to: ['Opi fakaʻofoʻofa'],
  wo: ['Opi dafa rafet'],
  tpi: ['Opi i naispela'],
  pap: ['Opi ta bunita'],
  fo: ['Opi er vøkur'],
  st: ['Opi o motle'],
  rn: ['Opi ni mwiza'],
  dv: ['Opi ރީތި'],
  ak: ['Opi ho yɛ fɛ'],
};

// Daerah dengan bahasa sendiri, per negara. Tiap titik: [lat, lon, inner, outer]
// dalam derajat. Di dalam `inner` pakai bahasa daerah, antara `inner` dan `outer`
// campur dengan bahasa utama negaranya. Cuma berlaku di dalam negara itu.
type Region = { lang: string; at: [number, number, number, number][] };

const regions: Record<string, Region[]> = {
  IN: [
    { lang: 'ta', at: [[11.2, 78.8, 2.5, 3.4]] },
    { lang: 'te', at: [[16.8, 79.3, 2.3, 3.3]] },
    { lang: 'kn', at: [[13.8, 76.5, 2, 2.9]] },
    { lang: 'ml', at: [[10.2, 76.4, 1, 1.7]] },
    { lang: 'mr', at: [[19.3, 75.5, 2.5, 3.5]] },
    { lang: 'gu', at: [[22.8, 71.5, 2, 3]] },
    { lang: 'pa', at: [[31, 75.3, 1.3, 2.2]] },
    { lang: 'bn', at: [[23.5, 87.8, 1.6, 2.6]] },
    { lang: 'or', at: [[20.5, 84.3, 1.6, 2.5]] },
    { lang: 'as', at: [[26.3, 92.5, 1.7, 2.7]] },
  ],
  CN: [
    { lang: 'yue', at: [[23.2, 112.5, 2.8, 4.5], [23.5, 108.5, 1.5, 2.8]] },
    { lang: 'ug', at: [[41, 83, 6, 9], [39, 77, 3, 5], [44, 86, 3, 5]] },
    { lang: 'bo', at: [[31, 88, 5.5, 8], [30, 95, 3, 5], [35, 97, 2.5, 4.5]] },
  ],
  RU: [
    { lang: 'tt', at: [[55.4, 50.5, 2.2, 3.6]] },
    { lang: 'ba', at: [[54, 56.8, 2, 3.3]] },
    { lang: 'cv', at: [[55.5, 47.2, 0.9, 1.6]] },
    { lang: 'ce', at: [[43.3, 45.7, 1.2, 2]] },
    { lang: 'sah', at: [[65, 128, 10, 15]] },
  ],
  US: [
    { lang: 'es', at: [[31.5, -101, 0, 8], [34, -112, 0, 7], [26.5, -81, 0, 3]] },
    { lang: 'haw', at: [[20.5, -157, 4, 5]] },
  ],
  CA: [{ lang: 'fr', at: [[49, -72, 5, 8], [55, -70, 4.5, 7]] }],
  GB: [
    { lang: 'cy', at: [[52.3, -3.8, 0.9, 1.5]] },
    { lang: 'gd', at: [[57.3, -5, 1.3, 2.2]] },
  ],
  ES: [
    { lang: 'ca', at: [[41.7, 1.6, 1.2, 2]] },
    { lang: 'eu', at: [[43, -2.3, 0.7, 1.3]] },
    { lang: 'gl', at: [[42.8, -8, 1.2, 2]] },
  ],
  BE: [{ lang: 'fr', at: [[50.1, 5, 0.7, 1]] }],
  CH: [
    { lang: 'fr', at: [[46.6, 6.7, 0.7, 1.2]] },
    { lang: 'it', at: [[46.2, 8.9, 0.45, 0.8]] },
  ],
  TR: [{ lang: 'ku', at: [[38, 42.5, 2.3, 4]] }],
  IQ: [{ lang: 'ckb', at: [[36, 44.5, 1.5, 2.5]] }],
  IR: [
    { lang: 'az', at: [[38, 47, 2, 3.5]] },
    { lang: 'ckb', at: [[35.5, 47, 1.2, 2.2]] },
  ],
  AF: [{ lang: 'ps', at: [[32.5, 66, 3.5, 5.5]] }],
  PK: [{ lang: 'ps', at: [[34, 71.5, 1.5, 2.8]] }],
  KZ: [{ lang: 'ru', at: [[53, 70, 3.5, 6]] }],
  PH: [{ lang: 'ceb', at: [[10, 124.5, 2.5, 4]] }],
  NZ: [{ lang: 'mi', at: [[-39, 176, 0, 7]] }],
  PE: [{ lang: 'qu', at: [[-13.5, -73, 3, 5]] }],
  BO: [{ lang: 'qu', at: [[-19, -65.5, 3, 5]] }],
  PY: [{ lang: 'gn', at: [[-23.5, -57.5, 0, 6]] }],
  NG: [
    { lang: 'ha', at: [[11.5, 8.5, 3, 4.5]] },
    { lang: 'yo', at: [[7.6, 4, 1.5, 2.5]] },
    { lang: 'ig', at: [[5.9, 7.5, 1, 1.8]] },
  ],
  ET: [{ lang: 'om', at: [[7.5, 39, 3, 5]] }],
  ZA: [
    { lang: 'zu', at: [[-28.8, 31, 1.8, 3]] },
    { lang: 'xh', at: [[-32, 27, 2, 3.2]] },
    { lang: 'af', at: [[-31, 21, 4, 6]] },
  ],
};

// Negara yang bahasa utamanya mau beda dari bawaan browser.
const byCountry: Record<string, string> = {
  PY: 'es',
  HK: 'yue-Hant',
  MO: 'yue-Hant',
};

export function phrasesFor(code: string | undefined): string[] {
  if (!code) return byLanguage.en;
  let key = byCountry[code];
  if (!key) {
    const locale = new Intl.Locale('und', { region: code }).maximize();
    key = locale.language === 'zh' && locale.script === 'Hant' ? 'zh-Hant' : locale.language;
  }
  return byLanguage[key] ?? byLanguage.en;
}

const DEG = Math.PI / 180;

const unit = (lat: number, lon: number) =>
  [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)] as const;

/**
 * Returns a lookup from a point (radians) inside the given country to the phrases
 * used there. The same array instance is returned for the same kind of place.
 */
export function phrasePicker(code: string | undefined): (lat: number, lon: number) => string[] {
  const main = phrasesFor(code);
  const anchors = (code ? (regions[code] ?? []) : []).flatMap(({ lang, at }) => {
    const local = byLanguage[lang];
    if (!local) return [];
    // Both languages get the same share of the mix, however many variants each has.
    const mixed = [
      ...main.flatMap(() => local),
      ...local.flatMap(() => main),
    ];
    return at.map(([lat, lon, inner, outer]) => ({
      center: unit(lat * DEG, lon * DEG),
      inner: inner * DEG,
      outer: outer * DEG,
      local,
      mixed,
    }));
  });
  if (!anchors.length) return () => main;

  return (lat, lon) => {
    const [x, y, z] = unit(lat, lon);
    let result = main;
    let best = Infinity;
    for (const a of anchors) {
      const dot = a.center[0] * x + a.center[1] * y + a.center[2] * z;
      const d = Math.acos(Math.min(1, Math.max(-1, dot)));
      if (d <= a.outer && d - a.inner < best) {
        best = d - a.inner;
        result = best <= 0 ? a.local : a.mixed;
      }
    }
    return result;
  };
}

export const homePhrases = HOME;
export const allPhrases = [...new Set(Object.values(byLanguage).flat())];
