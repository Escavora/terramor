// Tulisan per bahasa: [lucu, cantik]. Bahasa tiap negara ditentukan otomatis
// dari kode negaranya. Bahasa yang ga ada di daftar ini pakai bahasa Inggris.

// Dipakai untuk Indonesia dan laut.
const HOME = ['Opi Comel'];

const byLanguage: Record<string, string[]> = {
  id: HOME,
  ms: ['Opi Comel', 'Opi Cantik'], // di Melayu, "cute" memang "comel"
  en: ['Cute Opi', 'Pretty Opi'],
  es: ['Opi linda', 'Opi bonita'],
  pt: ['Opi fofa', 'Opi linda'],
  fr: ['Opi mignonne', 'Opi jolie'],
  de: ['Opi ist süß', 'Opi ist hübsch'],
  it: ['Opi carina', 'Opi bella'],
  nl: ['Opi is schattig', 'Opi is mooi'],
  ca: ['Opi bufona', 'Opi bonica'],
  ht: ['Opi bèl'],
  ru: ['Opi милая', 'Opi красивая'],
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
  ar: ['Opi لطيفة', 'Opi جميلة'],
  he: ['Opi חמודה', 'Opi יפה'],
  fa: ['Opi بامزه', 'Opi زیبا'],
  ur: ['پیاری Opi', 'خوبصورت Opi'],
  hi: ['प्यारी Opi', 'सुंदर Opi'],
  bn: ['মিষ্টি Opi', 'সুন্দরী Opi'],
  ne: ['प्यारी Opi', 'राम्री Opi'],
  si: ['හුරතල් Opi', 'ලස්සන Opi'],
  th: ['Opi น่ารัก', 'Opi สวย'],
  lo: ['Opi ໜ້າຮັກ', 'Opi ງາມ'],
  km: ['Opi គួរឱ្យស្រលាញ់', 'Opi ស្អាត'],
  my: ['Opi ချစ်စရာလေး', 'Opi လှတယ်'],
  vi: ['Opi dễ thương', 'Opi xinh đẹp'],
  fil: ['Cute si Opi', 'Maganda si Opi'],
  zh: ['Opi 好可爱', 'Opi 好漂亮'],
  'zh-Hant': ['Opi 好可愛', 'Opi 好漂亮'],
  ja: ['Opi かわいい', 'Opi きれい'],
  ko: ['귀여운 Opi', '예쁜 Opi'],
  ka: ['საყვარელი Opi', 'ლამაზი Opi'],
  hy: ['Սիրուն Opi', 'Գեղեցիկ Opi'],
  am: ['ቆንጆ Opi'],
  sw: ['Opi anapendeza', 'Opi ni mrembo'],
  rw: ['Opi ni mwiza'],
  so: ['Opi waa qurux badan'],
  mg: ['Tsara tarehy i Opi'],
};

// Negara yang bahasa utamanya mau beda dari bawaan browser.
const byCountry: Record<string, string> = {
  PY: 'es',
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

export const homePhrases = HOME;
export const allPhrases = [...new Set(Object.values(byLanguage).flat())];
