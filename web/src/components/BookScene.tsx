// web/src/components/BookScene.tsx — Dijital Kitap için otomatik sahne illüstrasyonu.
// Her sezon/bölüm/sayfa metninden (anahtar kelimeler) bir ortam (deniz, şehir, sahne, oda…),
// günün saati ve bir ana nesne seçer; böylece her bölüm kapağı ve her sayfa resmi farklı görünür.
// Tüm çizim SVG'dir (görsel dosyası gerekmez). Ana nesne x 130–270, y 130–270 aralığındadır,
// bu yüzden hem yatay şerit hem dikey panelde kırpılsa da görünür kalır.
import { useId, type ReactNode } from 'react';
import { kyMotif, kyPlan } from './BookSceneKY';
import { envFromText, todFromText, kyMotifFromText, layoutCast, weatherOf, Weather } from './BookCast';

type Env = 'sea' | 'city' | 'hills' | 'desert' | 'mountain' | 'room' | 'stage';
type Tod = 'day' | 'dusk' | 'night' | 'dawn' | 'overcast';

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const SKY: Record<Tod, [string, string]> = {
  day: ['#6EBEF7', '#E3F4FF'],
  dusk: ['#4F4496', '#F0A06A'],
  night: ['#171C47', '#4F4496'],
  dawn: ['#FF9AA2', '#FFE3B0'],
  overcast: ['#6F7C93', '#C9D3DF'],
};

// Anahtar kelime → ana nesne (ilk eşleşen kazanır; önce özel olanlar).
const MOTIFS: [RegExp, string][] = [
  [/treasure|chest|\bgold\b|coin/, 'chest'],
  [/ghost|haunted|spooky/, 'ghost'],
  [/duck/, 'duck'],
  [/storm|thunder|lightning/, 'storm'],
  [/\bmap\b/, 'scroll'],
  [/parrot|\bbird/, 'bird'],
  [/birthday|cake|party/, 'cake'],
  [/monster|octopus|kraken/, 'tentacle'],
  [/bargain|\bshop|\bsale\b|market/, 'tag'],
  [/\bwheel\b|steer/, 'helm'],
  [/bakery|bread|baker/, 'bread'],
  [/cookie/, 'cookie'],
  [/cooking|soup|chef/, 'pot'],
  [/waiter|restaurant|dinner|lunch|sandwich|kitchen|plate/, 'plate'],
  [/museum|statue|gallery/, 'columns'],
  [/drone|deliver/, 'drone'],
  [/lifeguard|swim|rescue/, 'buoy'],
  [/customer|service|phone/, 'headset'],
  [/interview|employee|office|\bjob\b/, 'briefcase'],
  [/moving|package|\bbox\b/, 'box'],
  [/detective|clue|inspector|informant|interrogation/, 'magnifier'],
  [/invitation|letter|\bmail\b/, 'envelope'],
  [/trivia|quiz|question|riddle/, 'question'],
  [/disguise|rival|sabotage|double|villain|betray|traitor|bandit/, 'mask'],
  [/robot|invent|machine/, 'robot'],
  [/\btime\b|clock|\bhour/, 'clock'],
  [/shrink|science|scientist|\blab\b|experiment|potion|explosion/, 'flask'],
  [/plant|garden|flower/, 'plant'],
  [/weather|sunny|cloud/, 'weather'],
  [/agent|mission|badge|border|guard/, 'badge'],
  [/vault|\bsafe\b|casino|poker/, 'vault'],
  [/microphone|broadcast|sing|song|musical|concert|critic|audition|fan club/, 'mic'],
  [/curtain|stage|theater|theatre|director|diva|fright/, 'curtains'],
  [/dictionar|\bbook\b|rule book|library|keeper|last word|words are/, 'book'],
  [/trophy|prize|award|winner|champion|final\b|comeback|round/, 'trophy'],
  [/attic|inheritance|family|sibling|sleepover|chore|apology|\bhome\b|\bhouse\b/, 'house'],
  [/desert|cactus/, 'cactus'],
  [/camel/, 'camel'],
  [/mosque|dome|minaret|kaaba|mecca|medina|jerusalem|damascus|istanbul|hagia|aqsa/, 'dome'],
  [/mountain|pass\b|cliff|edge of/, 'mountain'],
  [/carnival|fair\b|ferris/, 'ferris'],
  [/\bkey\b|\block/, 'key'],
  [/lantern|\blamp|fog|silent|dark/, 'lantern'],
  [/\bflag|army|kuka/, 'flag'],
  [/ship|boat|sail|captain|pirate|\bsea\b|ocean|island|river/, 'ship'],
  [/training|camp/, 'flag'],
];
const FALLBACK = ['spark', 'book', 'lantern', 'flag', 'key', 'clock', 'moon', 'trophy'];

const ENVS: [RegExp, Env][] = [
  [/desert|camel|\bsand|oasis|dune/, 'desert'],
  [/mountain|pass\b|cliff|edge of/, 'mountain'],
  [/ship|\bsea\b|ocean|boat|pirate|island|captain|monster|parrot|lifeguard|river|sail/, 'sea'],
  [/mosque|dome|minaret|kaaba|mecca|medina|jerusalem|damascus|istanbul|hagia|rooftop|casino|vault|museum|bakery|drone|waiter|interview|moving|agent|informant|city/, 'city'],
  [/stage|audition|musical|diva|director|critic|fan club|broadcast|award|curtain|trivia|round|contest|prize|training|rival|sabotage|comeback|invitation|final\b/, 'stage'],
  [/home|house|attic|family|dinner|cookie|sibling|sleepover|\blab\b|robot|plant|science|gravity|dictionar|inspector|inheritance|chore|apology|birthday|interrogation|shrink|weather|explosion/, 'room'],
];
const SEASON_ENV: Record<number, Env> = { 1: 'sea', 2: 'city', 3: 'stage', 4: 'room', 5: 'city', 6: 'stage', 7: 'room', 8: 'hills', 9: 'room' };

function pickEnv(text: string, season: number): Env {
  for (const [re, e] of ENVS) if (re.test(text)) return e;
  return SEASON_ENV[season] ?? 'hills';
}
function pickMotif(text: string): string | null {
  for (const [re, m] of MOTIFS) if (re.test(text)) return m;
  return null;
}

function motif(name: string): ReactNode {
  switch (name) {
    case 'chest': return <><rect x="14" y="42" width="72" height="40" rx="6" fill="#8B5A2B" /><path d="M14 46 Q50 6 86 46Z" fill="#A0692F" /><rect x="14" y="58" width="72" height="6" fill="#5E3B1B" opacity=".5" /><rect x="44" y="46" width="12" height="15" rx="3" fill="#F4C542" /><circle cx="26" cy="38" r="5" fill="#F4C542" /><circle cx="74" cy="36" r="4" fill="#F4C542" /></>;
    case 'ghost': return <><path d="M22 88V44a28 28 0 0 1 56 0V88l-9-8-9 8-10-8-10 8-9-8z" fill="#F4F6FF" /><circle cx="40" cy="46" r="4.5" fill="#2B2F42" /><circle cx="60" cy="46" r="4.5" fill="#2B2F42" /><ellipse cx="50" cy="62" rx="5" ry="6.5" fill="#2B2F42" /></>;
    case 'ship': return <><path d="M8 68H92L78 88H22Z" fill="#6B3F2A" /><rect x="48" y="10" width="4" height="58" fill="#4A2B1B" /><path d="M52 14V62H88Z" fill="#F6EBD3" /><path d="M48 22V58H16Z" fill="#EADBB8" /><path d="M52 8L68 14L52 20Z" fill="#F2705A" /></>;
    case 'scroll': return <><rect x="18" y="20" width="64" height="60" rx="5" fill="#F1DFB0" /><path d="M28 64Q42 36 56 56T74 34" stroke="#B4472F" strokeWidth="3" strokeDasharray="5 4" fill="none" /><path d="M66 28l12 12M78 28L66 40" stroke="#B4472F" strokeWidth="4" strokeLinecap="round" /><rect x="14" y="16" width="72" height="8" rx="4" fill="#C9A66B" /><rect x="14" y="76" width="72" height="8" rx="4" fill="#C9A66B" /></>;
    case 'storm': return <><g fill="#69758F"><circle cx="34" cy="42" r="18" /><circle cx="56" cy="34" r="22" /><circle cx="74" cy="46" r="16" /><rect x="28" y="42" width="54" height="18" /></g><path d="M54 54L40 80H53L46 98L70 68H57L64 54Z" fill="#FFD23F" /></>;
    case 'bird': return <><rect x="20" y="82" width="60" height="6" rx="3" fill="#6B3F2A" /><ellipse cx="50" cy="58" rx="18" ry="26" fill="#E94F37" /><path d="M34 56Q20 70 30 86Q44 74 40 56Z" fill="#2F6FC4" /><circle cx="50" cy="30" r="13" fill="#E94F37" /><path d="M59 30l13 4-13 6z" fill="#F4A81D" /><circle cx="53" cy="27" r="3" fill="#fff" /><circle cx="54" cy="27" r="1.5" fill="#2B2F42" /></>;
    case 'cake': return <><rect x="18" y="58" width="64" height="28" rx="5" fill="#F7B2C5" /><rect x="26" y="40" width="48" height="18" rx="4" fill="#FFF1C2" /><g fill="#4FA3E0"><rect x="36" y="26" width="4" height="14" /><rect x="48" y="26" width="4" height="14" /><rect x="60" y="26" width="4" height="14" /></g><g fill="#FFC93C"><circle cx="38" cy="22" r="4" /><circle cx="50" cy="22" r="4" /><circle cx="62" cy="22" r="4" /></g></>;
    case 'tentacle': return <><path d="M26 92Q6 62 30 48T36 14" stroke="#7A5BC7" strokeWidth="12" strokeLinecap="round" fill="none" /><path d="M60 92Q42 66 62 54T76 22" stroke="#9B7BE0" strokeWidth="12" strokeLinecap="round" fill="none" /><circle cx="36" cy="14" r="3" fill="#fff" /><circle cx="76" cy="22" r="3" fill="#fff" /></>;
    case 'tag': return <><path d="M16 50L46 20H84V58L54 88Z" fill="#F2705A" /><circle cx="68" cy="36" r="6" fill="#fff" /><path d="M36 60l22-22" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></>;
    case 'helm': return <><circle cx="50" cy="50" r="28" stroke="#8B5A2B" strokeWidth="8" fill="none" /><g stroke="#8B5A2B" strokeWidth="6" strokeLinecap="round"><path d="M50 8V92M8 50H92M20 20L80 80M80 20L20 80" /></g><circle cx="50" cy="50" r="9" fill="#F4C542" /></>;
    case 'bread': return <><ellipse cx="50" cy="60" rx="38" ry="22" fill="#D9953B" /><path d="M30 52l8-8M46 50l8-8M62 52l8-8" stroke="#F2C47A" strokeWidth="5" strokeLinecap="round" /></>;
    case 'cookie': return <><circle cx="50" cy="52" r="34" fill="#D9953B" /><g fill="#5B3A1E"><circle cx="38" cy="42" r="4" /><circle cx="60" cy="38" r="4" /><circle cx="52" cy="60" r="4" /><circle cx="34" cy="62" r="3.5" /><circle cx="68" cy="58" r="3.5" /></g></>;
    case 'pot': return <><path d="M16 46H84V68a18 18 0 0 1-18 18H34a18 18 0 0 1-18-18Z" fill="#5B6780" /><rect x="12" y="42" width="76" height="8" rx="4" fill="#7C89A5" /><path d="M36 34q-6-8 0-16M52 34q-6-8 0-16M68 34q-6-8 0-16" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".75" /></>;
    case 'plate': return <><ellipse cx="50" cy="76" rx="42" ry="9" fill="#E9ECF4" /><path d="M14 76a36 36 0 0 1 72 0Z" fill="#C9D1E0" /><circle cx="50" cy="36" r="5" fill="#9AA6BD" /></>;
    case 'columns': return <><path d="M8 30L50 10L92 30Z" fill="#D9D3C4" /><rect x="14" y="30" width="72" height="7" fill="#EDE7D8" /><g fill="#F4EFE2"><rect x="20" y="37" width="12" height="42" /><rect x="44" y="37" width="12" height="42" /><rect x="68" y="37" width="12" height="42" /></g><rect x="10" y="79" width="80" height="9" fill="#D9D3C4" /></>;
    case 'drone': return <><rect x="34" y="42" width="32" height="15" rx="7" fill="#44506B" /><rect x="10" y="36" width="26" height="4" rx="2" fill="#7C89A5" /><rect x="64" y="36" width="26" height="4" rx="2" fill="#7C89A5" /><path d="M34 46L22 40M66 46L78 40" stroke="#44506B" strokeWidth="3" /><rect x="42" y="64" width="16" height="16" fill="#D9953B" /><path d="M46 57V64M54 57V64" stroke="#44506B" strokeWidth="2" /></>;
    case 'buoy': return <><circle cx="50" cy="52" r="28" stroke="#F2705A" strokeWidth="14" fill="none" /><circle cx="50" cy="52" r="28" stroke="#fff" strokeWidth="14" strokeDasharray="22 22" fill="none" /></>;
    case 'headset': return <><path d="M22 56a28 28 0 0 1 56 0" stroke="#44506B" strokeWidth="8" fill="none" strokeLinecap="round" /><rect x="14" y="52" width="15" height="26" rx="7" fill="#2F6FC4" /><rect x="71" y="52" width="15" height="26" rx="7" fill="#2F6FC4" /><path d="M78 74Q74 90 54 88" stroke="#44506B" strokeWidth="4" fill="none" strokeLinecap="round" /></>;
    case 'briefcase': return <><path d="M38 38V28H62V38" stroke="#5E3B1B" strokeWidth="6" fill="none" /><rect x="14" y="36" width="72" height="46" rx="8" fill="#8B5A2B" /><rect x="14" y="54" width="72" height="4" fill="#5E3B1B" opacity=".5" /><rect x="44" y="50" width="12" height="12" rx="2" fill="#F4C542" /></>;
    case 'box': return <><rect x="18" y="38" width="64" height="46" fill="#C98F4E" /><path d="M18 38L30 22H70L82 38Z" fill="#DDA765" /><rect x="44" y="22" width="12" height="62" fill="#F1DFB0" opacity=".85" /></>;
    case 'magnifier': return <><circle cx="42" cy="42" r="24" stroke="#44506B" strokeWidth="8" fill="#fff" fillOpacity=".4" /><path d="M60 60L86 86" stroke="#8B5A2B" strokeWidth="11" strokeLinecap="round" /></>;
    case 'trophy': return <><path d="M30 18H70V44a20 20 0 0 1-40 0Z" fill="#F4C542" /><path d="M30 24H18q0 18 16 20M70 24H82q0 18-16 20" stroke="#E0A81A" strokeWidth="5" fill="none" /><rect x="44" y="62" width="12" height="14" fill="#E0A81A" /><rect x="30" y="76" width="40" height="10" rx="3" fill="#B8860B" /></>;
    case 'envelope': return <><rect x="12" y="28" width="76" height="52" rx="6" fill="#fff" /><path d="M12 32L50 60L88 32" stroke="#D2477F" strokeWidth="4" fill="none" /><circle cx="50" cy="58" r="7" fill="#D2477F" /></>;
    case 'question': return <text x="50" y="86" fontSize="96" fontWeight="800" textAnchor="middle" fill="#fff" stroke="#534AB7" strokeWidth="5" paintOrder="stroke">?</text>;
    case 'mask': return <><path d="M12 38Q50 20 88 38Q86 70 66 76Q56 78 50 66Q44 78 34 76Q14 70 12 38Z" fill="#2B2F42" /><ellipse cx="34" cy="48" rx="9" ry="5" fill="#fff" transform="rotate(12 34 48)" /><ellipse cx="66" cy="48" rx="9" ry="5" fill="#fff" transform="rotate(-12 66 48)" /></>;
    case 'robot': return <><path d="M50 10V22" stroke="#7C93C4" strokeWidth="4" /><circle cx="50" cy="9" r="5" fill="#F2705A" /><rect x="26" y="22" width="48" height="36" rx="9" fill="#9FB4D9" /><circle cx="39" cy="38" r="6" fill="#2B2F42" /><circle cx="61" cy="38" r="6" fill="#2B2F42" /><path d="M40 50H60" stroke="#2B2F42" strokeWidth="3" strokeLinecap="round" /><rect x="34" y="62" width="32" height="26" rx="6" fill="#7C93C4" /></>;
    case 'clock': return <><circle cx="50" cy="50" r="36" fill="#fff" stroke="#2B2F42" strokeWidth="6" /><path d="M50 50V26M50 50L68 60" stroke="#2B2F42" strokeWidth="5" strokeLinecap="round" /><circle cx="50" cy="50" r="4" fill="#F2705A" /></>;
    case 'flask': return <><path d="M42 14H58V42L80 82a6 6 0 0 1-5 9H25a6 6 0 0 1-5-9L42 42Z" fill="#fff" fillOpacity=".55" stroke="#44506B" strokeWidth="5" strokeLinejoin="round" /><path d="M31 66H69L80 84a6 6 0 0 1-5 7H25a6 6 0 0 1-5-7Z" fill="#36C5A5" /><circle cx="44" cy="56" r="3" fill="#36C5A5" /><circle cx="56" cy="46" r="2.5" fill="#36C5A5" /></>;
    case 'plant': return <><path d="M32 66H68L62 90H38Z" fill="#C0762C" /><path d="M50 66V30" stroke="#2E9E5B" strokeWidth="5" /><ellipse cx="38" cy="42" rx="14" ry="7" fill="#3DBE6F" transform="rotate(-30 38 42)" /><ellipse cx="62" cy="34" rx="14" ry="7" fill="#3DBE6F" transform="rotate(30 62 34)" /><ellipse cx="50" cy="22" rx="6" ry="11" fill="#58D68D" /></>;
    case 'weather': return <><circle cx="38" cy="38" r="16" fill="#FFC93C" /><g fill="#fff"><circle cx="46" cy="64" r="16" /><circle cx="64" cy="58" r="20" /><circle cx="78" cy="68" r="12" /><rect x="40" y="64" width="44" height="16" /></g></>;
    case 'burst': return <><polygon points="50,6 58,32 84,20 68,42 94,50 68,58 84,80 58,68 50,94 42,68 16,80 32,58 6,50 32,42 16,20 42,32" fill="#FF8A3D" /><circle cx="50" cy="50" r="16" fill="#FFD23F" /></>;
    case 'badge': return <><path d="M50 8L84 20V50C84 72 66 84 50 92C34 84 16 72 16 50V20Z" fill="#3A5FB0" /><polygon points="50,28 56,44 72,44 59,54 64,70 50,60 36,70 41,54 28,44 44,44" fill="#FFD23F" /></>;
    case 'vault': return <><rect x="14" y="16" width="72" height="72" rx="8" fill="#6B7690" /><circle cx="50" cy="52" r="22" fill="#44506B" stroke="#C9D1E0" strokeWidth="5" /><path d="M50 36V68M34 52H66" stroke="#C9D1E0" strokeWidth="4" strokeLinecap="round" /></>;
    case 'mic': return <><ellipse cx="50" cy="32" rx="16" ry="22" fill="#5B6780" /><path d="M36 28H64M36 38H64" stroke="#9AA6BD" strokeWidth="3" /><path d="M30 40a20 20 0 0 0 40 0" stroke="#44506B" strokeWidth="5" fill="none" /><rect x="47" y="60" width="6" height="22" fill="#44506B" /><rect x="34" y="80" width="32" height="7" rx="3" fill="#44506B" /></>;
    case 'curtains': return <><path d="M10 12H46Q34 50 40 90H10Z" fill="#B8323C" /><path d="M90 12H54Q66 50 60 90H90Z" fill="#C23A45" /><rect x="6" y="8" width="88" height="6" rx="3" fill="#F4C542" /></>;
    case 'house': return <><path d="M12 50L50 16L88 50Z" fill="#C0472F" /><rect x="24" y="48" width="52" height="40" fill="#F1DFB0" /><rect x="44" y="64" width="13" height="24" fill="#8B5A2B" /><rect x="30" y="56" width="10" height="10" fill="#8FC8F5" /><rect x="62" y="56" width="10" height="10" fill="#8FC8F5" /></>;
    case 'book': return <><path d="M50 28Q30 16 10 24V82Q30 74 50 84Z" fill="#FFF9E6" stroke="#8B5A2B" strokeWidth="3" /><path d="M50 28Q70 16 90 24V82Q70 74 50 84Z" fill="#FFF3D1" stroke="#8B5A2B" strokeWidth="3" /><path d="M20 38Q34 34 42 40M20 50Q34 46 42 52M58 40Q66 34 80 38M58 52Q66 46 80 50" stroke="#B9A27A" strokeWidth="2.5" fill="none" /></>;
    case 'duck': return <><ellipse cx="46" cy="64" rx="30" ry="22" fill="#FFD23F" /><circle cx="72" cy="36" r="15" fill="#FFD23F" /><path d="M84 36l14 4-14 6z" fill="#F28C28" /><circle cx="76" cy="32" r="3" fill="#2B2F42" /><path d="M30 62Q44 50 60 64Q44 78 30 62Z" fill="#F2BE1A" /></>;
    case 'cactus': return <><rect x="42" y="18" width="16" height="70" rx="8" fill="#3DA05A" /><path d="M42 54H30V38" stroke="#3DA05A" strokeWidth="10" strokeLinecap="round" fill="none" /><path d="M58 64H70V46" stroke="#3DA05A" strokeWidth="10" strokeLinecap="round" fill="none" /></>;
    case 'camel': return <><ellipse cx="46" cy="58" rx="28" ry="14" fill="#C99A5B" /><circle cx="34" cy="43" r="10" fill="#C99A5B" /><circle cx="54" cy="43" r="10" fill="#C99A5B" /><path d="M72 52Q86 38 80 22" stroke="#C99A5B" strokeWidth="10" strokeLinecap="round" fill="none" /><ellipse cx="85" cy="21" rx="10" ry="6" fill="#C99A5B" /><g fill="#B4833F"><rect x="22" y="68" width="5" height="22" /><rect x="34" y="68" width="5" height="22" /><rect x="56" y="68" width="5" height="22" /><rect x="68" y="68" width="5" height="22" /></g></>;
    case 'mountain': return <><path d="M6 88L38 22L58 54L70 36L94 88Z" fill="#6D7A99" /><path d="M38 22L47 40L38 35L29 40Z" fill="#fff" /><path d="M70 36L76 46L70 43L64 46Z" fill="#fff" /></>;
    case 'ferris': return <><circle cx="50" cy="46" r="34" stroke="#F2705A" strokeWidth="4" fill="none" /><path d="M50 12V80M16 46H84M26 22L74 70M74 22L26 70" stroke="#F2705A" strokeWidth="2.5" /><g fill="#FFC93C"><circle cx="50" cy="12" r="5" /><circle cx="84" cy="46" r="5" /><circle cx="50" cy="80" r="5" /><circle cx="16" cy="46" r="5" /></g><path d="M50 46L30 94M50 46L70 94" stroke="#44506B" strokeWidth="4" /></>;
    case 'key': return <><circle cx="30" cy="50" r="16" stroke="#F4C542" strokeWidth="8" fill="none" /><rect x="44" y="46" width="46" height="8" fill="#F4C542" /><rect x="72" y="54" width="6" height="13" fill="#F4C542" /><rect x="82" y="54" width="6" height="9" fill="#F4C542" /></>;
    case 'lantern': return <><circle cx="50" cy="52" r="40" fill="#FFE08A" opacity=".3" /><path d="M40 28Q50 8 60 28" stroke="#5B4B2B" strokeWidth="4" fill="none" /><rect x="36" y="28" width="28" height="48" rx="7" fill="#FFE08A" stroke="#5B4B2B" strokeWidth="4" /><rect x="34" y="74" width="32" height="8" rx="3" fill="#5B4B2B" /></>;
    case 'flag': return <><rect x="30" y="10" width="4" height="82" fill="#5B4B2B" /><path d="M34 14H86L76 34L86 54H34Z" fill="#E94F37" /></>;
    case 'dome': return <><rect x="8" y="34" width="9" height="54" fill="#EADFC6" /><path d="M7 34L12.5 20L18 34Z" fill="#C9A648" /><rect x="83" y="34" width="9" height="54" fill="#EADFC6" /><path d="M82 34L87.5 20L93 34Z" fill="#C9A648" /><rect x="22" y="68" width="56" height="20" fill="#F1E7CF" /><path d="M24 68a26 26 0 0 1 52 0Z" fill="#E8C45A" /><path d="M50 42V30" stroke="#C9A648" strokeWidth="3" /><circle cx="50" cy="27" r="4" fill="#C9A648" /></>;
    case 'moon': return <><circle cx="50" cy="50" r="34" fill="#FFF1C2" /><circle cx="64" cy="42" r="30" fill="#4F4496" opacity=".55" /></>;
    default: return <polygon points="50,6 60,40 94,50 60,60 50,94 40,60 6,50 40,40" fill="#FFD23F" />;
  }
}

function Backdrop({ env, tod, seed, uid, wall }: { env: Env; tod: Tod; seed: number; uid: string; wall: number }): ReactNode {
  const [s1, s2] = SKY[tod];
  const outdoor = env !== 'room' && env !== 'stage';
  const dark = tod === 'night' || tod === 'dusk';
  const ix = 90 + (seed % 220);
  return (
    <>
      <defs>
        <linearGradient id={`${uid}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s1} /><stop offset="1" stopColor={s2} /></linearGradient>
        <linearGradient id={`${uid}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={tod === 'day' || tod === 'dawn' ? '#3FA0E0' : '#3A5FB0'} /><stop offset="1" stopColor={tod === 'day' || tod === 'dawn' ? '#1E6FB8' : '#16295F'} /></linearGradient>
        <radialGradient id={`${uid}m`}><stop offset="0" stopColor={dark ? '#FFF1C2' : '#FFF6C9'} stopOpacity=".85" /><stop offset="1" stopColor={dark ? '#FFF1C2' : '#FFF6C9'} stopOpacity="0" /></radialGradient>
      </defs>
      {outdoor && (
        <>
          <rect width="400" height="400" fill={`url(#${uid}s)`} />
          {tod === 'night' && <g fill="#fff" opacity=".85">{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={(hash(`${seed}a${i}`) % 380) + 10} cy={(hash(`${seed}b${i}`) % 200) + 10} r={1.2 + (i % 3) * 0.6} />)}</g>}
          {tod !== 'overcast' && (
            <>
              <circle cx={ix} cy={155} r="95" fill={`url(#${uid}m)`} />
              <circle cx={ix} cy={155} r="34" fill={dark ? '#FFF1C2' : '#FFE27A'} />
            </>
          )}
          {(tod === 'day' || tod === 'overcast' || tod === 'dawn') && <g fill="#fff" opacity=".85"><ellipse cx={(ix + 150) % 360 + 20} cy="120" rx="38" ry="11" /><ellipse cx={(ix + 190) % 360 + 20} cy="108" rx="24" ry="9" /></g>}
        </>
      )}
      {env === 'sea' && (
        <>
          <path d={`M0 250 Q${ix} ${215} 400 250 Z`} fill={dark ? '#292C69' : '#5C7FA8'} opacity=".9" />
          <rect y="250" width="400" height="150" fill={`url(#${uid}w)`} />
          <g stroke="#fff" strokeOpacity=".3" strokeWidth="3.5" fill="none" strokeLinecap="round"><path d="M50 280q16-9 32 0t32 0" /><path d="M250 300q16-9 32 0t32 0" /><path d="M130 330q16-9 32 0t32 0" /><path d="M300 350q16-9 32 0t32 0" /></g>
        </>
      )}
      {env === 'hills' && (
        <>
          <path d="M0 270Q90 200 190 250T400 240V400H0Z" fill={dark ? '#34507A' : '#7CC070'} />
          <path d="M0 310Q120 250 240 300T400 290V400H0Z" fill={dark ? '#26406A' : '#4FA85A'} />
        </>
      )}
      {env === 'desert' && (
        <>
          <path d="M0 270Q110 215 220 262T400 250V400H0Z" fill={dark ? '#9A6A4A' : '#EBC27A'} />
          <path d="M0 320Q140 270 260 315T400 305V400H0Z" fill={dark ? '#7C523A' : '#D9A659'} />
        </>
      )}
      {env === 'mountain' && (
        <>
          <path d="M0 260L90 150L150 230L220 140L310 250L360 200L400 260V400H0Z" fill={dark ? '#4A5578' : '#8E9BB8'} />
          <path d="M90 150L108 176L90 170L74 178ZM220 140L240 170L220 163L202 172Z" fill="#fff" />
          <path d="M0 310Q130 270 250 308T400 300V400H0Z" fill={dark ? '#2F3A58' : '#6D7A99'} />
        </>
      )}
      {env === 'city' && (
        <>
          <g fill={tod === 'night' ? '#1A1F48' : dark ? '#2C2A66' : '#8FA2C4'}>
            {Array.from({ length: 9 }, (_, i) => { const h = 50 + (hash(`${seed}c${i}`) % 90); return <rect key={i} x={i * 46 - 6} y={262 - h} width="40" height={h + 10} />; })}
          </g>
          {tod === 'night' && <g fill="#FFE08A" opacity=".85">{Array.from({ length: 18 }, (_, i) => <rect key={i} x={(i % 9) * 46 + 6} y={206 + (hash(`${seed}d${i}`) % 40)} width="6" height="8" />)}</g>}
          <rect y="262" width="400" height="140" fill={tod === 'night' ? '#14173A' : dark ? '#3A3566' : '#B9C3D6'} />
        </>
      )}
      {env === 'room' && (
        <>
          <rect width="400" height="400" fill={`hsl(${wall} 55% 86%)`} />
          <rect y="270" width="400" height="130" fill={`hsl(${wall} 35% 58%)`} />
          <rect y="266" width="400" height="8" fill={`hsl(${wall} 30% 46%)`} />
          <rect x="70" y="120" width="70" height="56" rx="6" fill="#BFE3FF" stroke={`hsl(${wall} 30% 46%)`} strokeWidth="6" />
          <path d="M105 120V176M70 148H140" stroke={`hsl(${wall} 30% 46%)`} strokeWidth="4" />
        </>
      )}
      {env === 'stage' && (
        <>
          <rect width="400" height="400" fill={`hsl(${wall} 45% 16%)`} />
          <path d="M200 40L120 270H280Z" fill="#FFF1C2" opacity=".18" />
          <ellipse cx="200" cy="272" rx="92" ry="14" fill="#FFF1C2" opacity=".25" />
          <rect y="270" width="400" height="130" fill={`hsl(${wall} 35% 28%)`} />
          <path d="M0 0H70Q52 130 60 280H0Z" fill="#B8323C" /><path d="M400 0H330Q348 130 340 280H400Z" fill="#B8323C" />
        </>
      )}
    </>
  );
}

export interface SceneProps {
  /** Seri (varsayılan lexo-lexa). 'kutsal-yolculuk' için bölüm bazlı elle seçilmiş sahne planı kullanılır. */
  series?: string;
  season: number;
  episode: number;
  /** Bu sahneye özgü metin (sayfa metni ya da bölüm başlığı + kelimeleri). */
  text?: string;
  /** Sahnede eşleşme çıkmazsa ortam/nesne bölüm bilgisinden gelir. */
  chapterText?: string;
  /** Aynı bölümdeki farklı sayfaların birbirinden ayrışması için. */
  variant?: number;
  /** true: karakterler (Lexo, Lexa, yardımcılar) + sayfa metnine göre ortam/saat/nesne/hava. */
  cast?: boolean;
  className?: string;
}

export function Scene({ series, season, episode, text = '', chapterText = '', variant = 0, cast = false, className }: SceneProps) {
  const uid = useId().replace(/:/g, '');
  const t = text.toLowerCase();
  const ct = chapterText.toLowerCase();
  const seed = hash(`${season}:${episode}:${variant}`);
  const ky = series === 'kutsal-yolculuk' ? kyPlan(season, episode) : null;
  const env = ky ? ky.env : pickEnv(`${t} ${ct}`.trim() || ' ', season);
  const todList: Tod[] = env === 'sea' ? ['dusk', 'night', 'day', 'dawn'] : env === 'city' && season === 5 ? ['night'] : ['day', 'dusk', 'dawn', 'day'];
  let tod: Tod = todList[seed % todList.length];
  if (ky) {
    // Bölüm kapağı planlı saati kullanır; aynı bölümün sonraki sayfaları saati döndürerek ayrışır.
    const cycle: Tod[] = ['day', 'dusk', 'dawn', 'night'];
    tod = variant === 0 ? ky.tod : ky.tod === 'overcast' ? 'overcast' : cycle[(cycle.indexOf(ky.tod) + variant) % cycle.length];
  } else if (/storm|thunder|rain/.test(`${t} ${ct}`)) tod = 'overcast';
  const m = ky ? ky.motif : pickMotif(t) ?? pickMotif(ct) ?? FALLBACK[hash(`${season}:${episode}`) % FALLBACK.length];
  const wall = (season * 47 + episode * 13) % 360;
  if (cast) {
    const pageText = text || chapterText;
    const pe = envFromText(pageText);
    const pt = todFromText(pageText);
    const pm = ky ? kyMotifFromText(pageText) : pickMotif(t);
    const env2: Env = pe ?? env;
    const tod2: Tod = pt ?? tod;
    const m2 = pm ?? m;
    const seed2 = hash(`${season}:${episode}:${variant}:${t.length}`);
    const lay = layoutCast({ series: series ?? 'lexo-lexa', season, text: pageText, seed: seed2 });
    const wx = weatherOf(pageText);
    return (
      <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-hidden="true">
        <Backdrop env={env2} tod={tod2} seed={seed2} uid={uid} wall={wall} />
        <g transform={`translate(${lay.motifX - 50 * lay.motifScale} ${200 - 50 * lay.motifScale}) scale(${lay.motifScale})`} opacity=".95">{(ky && kyMotif(m2)) || motif(m2)}</g>
        {lay.node}
        {wx && <Weather kind={wx} seed={seed2} />}
      </svg>
    );
  }
  const flip = variant % 2 === 1;
  return (
    <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-hidden="true">
      <Backdrop env={env} tod={tod} seed={seed} uid={uid} wall={wall} />
      <ellipse cx="200" cy="272" rx="70" ry="9" fill="#000" opacity=".15" />
      <g transform={flip ? 'translate(270 128) scale(-1.4 1.4)' : 'translate(130 128) scale(1.4)'}>{(ky && kyMotif(m)) || motif(m)}</g>
    </svg>
  );
}
