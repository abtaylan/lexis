// scriptWorkshop.ts — E3 "Yazı Sistemi Atölyesi" verisi ve motoru (saf). Mobil ve web kopyası birebir aynıdır.
// ko: jamo -> hece; ar: harf -> bitişik yazı; zh/ja: radikal ve parça -> karakter.
export type Script = 'ar' | 'ja' | 'ko' | 'zh';
export const SCRIPTS: { id: Script; label: string }[] = [
  { id: 'ar', label: 'العربية' }, { id: 'ja', label: '日本語' }, { id: 'ko', label: '한국어' }, { id: 'zh', label: '中文' },
];
export const SCRIPT_ROUNDS = 8;
const EXTRA_TILES = 3;

export interface ScriptItem { script: Script; target: string; parts: string[]; reading: string; concept: number }
export interface ScriptRound { item: ScriptItem; tiles: string[] }

const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];

export function jamoOf(syllable: string): string[] {
  const code = syllable.charCodeAt(0) - 0xac00;
  const out = [CHO[Math.floor(code / 588)], JUNG[Math.floor((code % 588) / 28)]];
  if (code % 28) out.push(JONG[code % 28]);
  return out;
}

// [kelime, okunuş, anlam sırası]
const KO: [string, string, number][] = [["물","mul",1],["책","chaek",0],["집","jip",2],["친구","chingu",3],["학교","hakgyo",4],["나무","namu",5],["하늘","haneul",6],["꽃","kkot",7],["빵","ppang",8],["우유","uyu",9],["산","san",10],["바다","bada",11],["달","dal",12],["별","byeol",13],["사랑","sarang",14],["선생님","seonsaengnim",15],["고양이","goyangi",16],["개","gae",17],["쌀","ssal",18],["손","son",19],["눈","nun",20],["비","bi",21],["불","bul",22],["문","mun",23]];
const AR: [string, string, number][] = [["كتاب","kitāb",0],["ماء","māʾ",1],["بيت","bayt",2],["صديق","ṣadīq",3],["مدرسة","madrasa",4],["شجرة","shajara",5],["سماء","samāʾ",6],["زهرة","zahra",7],["خبز","khubz",8],["حليب","ḥalīb",9],["جبل","jabal",10],["بحر","baḥr",11],["قمر","qamar",12],["نجمة","najma",13],["حب","ḥubb",14],["معلم","muʿallim",15],["قطة","qiṭṭa",16],["كلب","kalb",17],["أرز","aruzz",18],["يد","yad",19],["عين","ʿayn",20],["مطر","maṭar",21],["نار","nār",22],["باب","bāb",23]];
// [karakter, parçalar, okunuş, anlam sırası]
const ZH: [string, string[], string, number][] = [["明",["日","月"],"míng",24],["林",["木","木"],"lín",25],["森",["木","木","木"],"sēn",26],["好",["女","子"],"hǎo",27],["休",["亻","木"],"xiū",28],["男",["田","力"],"nán",29],["尖",["小","大"],"jiān",30],["安",["宀","女"],"ān",31],["字",["宀","子"],"zì",32],["家",["宀","豕"],"jiā",2],["炎",["火","火"],"yán",33],["岩",["山","石"],"yán",34],["多",["夕","夕"],"duō",35],["信",["亻","言"],"xìn",36],["思",["田","心"],"sī",37],["忘",["亡","心"],"wàng",38],["音",["立","日"],"yīn",39],["秋",["禾","火"],"qiū",40],["问",["门","口"],"wèn",41],["间",["门","日"],"jiān",42],["闻",["门","耳"],"wén",43],["鸣",["口","鸟"],"míng",44],["众",["人","人","人"],"zhòng",45],["尘",["小","土"],"chén",46],["泪",["氵","目"],"lèi",47],["妈",["女","马"],"mā",48],["坐",["人","人","土"],"zuò",49],["海",["氵","每"],"hǎi",11],["河",["氵","可"],"hé",52]];
const JA: [string, string[], string, number][] = [["明",["日","月"],"mei · akarui",24],["林",["木","木"],"hayashi",25],["森",["木","木","木"],"mori",26],["好",["女","子"],"kō · suki",27],["休",["亻","木"],"yasumu",28],["男",["田","力"],"otoko",29],["尖",["小","大"],"togaru",30],["安",["宀","女"],"an",31],["字",["宀","子"],"ji",32],["家",["宀","豕"],"ie",2],["炎",["火","火"],"honō",33],["岩",["山","石"],"iwa",34],["多",["夕","夕"],"ōi",35],["信",["亻","言"],"shin · shinjiru",36],["思",["田","心"],"omou",37],["忘",["亡","心"],"wasureru",38],["音",["立","日"],"oto",39],["秋",["禾","火"],"aki",40],["問",["門","口"],"tou · mon",41],["間",["門","日"],"aida",42],["聞",["門","耳"],"kiku",43],["鳴",["口","鳥"],"naku",44],["畑",["火","田"],"hatake",50],["峠",["山","上","下"],"tōge",51],["海",["氵","毎"],"umi",11],["河",["氵","可"],"kawa",52]];

export function scriptItems(script: Script): ScriptItem[] {
  if (script === 'ko') return KO.map(([target, reading, concept]) => ({ script, target, reading, concept, parts: [...target].flatMap(jamoOf) }));
  if (script === 'ar') return AR.map(([target, reading, concept]) => ({ script, target, reading, concept, parts: [...target] }));
  return (script === 'zh' ? ZH : JA).map(([target, parts, reading, concept]) => ({ script, target, parts, reading, concept }));
}

function shuffled<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function scriptRounds(script: Script): ScriptRound[] {
  const items = scriptItems(script);
  const all = [...new Set(items.flatMap((i) => i.parts))];
  return shuffled(items).slice(0, SCRIPT_ROUNDS).map((item) => ({
    item,
    tiles: shuffled([...item.parts, ...shuffled(all.filter((p) => !item.parts.includes(p))).slice(0, EXTRA_TILES)]),
  }));
}

/** İlk `count` parça yerleştirilmişken görünen yazı. */
export function scriptPreview(item: ScriptItem, count: number): string {
  if (count >= item.parts.length) return item.target;
  if (count === 0) return '';
  // Arapçada sondaki bağlayıcı, harfin bitişik biçimini gösterir.
  if (item.script === 'ar') return item.parts.slice(0, count).join('') + '\u200d';
  if (item.script !== 'ko') return item.parts.slice(0, count).join(' + ');
  let left = count;
  let out = '';
  for (const syllable of item.target) {
    const jamo = jamoOf(syllable);
    if (left < jamo.length) return out + jamo.slice(0, left).join('');
    out += syllable;
    left -= jamo.length;
  }
  return out;
}
