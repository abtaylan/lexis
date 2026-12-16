// storyGlobeData.ts — "Lexo & Lexa ile tanış" küre bölümü verisi (16 Aralık 2026).
// Rota ve karakterler content/lexo-lexa/<slug>/ belgelerinden. Yeni hikâye eklemek: STORY_GEO'ya satır + lexoLexaStrings'e storyN başlığı.
// Özet/tarih/rol metinleri şimdilik TR + EN; diğer diller EN'e düşer (pickText).
import type { Locale } from './i18n';

export type L2 = { tr: string; en: string };
export type StoryGeo = {
  n: number; c: string; pos: [number, number]; fake?: 1; lv: string; s0: number;
  h: L2; hist: L2;
  r: [string, number, number][];
  ch: [string, L2, ('lexo' | 'lexa')?][];
};
export const pickText = (x: L2, locale: Locale, tr11?: Partial<Record<Locale, string>>) =>
  locale === 'tr' ? x.tr : (tr11?.[locale] ?? x.en);

export const STORY_GEO: StoryGeo[] = [
{n:1,c:'#FF8A3D',pos:[18,-34],fake:1,lv:'',s0:1,
 h:{tr:'Her şey Lexis Şehri\'nde başlar: bir gemi, dünya çapında bir yarışma ve iki kardeş. Bu hikâye gerçek bir haritada değil, kelimelerin kurduğu bir dünyada geçer.',en:'It all begins in Lexis City: a ship, a world-wide contest and two siblings. This story lives in a world built from words, not on a real map.'},
 hist:{tr:'Yolculuk burada başlar; sonraki 10 hikâye, dünyanın gerçek yollarında devam eder.',en:'The journey starts here; the next 10 stories continue along the real roads of the world.'},
 r:[['Lexis City',18,-34]],
 ch:[['Lexo',{tr:'Abi',en:'Big brother'},'lexo'],['Lexa',{tr:'Kardeş',en:'Little sister'},'lexa'],['Kaptan Rook',{tr:'Gemi kaptanı',en:'Ship captain'}]]},
{n:2,c:'#14B8A6',pos:[31.8,35.2],lv:'A1→C2',s0:10,
 h:{tr:'Lexo ve Lexa, dedelerinin yarım kalmış yolculuk defterini tamamlamak için İstanbul\'dan yola çıkar. Her şehirde defterin bir sayfası yazılır.',en:'Lexo and Lexa set out from Istanbul to finish their grandfather\'s unfinished travel notebook. A new page is written in every city.'},
 hist:{tr:'Konya\'dan Kudüs\'e, Halep\'ten Medine\'ye: şehirler tarih, yemek ve misafirperverlik üzerinden anlatılır.',en:'From Konya to Jerusalem, from Aleppo to Medina: cities are told through history, food and hospitality.'},
 r:[['İstanbul',41.0,28.98],['Konya',37.87,32.49],['Şanlıurfa',37.16,38.79],['Halep',36.2,37.16],['Şam',33.51,36.29],['Kudüs',31.77,35.21],['Medine',24.47,39.61],['Mekke',21.42,39.83]],
 ch:[['Lexo',{tr:'Abi',en:'Big brother'},'lexo'],['Lexa',{tr:'Kardeş',en:'Little sister'},'lexa'],['Zeytin',{tr:'Yeşil kedi',en:'Green cat'}],['Dede',{tr:'Defterin sahibi',en:'Owner of the notebook'}]]},
{n:3,c:'#2FB8A8',pos:[37.9,-4.8],lv:'A2→C2',s0:19,
 h:{tr:'Dede\'nin ikinci defteri Tanca\'dan başlar; kardeşler, İngilizceye uzak yollardan gelmiş kelimelerin izini sürer ve yol Fes\'te biter.',en:'Grandpa\'s second notebook starts in Tangier; the siblings trace words that reached English by far-away roads, ending in Fez.'},
 hist:{tr:'Kurtuba\'nın kemerlerinden Gırnata\'nın saraylarına: yapılar kalır, kelimeler ve zanaat yola devam eder.',en:'From the arches of Córdoba to the palaces of Granada: buildings remain, words and crafts keep traveling.'},
 r:[['Tanca',35.77,-5.80],['Kurtuba',37.89,-4.78],['İşbiliye',37.39,-5.98],['Tuleytula',39.86,-4.02],['Gırnata',37.18,-3.6],['Mursiye',37.98,-1.13],['Şafşavan',35.17,-5.27],['Fes',34.03,-5.0]],
 ch:[['Lexo',{tr:'Abi',en:'Big brother'},'lexo'],['Lexa',{tr:'Kardeş',en:'Little sister'},'lexa'],['Zeytin',{tr:'Yeşil kedi',en:'Green cat'}],['İdris & Amina',{tr:'Tanca balıkçısı ve torunu',en:'Tangier fisher & granddaughter'}]]},
{n:4,c:'#3F62F5',pos:[42.0,21.4],lv:'A2→C2',s0:28,
 h:{tr:'Dede\'nin üçüncü defteri Fes\'te kapanır, Edirne damgalı bir paket gelir. Lexo ve Lexa Edirne\'den Mostar\'a köprüler ve zanaatla yürür.',en:'Grandpa\'s third notebook closes in Fez and a parcel stamped Edirne arrives. Lexo and Lexa walk from Edirne to Mostar along bridges and crafts.'},
 hist:{tr:'Köprü; insanları, ustalığı ve kelimeleri birbirine bağlar. Her durakta bir köprü, bir usta, bir hikâye.',en:'A bridge links people, craft and words. Every stop has a bridge, a master and a story.'},
 r:[['Edirne',41.68,26.55],['Filibe',42.14,24.75],['Sofya',42.7,23.32],['Üsküp',41.99,21.43],['Ohri',41.12,20.8],['Berat',40.7,19.95],['Prizren',42.21,20.74],['Saraybosna',43.86,18.41],['Mostar',43.34,17.81]],
 ch:[['Lexo',{tr:'Abi',en:'Big brother'},'lexo'],['Lexa',{tr:'Kardeş',en:'Little sister'},'lexa'],['Zeytin',{tr:'Yeşil kedi',en:'Green cat'}],['Ali Usta & Elena',{tr:'Üsküp bakırcısı ve kızı',en:'Skopje coppersmith & daughter'}]]},
{n:5,c:'#EC4899',pos:[39.65,66.97],lv:'A2→C2',s0:37,
 h:{tr:'Dede\'nin dördüncü defteri, Taşkent\'ten Hive\'ye ipeğin, kâğıdın ve yıldızların izini sürer.',en:'Grandpa\'s fourth notebook follows silk, paper and stars from Tashkent to Khiva.'},
 hist:{tr:'Semerkant\'ta Uluğ Bey\'in gözlemevi, Hive\'de cebirin kökleri: ilim, yıldızlara ve kâğıda bakarak büyüdü.',en:'Ulugh Beg\'s observatory in Samarkand, the roots of algebra in Khiva: learning grew by looking at stars and paper.'},
 r:[['Taşkent',41.3,69.24],['Fergana',40.38,71.78],['Semerkant',39.65,66.97],['Buhara',39.77,64.42],['Hive',41.38,60.36]],
 ch:[['Lexo',{tr:'Abi',en:'Big brother'},'lexo'],['Lexa',{tr:'Kardeş',en:'Little sister'},'lexa'],['Zeytin',{tr:'Yeşil kedi',en:'Green cat'}],['Uluğ Bey',{tr:'Tarihî bilgin',en:'Historical scholar'}]]},
{n:6,c:'#D97706',pos:[42.75,75.25],lv:'A2→C2',s0:46,
 h:{tr:'Oş\'tan Tanrı Dağları\'na, Kaşgar\'dan Türkistan\'a: Türkçenin izini süren yolculuk bir yurt sofrasında son bulur.',en:'From Osh to the Tian Shan, from Kashgar to Turkistan: a journey in the footsteps of Turkic words ends at a feast of the steppe.'},
 hist:{tr:'Kaşgarlı Mahmud\'un sözlüğü ve Yusuf Has Hacib\'in kitabı, dilin yazıya geçtiği büyük duraklardır.',en:'Mahmud al-Kashgari\'s dictionary and Yusuf Has Hajib\'s book are landmarks where language met the page.'},
 r:[['Oş',40.53,72.8],['Naryn',41.43,75.99],['Kaşgar',39.47,75.99],['Balasagun',42.75,75.25],['Taraz',42.9,71.37],['Otrar',42.85,68.3],['Türkistan',43.3,68.25]],
 ch:[['Lexo',{tr:'Abi',en:'Big brother'},'lexo'],['Lexa',{tr:'Kardeş',en:'Little sister'},'lexa'],['Zeytin',{tr:'Yeşil kedi',en:'Green cat'}],['Aybek & Gülnar',{tr:'Yol dostları',en:'Friends on the road'}]]},
{n:7,c:'#E11D48',pos:[28.6,77.2],lv:'A2→C2',s0:55,
 h:{tr:'Pamir\'dan Belh\'e, Herat\'tan Delhi\'ye: bahçeler, kitaplar ve çok dillilik; gül kırmızısı bir defterin yolculuğu.',en:'From the Pamirs to Balkh, from Herat to Delhi: gardens, books and many languages; the journey of a rose-red notebook.'},
 hist:{tr:'Nevâî\'nin iki dili, Biruni\'nin Hint dilini öğrenmesi, Babür\'ün bahçeleri: kitap ve bahçe, yol boyunca birlikte büyür.',en:'Navai\'s two languages, Biruni learning an Indian tongue, Babur\'s gardens: books and gardens grow together along the way.'},
 r:[['Belh',36.76,66.9],['Herat',34.35,62.2],['Gazne',33.55,68.42],['Kabil',34.53,69.17],['Lahor',31.55,74.34],['Delhi',28.61,77.21],['Agra',27.18,78.02],['Hayderabad',17.39,78.49],['Gucerat',23.02,72.57]],
 ch:[['Lexo',{tr:'Abi',en:'Big brother'},'lexo'],['Lexa',{tr:'Kardeş',en:'Little sister'},'lexa'],['Zeytin',{tr:'Yeşil kedi',en:'Green cat'}],['Babür',{tr:'Tarihî kişi',en:'Historical figure'}]]},
{n:8,c:'#0E7490',pos:[6.5,76],lv:'A2→C2',s0:64,
 h:{tr:'Muson rüzgârı Lexo ve Lexa\'yı Kalikut\'tan Çin\'e, oradan Hürmüz, Aden ve Doğu Afrika kıyısına taşır.',en:'The monsoon carries Lexo and Lexa from Calicut to China, then to Hormuz, Aden and the East African coast.'},
 hist:{tr:'Denizde kelimeler de yolculuk eder: çömlekler, baharatlar ve hikâyelerle birlikte limandan limana.',en:'At sea, words travel too: with pots, spices and stories, from harbor to harbor.'},
 r:[['Kalikut',11.25,75.78],['Seylan',6.93,79.85],['Açe',5.55,95.32],['Malakka',2.19,102.25],['Cava',-6.97,110.42],['Nankin',32.06,118.8],['Kanton',23.13,113.26],['Zeytun',24.87,118.68],['Hürmüz',27.1,56.46],['Aden',12.78,45.03],['Cidde',21.49,39.17],['Malindi',-3.22,40.12]],
 ch:[['Lexo',{tr:'Abi',en:'Big brother'},'lexo'],['Lexa',{tr:'Kardeş',en:'Little sister'},'lexa'],['Tarık',{tr:'Gemici çocuk',en:'Sailor boy'}],['Mei',{tr:'Çinli çömlekçi kız',en:'Potter girl from China'}]]},
{n:9,c:'#CA8A04',pos:[16.77,-3.0],lv:'A2→C2',s0:73,
 h:{tr:'Swahili kıyısından Sahra kervanlarına, Timbuktu\'nun kitap şehrinden Mali\'ye: bilgi ve paylaşmanın yolu.',en:'From the Swahili coast to the Sahara caravans, from the book city of Timbuktu to Mali: a road of knowledge and sharing.'},
 hist:{tr:'Timbuktu\'da el yazmaları ve kütüphaneler; Cenne\'de çamurdan cami, ortak bakımın gücü.',en:'Manuscripts and libraries in Timbuktu; the mud mosque in Djenné, a symbol of shared care.'},
 r:[['Malindi',-3.22,40.12],['Kilwa',-8.96,39.51],['Zanzibar',-6.16,39.19],['Harar',9.31,42.12],['Agadez',16.97,7.99],['Gao',16.27,-0.04],['Cenne',13.91,-4.55],['Timbuktu',16.77,-3.0],['Mali',11.45,-8.83],['Kahire',30.04,31.24]],
 ch:[['Lexo',{tr:'Abi',en:'Big brother'},'lexo'],['Lexa',{tr:'Kardeş',en:'Little sister'},'lexa'],['Juma',{tr:'Swahili balıkçı çocuk',en:'Swahili fisher boy'}],['Aisha',{tr:'Timbuktulu kâtip kız',en:'Scribe girl of Timbuktu'}]]},
{n:10,c:'#0369A1',pos:[35.7,10.1],lv:'A2→C2',s0:82,
 h:{tr:'Kahire\'nin Ezher\'inden İskenderiye\'ye, Kayravan\'dan Cezayir\'e: ilim halkaları, şifahaneler ve hayır geleneği.',en:'From Cairo\'s Al-Azhar to Alexandria, from Kairouan to Algiers: study circles, hospitals and charity.'},
 hist:{tr:'Bilgi paylaştıkça çoğalır: Ezher, Zeytuna ve İbn Haldun bu yolun ışıklı kapılarıdır.',en:'Knowledge grows as it is shared: Al-Azhar, Zaytuna and Ibn Khaldun are the bright gates of this road.'},
 r:[['Kahire',30.04,31.24],['İskenderiye',31.2,29.92],['Kayravan',35.68,10.1],['Tunus',36.81,10.18],['Cezayir',36.75,3.06]],
 ch:[['Lexo',{tr:'Abi',en:'Big brother'},'lexo'],['Lexa',{tr:'Kardeş',en:'Little sister'},'lexa'],['Yasin',{tr:'Kahireli simitçi çocuk',en:'Simit-seller boy of Cairo'}],['Nur',{tr:'Tunuslu hattat kız',en:'Calligrapher girl of Tunis'}]]},
{n:11,c:'#1E40AF',pos:[33.3,44.4],lv:'A2→C2',s0:91,
 h:{tr:'Bağdat\'ın Yuvarlak Şehri\'nden Tebriz\'in Kapalı Çarşısı\'na: çeviri, bilim ve şiirin yolu.',en:'From Baghdad\'s Round City to Tabriz\'s covered bazaar: a road of translation, science and poetry.'},
 hist:{tr:'Beytülhikme\'de dünyanın bilgisi çevrildi ve paylaşıldı; Hayyam ve Attâr\'ın Nişabur\'u, İsfahan çinileri, Şiraz gülleri yolda bekler.',en:'In the House of Wisdom, the knowledge of the world was translated and shared; Khayyam and Attar\'s Nishapur, Isfahan tiles and Shiraz roses await.'},
 r:[['Bağdat',33.31,44.37],['Samarra',34.2,43.87],['Basra',30.51,47.78],['Nişabur',36.21,58.8],['İsfahan',32.65,51.67],['Şiraz',29.59,52.58],['Tebriz',38.08,46.29]],
 ch:[['Lexo',{tr:'Abi',en:'Big brother'},'lexo'],['Lexa',{tr:'Kardeş',en:'Little sister'},'lexa'],['Harun',{tr:'Bağdatlı kâğıtçı çocuk',en:'Paper-maker boy of Baghdad'}],['Shirin',{tr:'İsfahanlı çini ustasının kızı',en:'Tile master\'s daughter, Isfahan'}]]},
{n:12,c:'#0F766E',pos:[40.4,49.9],lv:'A2→C2',s0:100,
 h:{tr:'Dede\'nin on ikinci defteri Kafkasya\'dan Kazan\'a, Kırım\'a uzanır: ortak dil, öğretmenlik ve okullar yolu.',en:'Grandpa\'s twelfth notebook leads north through the Caucasus, along the Volga and across Crimea: a road of shared language, teaching and schools.'},
 hist:{tr:'Nizami\'nin şiirleri, Şeki\'nin ipek yolu, İbn Fadlan\'ın Bulgar yolculuğu ve Gaspıralı\'nın yeni usul okulları: dilde, fikirde, işte birlik.',en:'Nizami\'s poems, Shaki\'s silk road, Ibn Fadlan\'s journey to Bulgar and Gaspirali\'s new-method schools: "unity in language, thought and deed".'},
 r:[['Gence',40.68,46.36],['Şeki',41.19,47.17],['Bakü',40.41,49.87],['Derbent',42.06,48.29],['Bulgar',54.97,49.06],['Kazan',55.79,49.11],['Başkurdistan',54.73,55.96],['Bahçesaray',44.75,33.88],['Kefe',45.03,35.38]],
 ch:[['Lexo',{tr:'Abi',en:'Big brother'},'lexo'],['Lexa',{tr:'Kardeş',en:'Little sister'},'lexa'],['Elnur',{tr:'Şekili ipek böceği çocuğu',en:'Silkworm boy of Shaki'}],['Gülsüm',{tr:'Kazanlı öğretmen kızı',en:"Teacher's daughter, Kazan"}]]},
{n:13,c:'#B45309',pos:[39.75,37.0],lv:'A2→C2',s0:109,
 h:{tr:'Dünyayı dolaşan defter evine döner: Sinop\'tan İstanbul\'a, hizmet, adalet ve vakıf kültürü yolu.',en:'The notebook that traveled the world comes home: from Sinop to Istanbul, a road of service, justice and charitable foundations.'},
 hist:{tr:'Çivisiz cami, müzikle şifa veren bimarhaneler, Selçuklu kervansarayları, Söğüt, Bursa ve Selimiye: halka, başladığı yerde, İstanbul\'da kapanır.',en:'The nail-free wooden mosque, hospitals that healed with music, Seljuk caravanserais, Söğüt, Bursa and Selimiye: the circle closes where it began, in Istanbul.'},
 r:[['Sinop',42.03,35.15],['Kastamonu',41.38,33.78],['Amasya',40.65,35.83],['Sivas',39.75,37.02],['Divriği',39.37,38.11],['Kayseri',38.73,35.49],['Ahlat',38.75,42.49],['Söğüt',40.02,30.18],['İznik',40.43,29.72],['Bursa',40.19,29.06],['Manisa',38.61,27.43],['Edirne',41.68,26.55],['İstanbul',41.0,28.98]],
 ch:[['Lexo',{tr:'Abi',en:'Big brother'},'lexo'],['Lexa',{tr:'Kardeş',en:'Little sister'},'lexa'],['Efe',{tr:'Sinoplu balıkçı çocuk',en:'Sinop fisher boy'}],['Selma',{tr:'Kayserili kervansaray bekçisinin kızı',en:"Caravanserai keeper's daughter, Kayseri"}]]},
];
export interface StoryGlobeUi { hint: string; hist: string; route: string; chars: string; level: string; fake: string; cap: string; close: string }
export const STORY_GLOBE_UI: Record<Locale, StoryGlobeUi> = {
  tr: { hint: 'Sürükle · bir noktaya dokun', hist: 'TARİHTEN BİR İZ', route: 'YOLCULUK DURAKLARI', chars: 'KARAKTERLER', level: 'Seviye', fake: 'Gerçek bir yer değil', cap: 'Bölge · sürükleyerek döndür', close: 'Kapat' },
  en: { hint: 'Drag · tap a point', hist: 'A TRACE OF HISTORY', route: 'STOPS ON THE ROAD', chars: 'CHARACTERS', level: 'Level', fake: 'Not a real place', cap: 'Region · drag to rotate', close: 'Close' },
  de: { hint: 'Ziehen · Punkt antippen', hist: 'EINE SPUR DER GESCHICHTE', route: 'STATIONEN DER REISE', chars: 'FIGUREN', level: 'Niveau', fake: 'Kein realer Ort', cap: 'Region · zum Drehen ziehen', close: 'Schließen' },
  fr: { hint: 'Glisse · touche un point', hist: 'UNE TRACE D’HISTOIRE', route: 'ÉTAPES DU VOYAGE', chars: 'PERSONNAGES', level: 'Niveau', fake: 'Lieu imaginaire', cap: 'Région · glisse pour tourner', close: 'Fermer' },
  es: { hint: 'Arrastra · toca un punto', hist: 'UN RASTRO DE HISTORIA', route: 'PARADAS DEL VIAJE', chars: 'PERSONAJES', level: 'Nivel', fake: 'Lugar imaginario', cap: 'Región · arrastra para girar', close: 'Cerrar' },
  it: { hint: 'Trascina · tocca un punto', hist: 'UNA TRACCIA DI STORIA', route: 'TAPPE DEL VIAGGIO', chars: 'PERSONAGGI', level: 'Livello', fake: 'Luogo immaginario', cap: 'Regione · trascina per ruotare', close: 'Chiudi' },
  pt: { hint: 'Arraste · toque num ponto', hist: 'UM VESTÍGIO DA HISTÓRIA', route: 'PARADAS DA VIAGEM', chars: 'PERSONAGENS', level: 'Nível', fake: 'Lugar imaginário', cap: 'Região · arraste para girar', close: 'Fechar' },
  nl: { hint: 'Sleep · tik op een punt', hist: 'EEN SPOOR UIT DE GESCHIEDENIS', route: 'HALTES OP DE REIS', chars: 'PERSONAGES', level: 'Niveau', fake: 'Geen echte plek', cap: 'Regio · sleep om te draaien', close: 'Sluiten' },
  ru: { hint: 'Перетащи · коснись точки', hist: 'СЛЕД ИСТОРИИ', route: 'ОСТАНОВКИ ПУТИ', chars: 'ПЕРСОНАЖИ', level: 'Уровень', fake: 'Вымышленное место', cap: 'Регион · тяни, чтобы вращать', close: 'Закрыть' },
  ar: { hint: 'اسحب · المس نقطة', hist: 'أثر من التاريخ', route: 'محطات الرحلة', chars: 'الشخصيات', level: 'المستوى', fake: 'مكان خيالي', cap: 'المنطقة · اسحب للتدوير', close: 'إغلاق' },
  ja: { hint: 'ドラッグ・点をタップ', hist: '歴史の足あと', route: '旅の立ち寄り先', chars: '登場人物', level: 'レベル', fake: '架空の場所', cap: '地域・ドラッグで回転', close: '閉じる' },
  ko: { hint: '드래그 · 점을 탭하세요', hist: '역사의 흔적', route: '여정의 정거장', chars: '등장인물', level: '레벨', fake: '가상의 장소', cap: '지역 · 드래그하여 회전', close: '닫기' },
  zh: { hint: '拖动 · 点按圆点', hist: '历史的足迹', route: '旅途站点', chars: '角色', level: '级别', fake: '虚构之地', cap: '地区 · 拖动旋转', close: '关闭' },
};

// Durak adları TR yazılıyor; TR dışındaki dillerde İngilizce karşılığı gösterilir.
export const CITY_EN: Record<string, string> = {
  'İstanbul': 'Istanbul', 'Konya': 'Konya', 'Şanlıurfa': 'Şanlıurfa', 'Halep': 'Aleppo', 'Şam': 'Damascus', 'Kudüs': 'Jerusalem', 'Medine': 'Medina', 'Mekke': 'Mecca',
  'Tanca': 'Tangier', 'Kurtuba': 'Córdoba', 'İşbiliye': 'Seville', 'Tuleytula': 'Toledo', 'Gırnata': 'Granada', 'Mursiye': 'Murcia', 'Şafşavan': 'Chefchaouen', 'Fes': 'Fez',
  'Edirne': 'Edirne', 'Filibe': 'Plovdiv', 'Sofya': 'Sofia', 'Üsküp': 'Skopje', 'Ohri': 'Ohrid', 'Berat': 'Berat', 'Prizren': 'Prizren', 'Saraybosna': 'Sarajevo', 'Mostar': 'Mostar',
  'Taşkent': 'Tashkent', 'Fergana': 'Fergana', 'Semerkant': 'Samarkand', 'Buhara': 'Bukhara', 'Hive': 'Khiva',
  'Oş': 'Osh', 'Naryn': 'Naryn', 'Kaşgar': 'Kashgar', 'Balasagun': 'Balasagun', 'Taraz': 'Taraz', 'Otrar': 'Otrar', 'Türkistan': 'Turkistan',
  'Belh': 'Balkh', 'Herat': 'Herat', 'Gazne': 'Ghazni', 'Kabil': 'Kabul', 'Lahor': 'Lahore', 'Delhi': 'Delhi', 'Agra': 'Agra', 'Hayderabad': 'Hyderabad', 'Gucerat': 'Gujarat',
  'Kalikut': 'Calicut', 'Seylan': 'Ceylon', 'Açe': 'Aceh', 'Malakka': 'Malacca', 'Cava': 'Java', 'Nankin': 'Nanjing', 'Kanton': 'Canton', 'Zeytun': 'Zaytun', 'Hürmüz': 'Hormuz', 'Aden': 'Aden', 'Cidde': 'Jeddah', 'Malindi': 'Malindi',
  'Kilwa': 'Kilwa', 'Zanzibar': 'Zanzibar', 'Harar': 'Harar', 'Agadez': 'Agadez', 'Gao': 'Gao', 'Cenne': 'Djenné', 'Timbuktu': 'Timbuktu', 'Mali': 'Mali', 'Kahire': 'Cairo',
  'İskenderiye': 'Alexandria', 'Kayravan': 'Kairouan', 'Tunus': 'Tunis', 'Cezayir': 'Algiers',
  'Bağdat': 'Baghdad', 'Samarra': 'Samarra', 'Basra': 'Basra', 'Nişabur': 'Nishapur', 'İsfahan': 'Isfahan', 'Şiraz': 'Shiraz', 'Tebriz': 'Tabriz',
  'Gence': 'Ganja', 'Şeki': 'Shaki', 'Bakü': 'Baku', 'Derbent': 'Derbent', 'Bulgar': 'Bulgar', 'Kazan': 'Kazan', 'Başkurdistan': 'Bashkortostan', 'Bahçesaray': 'Bakhchysarai', 'Kefe': 'Kaffa',
  'Sinop': 'Sinop', 'Kastamonu': 'Kastamonu', 'Amasya': 'Amasya', 'Sivas': 'Sivas', 'Divriği': 'Divriği', 'Kayseri': 'Kayseri', 'Ahlat': 'Ahlat', 'Söğüt': 'Söğüt', 'İznik': 'Iznik', 'Bursa': 'Bursa', 'Manisa': 'Manisa',
  'Lexis City': 'Lexis City',
};
export const cityName = (n: string, locale: Locale) => (locale === 'tr' ? n : CITY_EN[n] ?? n);
