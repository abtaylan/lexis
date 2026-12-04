// web/src/components/BookCast.tsx — Dijital Kitap sayfa resimlerindeki karakterler (Lexo, Lexa, yardımcı karakterler).
// Her sayfa metninden: kimler var (isimler), Lexo/Lexa'nın pozu, kıyafeti, hava durumu ve nesne seçilir.
// Kutsal şahıslar çizilmez; yalnızca kurgusal karakterler ve mekân gösterilir.
import type { ReactNode } from 'react';
import { CAST, OUTFITS, type OutfitKey } from './castArt';

type Pose = 'merhaba' | 'mutlu' | 'saskin' | 'uykulu' | 'bekliyor' | 'dusunuyor';

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// ---- Kim var? ----
const KY_NAMES: [string, RegExp][] = [
  ['hasan', /Hasan/g], ['elif', /\bElif\b/g], ['berfin', /Berfin/g], ['ayla', /\bAyla\b/g], ['yusuf', /Yusuf/g], ['noor', /\bNoor\b/g],
  ['mira', /\bMira\b/g], ['hamdi', /Hamdi/g], ['salma', /Salma/g], ['zeydgf', /ZEYDGF/g], ['zeyd', /\bZeyd\b/g], ['fatima', /Fat[ıi]ma/g],
  ['salim', /Salim/g], ['zeytin', /Zeytin/g], ['dede', /\b(Grandfather|Dede)\b/g],
];
const HK1_NAMES: [string, RegExp][] = [
  ['rook', /Rook/g], ['blackwater', /Blackwater/g], ['barnaby', /Barnaby/g], ['pip', /\bPip\b/g], ['polly', /Polly/g], ['crumb', /Crumb/g],
  ['bert', /\bBert\b/g], ['dupont', /Dupont/g], ['victor', /Victor/g], ['brick', /Brick/g], ['vinegar', /Vinegar/g], ['noodle', /Noodle/g],
  ['stiff', /Stiff/g], ['whiskers', /Whiskers/g], ['percy', /Percy/g], ['whisper', /Mr\.? Whisper/g], ['doom', /Doom/g], ['quill', /Quill/g],
  ['philippe', /Philippe/g], ['pennywhistle', /Pennywhistle/g], ['gerald', /Gerald/g], ['allegro', /Allegro/g], ['grandma', /\b(grandmother|Keeper)\b/g],
];

export function detectCast(series: string, text: string): string[] {
  let t = text.replace(/(Zeyd|Fat[ıi]ma)['’]s grandfather/gi, (_m, n: string) => (/zeyd/i.test(n) ? 'ZEYDGF' : 'Salim'));
  t = t.replace(/Amu Salim/g, 'Salim');
  const list = series === 'kutsal-yolculuk' ? KY_NAMES : HK1_NAMES;
  const hits: [string, number][] = [];
  for (const [k, re] of list) {
    const n = (t.match(re) ?? []).length;
    if (n > 0) hits.push([k, n]);
  }
  return hits.sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => k);
}

// ---- Poz ----
const POSES: [Pose, RegExp][] = [
  ['saskin', /surpris|shock|gasp|scream|suddenly|jump|wow|oh no|afraid|scared|fall|fell|crash|boom|thunder|ghost|disappear|vanish|stolen|gone|\!\?|what\?/i],
  ['uykulu', /sleep|slept|tired|yawn|\bbed\b|dream|nap|exhaust|midnight|late at night/i],
  ['dusunuyor', /think|thought|wonder|idea|puzzle|clue|plan|maybe|\?|read|map|search|why|how |riddle|decide|notebook|page|question|look(s|ed)? at|noticed/i],
  ['bekliyor', /wait|stand|stood|stay|quiet|listen|watch|silent|still|sat\b|sit\b|stare/i],
  ['mutlu', /laugh|smile|happy|fun\b|delicious|love|great|win\b|won\b|cheer|joy|hug|friend|thank|beautiful|wonderful|delight|proud|sweet|tasty|\beat|\bate\b|bread|cake|simit|tea\b|warm|welcome/i],
  ['merhaba', /hello|wave|\bhi\b|greet|meet|arrive|goodbye|good morning|good evening|introduc|my name is/i],
];
const CYCLE: Pose[] = ['merhaba', 'mutlu', 'dusunuyor', 'bekliyor', 'mutlu', 'merhaba'];

function pickPose(text: string, who: 'lexo' | 'lexa', seed: number): Pose {
  const name = who === 'lexo' ? /Lexo/ : /Lexa/;
  const own = text.split(/(?<=[.!?"”])\s+/).filter((s) => name.test(s)).join(' ');
  const src = own.length > 8 ? own : text;
  let best: Pose | null = null; let bestN = 0;
  for (const [p, re] of POSES) {
    const n = (src.match(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g')) ?? []).length;
    if (n > bestN) { best = p; bestN = n; }
  }
  return best ?? CYCLE[(seed + (who === 'lexa' ? 2 : 0)) % CYCLE.length];
}

// ---- Kıyafet (Kutsal Yolculuk): sezon kıyafeti, camide başörtüsü/uzun giysi, S18'de ihram ----
const SEASON_OUTFIT: Record<number, OutfitKey> = { 10: 'beanie', 11: 'scarf', 12: 'straw', 13: 'base', 14: 'base', 15: 'base', 16: 'straw', 17: 'shemagh', 18: 'base' };
function pickOutfit(series: string, season: number, text: string): OutfitKey {
  if (series !== 'kutsal-yolculuk') return 'plain';
  if (season === 18 && /kaaba|ihram|tawaf|umrah|safa|marwa|mecca|haram\b/i.test(text)) return 'ihram';
  if (/mosque|prayer|\bpray|carpet|courtyard|minaret|dome of|shoes off|took off (their|his|her) shoes|aqsa|hagia/i.test(text)) return 'mosque';
  return SEASON_OUTFIT[season] ?? 'base';
}

// ---- Hava durumu ----
export function weatherOf(text: string): 'rain' | 'snow' | null {
  if (/\bsnow|snowy|frost|mitten|blizzard/i.test(text)) return 'snow';
  if (/\brain|storm|drizzle|thunder|puddle|umbrella/i.test(text)) return 'rain';
  return null;
}

export function Weather({ kind, seed }: { kind: 'rain' | 'snow' | null; seed: number }): ReactNode {
  if (!kind) return null;
  if (kind === 'rain') {
    return <g stroke="#DDEBFF" strokeWidth="2.4" strokeLinecap="round" opacity=".75">{Array.from({ length: 46 }, (_, i) => { const x = hash(`${seed}r${i}`) % 420 - 10; const y = hash(`${seed}q${i}`) % 340; return <path key={i} d={`M${x} ${y}l-7 20`} />; })}</g>;
  }
  return <g fill="#fff" opacity=".9">{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={hash(`${seed}s${i}`) % 400} cy={hash(`${seed}t${i}`) % 330} r={2 + (i % 3)} />)}</g>;
}

// ---- Yerleşim ----
const ORDERS3 = [[0, 1, 2], [2, 0, 1], [1, 2, 0], [0, 2, 1], [1, 0, 2], [2, 1, 0]];

export interface CastLayout { motifX: number; motifScale: number; node: ReactNode }

/** Karakterleri (Lexo, Lexa + metinde adı geçenler) ayakları y=290'da olacak şekilde dizer. */
export function layoutCast(opts: { series: string; season: number; text: string; seed: number }): CastLayout {
  const { series, season, text, seed } = opts;
  const support = detectCast(series, text);
  const outfit = pickOutfit(series, season, text);
  const items: { kind: 'lexo' | 'lexa' | 'support'; key: string }[] = [{ kind: 'lexo', key: 'lexo' }, { kind: 'lexa', key: 'lexa' }, ...support.map((k) => ({ kind: 'support' as const, key: k }))];
  const n = items.length;
  const order = n === 2 ? (seed % 2 ? [1, 0] : [0, 1]) : n === 3 ? ORDERS3[seed % 6] : [(seed) % 4, (seed + 1) % 4, (seed + 2) % 4, (seed + 3) % 4];
  const xs = n === 2 ? [112, 288] : n === 3 ? [72, 200, 328] : [58, 153, 247, 342];
  const ms = n === 2 ? 0.36 : n === 3 ? 0.33 : 0.27;
  const ps = n === 2 ? 0.36 : n === 3 ? 0.35 : 0.3;
  const flips = (i: number) => ((seed >> (i + 1)) & 1) === 1;
  const nodes = order.map((idx, slot) => {
    const it = items[idx];
    const cx = xs[slot];
    if (it.kind === 'support') {
      const w = 300 * ps; const h = 392 * ps;
      const flip = flips(slot) && it.key !== 'gerald';
      const tr = flip ? `translate(${cx + w / 2} ${290 - h}) scale(${-ps} ${ps})` : `translate(${cx - w / 2} ${290 - h}) scale(${ps})`;
      return <g key={`${it.key}${slot}`}><ellipse cx={cx} cy="291" rx={w * 0.36} ry="6" fill="#000" opacity=".16" /><g transform={tr} dangerouslySetInnerHTML={{ __html: CAST[it.key] ?? '' }} /></g>;
    }
    const w = 351 * ms; const h = 382 * ms;
    const pose = pickPose(text, it.kind, seed);
    const flip = flips(slot);
    const tr = flip ? `translate(${cx + w / 2} ${290 - h}) scale(${-ms} ${ms})` : `translate(${cx - w / 2} ${290 - h}) scale(${ms})`;
    const o = OUTFITS[it.kind][outfit];
    return (
      <g key={`${it.kind}${slot}`}>
        <ellipse cx={cx} cy="291" rx={w * 0.34} ry="6" fill="#000" opacity=".16" />
        <g transform={tr}>
          <g dangerouslySetInnerHTML={{ __html: o.back }} />
          <image href={`/mascots/${it.kind}-${pose}.png`} width="351" height="382" />
          <g dangerouslySetInnerHTML={{ __html: o.front }} />
        </g>
      </g>
    );
  });
  // Nesne: karakterlerin arkasında; 2 kişide ortada, kalabalıkta kenarda ve küçük.
  const mSlots = n === 2 ? [200] : n === 3 ? [130, 270] : [100, 300];
  return { motifX: mSlots[seed % mSlots.length], motifScale: n === 2 ? 1.45 : n === 3 ? 1.05 : 0.8, node: <>{nodes}</> };
}

// ---- Sayfa metninden ortam / saat / nesne ipuçları ----
export type PageEnv = 'sea' | 'city' | 'hills' | 'desert' | 'mountain' | 'room' | 'stage';
export type PageTod = 'day' | 'dusk' | 'night' | 'dawn' | 'overcast';

export function envFromText(t: string): PageEnv | null {
  if (/desert|\bsand|camel|dune|oasis/i.test(t)) return 'desert';
  if (/ferry|\bsea\b|shore|boat|harbou?r|bosphorus|\bship\b|\bwave|\bfish\b/i.test(t)) return 'sea';
  if (/mountain|cave|cliff|\bhill|rock/i.test(t)) return 'mountain';
  if (/\binside\b|\broom\b|\bhouse\b|kitchen|hotel|\bshop\b|workshop|attic|bedroom|\bhall\b|library|\bat the table\b|home\b/i.test(t)) return 'room';
  if (/street|market|bazaar|square|\bcity\b|\bgate\b|mosque|tower|dome|alley|courtyard|station|\bwall\b|lane/i.test(t)) return 'city';
  if (/garden|\bpark\b|field|farm|orchard|\bpath\b|\broad\b|\bbus\b|village|valley|train|river|bridge/i.test(t)) return 'hills';
  return null;
}

export function todFromText(t: string): PageTod | null {
  if (/rain|storm|drizzle|snow|cloud|fog|mist|thunder|gray sky|grey sky/i.test(t)) return 'overcast';
  if (/midnight|\bnight\b|\bmoon\b|\bstars?\b|dark\b|lantern/i.test(t)) return 'night';
  if (/evening|sunset|dusk|supper|golden light/i.test(t)) return 'dusk';
  if (/morning|sunrise|dawn|breakfast|woke|early/i.test(t)) return 'dawn';
  if (/noon|afternoon|sunny|lunch|bright|midday/i.test(t)) return 'day';
  return null;
}

const KY_KEYS: [RegExp, string][] = [
  [/kaaba|kabe/i, 'kaaba'], [/tawaf|circl(e|ing) the|seven (times|rounds)/i, 'tawaf'], [/safa\b|marwa|two hills/i, 'twohills'],
  [/ferry|steamer|bosphorus/i, 'ferry'], [/\bsnow|winter|\bice\b|frost/i, 'snow'], [/rain|storm|cloud/i, 'raincloud'],
  [/\bney\b|flute|reed|melody/i, 'flute'], [/whirl|\bspin|\bsema\b/i, 'whirl'], [/mitten|glove/i, 'mitten'], [/\bfish|carp|pond/i, 'fish'],
  [/\bcave\b|grotto/i, 'cave'], [/spice|saffron|pepper|cumin|cinnamon/i, 'spice'], [/\bbee|honey|hive/i, 'beehive'], [/soap|laurel/i, 'soap'],
  [/castle|citadel|fortress/i, 'castle'], [/baklava|dessert|candy|sweets?\b/i, 'sweet'], [/hammer|copper|anvil|forge|tin\b/i, 'hammer'],
  [/apricot|orchard/i, 'apricot'], [/train|railway|locomotive|station/i, 'train'], [/stairs|steps\b/i, 'steps'], [/compass/i, 'compass'],
  [/signpost|\bsign\b/i, 'signpost'], [/olive/i, 'olive'], [/furnace|molten|blowpipe|\bglass\b/i, 'glass'], [/grape|\bvine/i, 'grapes'],
  [/\bgift|present\b|souvenir/i, 'gift'], [/\bwell\b|bucket/i, 'well'], [/lava|volcan/i, 'lava'], [/\bpalms?\b|oasis/i, 'palm'], [/\bdates?\b/i, 'dates'],
  [/\brose|petal/i, 'rose'], [/crescent|\bmoon\b/i, 'crescent'], [/\bcat\b|kitten/i, 'cat'], [/lamp|lantern/i, 'lamps'], [/\btea\b|samovar/i, 'tea'],
  [/tower|galata|minaret/i, 'tower'], [/\bbus\b|coach\b/i, 'bus'], [/\bwind\b|breeze|dust\b/i, 'wind'], [/\bgate\b|archway|\bdoor\b/i, 'gate'],
  [/mosque|prayer|\bdome\b|courtyard/i, 'mosque'], [/\briver\b|stream/i, 'river'], [/street|alley|\blane\b/i, 'street'],
  [/film|photo|camera|picture/i, 'film'], [/notebook|\bbook\b|diary|\bpage/i, 'book'], [/\bbox\b/i, 'box'], [/bread|simit|bakery/i, 'bread'],
  [/\bcamel/i, 'camel'], [/\bmap\b|scroll|letter/i, 'scroll'], [/magnif|clue|detective/i, 'magnifier'], [/columns?\b|ruins?\b/i, 'columns'],
  [/\bplant|garden|flower/i, 'plant'], [/\bkey\b/i, 'key'], [/\bclock\b|\bhour/i, 'clock'],
];
export function kyMotifFromText(t: string): string | null {
  for (const [re, m] of KY_KEYS) if (re.test(t)) return m;
  return null;
}
