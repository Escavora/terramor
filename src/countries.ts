// Maps the country names used by world-atlas to ISO 3166 alpha-2 codes.

// Atlas names that don't match what Intl calls the country.
const CODES: Record<string, string> = {
  'United States of America': 'US', 'Dem. Rep. Congo': 'CD', Congo: 'CG',
  'Central African Rep.': 'CF', 'Dominican Rep.': 'DO', 'Eq. Guinea': 'GQ',
  'Bosnia and Herz.': 'BA', 'S. Sudan': 'SS', 'W. Sahara': 'EH', eSwatini: 'SZ',
  Macedonia: 'MK', Czechia: 'CZ', Turkey: 'TR', Myanmar: 'MM', "Côte d'Ivoire": 'CI',
  Palestine: 'PS', Vatican: 'VA', 'Solomon Is.': 'SB', 'Falkland Is.': 'FK',
  'Faeroe Is.': 'FO', 'Fr. Polynesia': 'PF', 'Marshall Is.': 'MH', 'Cook Is.': 'CK',
  'Cayman Is.': 'KY', 'Hong Kong': 'HK', Macao: 'MO', 'Cabo Verde': 'CV',
  'Trinidad and Tobago': 'TT', 'Antigua and Barb.': 'AG', 'St. Kitts and Nevis': 'KN',
  'St. Vin. and Gren.': 'VC', 'São Tomé and Principe': 'ST', 'Saint Lucia': 'LC',
  'Timor-Leste': 'TL', Åland: 'AX', 'British Virgin Is.': 'VG', 'U.S. Virgin Is.': 'VI',
  Kosovo: 'XK', 'N. Cyprus': 'CY', Somaliland: 'SO',
};

export const normalize = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’']/g, '').toLowerCase().trim();

let byName: Map<string, string> | null = null;

export function countryCode(atlasName: string): string | undefined {
  if (!byName) {
    byName = new Map();
    const en = new Intl.DisplayNames(['en'], { type: 'region', fallback: 'none' });
    for (let i = 0; i < 26; i++) {
      for (let j = 0; j < 26; j++) {
        const code = String.fromCharCode(65 + i, 65 + j);
        const name = en.of(code);
        if (name && !byName.has(normalize(name))) byName.set(normalize(name), code);
      }
    }
  }
  return CODES[atlasName] ?? byName.get(normalize(atlasName));
}
