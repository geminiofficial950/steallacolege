// Small flat Christmas icons (our own drawings) that fall with the snow in ChristmasAtmosphere.tsx.
// Each is a 100x100 SVG in one style: dark brown outline, flat fills. ChristmasAtmosphere draws them
// into one texture atlas (4 columns) — the order here is the atlas index used by the shader.

const O = `stroke="#3a2418" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g ${O}>${body}</g></svg>`;

export const CHRISTMAS_ICONS: string[] = [
  // 0 Santa
  svg(`
    <path d="M22 50 Q16 82 38 90 Q50 96 62 90 Q84 82 78 50 Z" fill="#ffffff"/>
    <ellipse cx="50" cy="56" rx="20" ry="15" fill="#f6c9a8"/>
    <path d="M26 42 Q32 12 60 15 Q78 19 80 36 L72 38 Q66 28 58 30 L74 42 Z" fill="#d93a32"/>
    <rect x="22" y="38" width="56" height="12" rx="6" fill="#ffffff"/>
    <circle cx="80" cy="38" r="7" fill="#ffffff"/>
    <path d="M40 56 q3 -3 6 0 M54 56 q3 -3 6 0" fill="none"/>
    <circle cx="50" cy="62" r="4" fill="#e0574f"/>
    <path d="M44 70 q6 5 12 0" fill="none"/>
  `),
  // 1 Gift
  svg(`
    <path d="M50 34 C38 16 22 26 34 34 Z" fill="#f7c948"/>
    <path d="M50 34 C62 16 78 26 66 34 Z" fill="#f7c948"/>
    <rect x="18" y="46" width="64" height="40" rx="4" fill="#d93a32"/>
    <rect x="14" y="34" width="72" height="14" rx="3" fill="#e8483e"/>
    <rect x="45" y="34" width="10" height="52" fill="#f7c948"/>
  `),
  // 2 Tree
  svg(`
    <rect x="44" y="78" width="12" height="12" fill="#9a5a32"/>
    <polygon points="50,16 70,40 62,40 78,60 68,60 84,80 16,80 32,60 22,60 38,40 30,40" fill="#2e8b47"/>
    <polygon points="50,4 53,11 60,11 54,15 56,22 50,18 44,22 46,15 40,11 47,11" fill="#f7c948"/>
    <circle cx="44" cy="44" r="4" fill="#f7c948"/>
    <circle cx="58" cy="54" r="4" fill="#e0574f"/>
    <circle cx="40" cy="66" r="4" fill="#e0574f"/>
    <circle cx="62" cy="70" r="4" fill="#f7c948"/>
  `),
  // 3 Snowman
  svg(`
    <circle cx="50" cy="72" r="21" fill="#ffffff"/>
    <circle cx="50" cy="40" r="15" fill="#ffffff"/>
    <rect x="38" y="12" width="24" height="15" rx="2" fill="#2b2b2b"/>
    <rect x="31" y="25" width="38" height="6" rx="3" fill="#2b2b2b"/>
    <rect x="35" y="51" width="30" height="8" rx="4" fill="#d93a32"/>
    <rect x="55" y="54" width="8" height="16" rx="3" fill="#d93a32"/>
    <polygon points="50,41 63,44 50,47" fill="#f08a24"/>
    <circle cx="44" cy="37" r="1.6" fill="#2b2b2b"/>
    <circle cx="56" cy="37" r="1.6" fill="#2b2b2b"/>
    <circle cx="50" cy="70" r="1.8" fill="#2b2b2b"/>
    <circle cx="50" cy="80" r="1.8" fill="#2b2b2b"/>
  `),
  // 4 Reindeer
  svg(`
    <path d="M34 40 L24 18 M27 26 L16 22 M30 32 L20 34 M66 40 L76 18 M73 26 L84 22 M70 32 L80 34"
      fill="none" stroke="#6b3f22" stroke-width="6"/>
    <ellipse cx="26" cy="50" rx="9" ry="6" fill="#c98a52"/>
    <ellipse cx="74" cy="50" rx="9" ry="6" fill="#c98a52"/>
    <ellipse cx="50" cy="60" rx="23" ry="24" fill="#c98a52"/>
    <ellipse cx="50" cy="74" rx="14" ry="9" fill="#f1d3b3"/>
    <circle cx="50" cy="68" r="6" fill="#e0574f"/>
    <path d="M38 54 q3 -3 6 0 M56 54 q3 -3 6 0" fill="none"/>
  `),
  // 5 Gingerbread man
  svg(`
    <path d="M24 48 L76 48 M50 42 L50 64 M50 62 L34 86 M50 62 L66 86" fill="none" stroke="#3a2418" stroke-width="22"/>
    <path d="M24 48 L76 48 M50 42 L50 64 M50 62 L34 86 M50 62 L66 86" fill="none" stroke="#c47a3a" stroke-width="15" stroke-linecap="round"/>
    <circle cx="50" cy="26" r="15" fill="#c47a3a"/>
    <circle cx="45" cy="24" r="1.8" fill="#3a2418"/>
    <circle cx="55" cy="24" r="1.8" fill="#3a2418"/>
    <path d="M45 30 q5 4 10 0" fill="none" stroke="#ffffff" stroke-width="2"/>
    <circle cx="50" cy="50" r="2.4" fill="#ffffff" stroke="none"/>
    <circle cx="50" cy="58" r="2.4" fill="#ffffff" stroke="none"/>
    <path d="M44 42 l6 3 l6 -3 l0 6 l-6 -3 l-6 3 Z" fill="#e0574f" stroke-width="1.5"/>
  `),
  // 6 Stocking
  svg(`
    <path d="M36 22 H64 V58 Q64 78 46 86 Q30 92 22 80 Q18 68 34 62 L36 60 Z" fill="#d93a32"/>
    <rect x="30" y="12" width="40" height="16" rx="5" fill="#ffffff"/>
    <path d="M50 46 V62 M43 50 L57 58 M57 50 L43 58" fill="none" stroke="#ffffff" stroke-width="3"/>
  `),
  // 7 Holly
  svg(`
    <path d="M48 58 Q38 30 10 34 Q16 40 14 46 Q22 46 22 54 Q30 52 32 60 Q40 56 48 58 Z" fill="#2e8b47"/>
    <path d="M52 58 Q62 30 90 34 Q84 40 86 46 Q78 46 78 54 Q70 52 68 60 Q60 56 52 58 Z" fill="#2e8b47"/>
    <circle cx="42" cy="64" r="8" fill="#d93a32"/>
    <circle cx="58" cy="64" r="8" fill="#d93a32"/>
    <circle cx="50" cy="76" r="8" fill="#d93a32"/>
  `),
  // 8 Bell
  svg(`
    <circle cx="50" cy="82" r="6" fill="#f2c230"/>
    <path d="M28 74 Q28 36 50 32 Q72 36 72 74 L80 80 H20 Z" fill="#f2c230"/>
    <path d="M50 28 C38 12 22 22 34 30 Z" fill="#d93a32"/>
    <path d="M50 28 C62 12 78 22 66 30 Z" fill="#d93a32"/>
    <circle cx="50" cy="28" r="5" fill="#d93a32"/>
  `),
  // 9 Candy cane
  svg(`
    <path d="M60 88 L60 36 Q60 16 45 16 Q30 16 30 32" fill="none" stroke="#3a2418" stroke-width="18"/>
    <path d="M60 88 L60 36 Q60 16 45 16 Q30 16 30 32" fill="none" stroke="#ffffff" stroke-width="11"/>
    <path d="M60 88 L60 36 Q60 16 45 16 Q30 16 30 32" fill="none" stroke="#d93a32" stroke-width="11"
      stroke-dasharray="8 9" stroke-linecap="butt"/>
  `),
  // 10 Candle
  svg(`
    <path d="M50 10 Q60 22 56 30 Q50 36 44 30 Q40 22 50 10 Z" fill="#f7a823"/>
    <path d="M50 18 Q54 24 52 29 Q50 31 48 29 Q46 24 50 18 Z" fill="#fde28a" stroke="none"/>
    <rect x="38" y="36" width="24" height="44" rx="3" fill="#fbf1dc"/>
    <path d="M38 80 L18 72 M38 80 L22 86 M62 80 L82 72 M62 80 L78 86" fill="none" stroke="#2e8b47" stroke-width="5"/>
    <circle cx="44" cy="84" r="6" fill="#d93a32"/>
    <circle cx="56" cy="84" r="6" fill="#d93a32"/>
  `),
  // 11 Snow globe
  svg(`
    <circle cx="50" cy="46" r="32" fill="#a9d3ea"/>
    <path d="M20 58 Q50 50 80 58 Q76 72 50 78 Q24 72 20 58 Z" fill="#ffffff" stroke="none"/>
    <rect x="42" y="50" width="16" height="12" fill="#c96b36" stroke-width="2.5"/>
    <polygon points="38,51 50,40 62,51" fill="#ffffff" stroke-width="2.5"/>
    <circle cx="36" cy="30" r="2" fill="#ffffff" stroke="none"/>
    <circle cx="60" cy="24" r="2" fill="#ffffff" stroke="none"/>
    <circle cx="66" cy="38" r="2" fill="#ffffff" stroke="none"/>
    <rect x="26" y="76" width="48" height="14" rx="4" fill="#a0572e"/>
  `),
];
