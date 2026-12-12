// kidsGames.ts — /cocuk oyun şeridi kategori adları (13 Aralık 2026). 13 dil.
import type { Locale } from './i18n';

export interface KidsGameCats { adventure: string; choose: string; write: string; listen: string; match: string }

export const KIDS_GAME_CATS: Record<Locale, KidsGameCats> = {
  "tr": {
    "adventure": "Macera oyunları",
    "choose": "Seç ve bil",
    "write": "Yaz ve kur",
    "listen": "Dinle ve söyle",
    "match": "Eşleştir ve çöz"
  },
  "en": {
    "adventure": "Adventure games",
    "choose": "Pick and know",
    "write": "Type and build",
    "listen": "Listen and speak",
    "match": "Match and solve"
  },
  "ar": {
    "adventure": "ألعاب المغامرة",
    "choose": "اختر واعرف",
    "write": "اكتب وركّب",
    "listen": "استمع وتحدّث",
    "match": "طابق وحُلّ"
  },
  "ru": {
    "adventure": "Игры-приключения",
    "choose": "Выбирай и знай",
    "write": "Пиши и собирай",
    "listen": "Слушай и говори",
    "match": "Соединяй и решай"
  },
  "de": {
    "adventure": "Abenteuerspiele",
    "choose": "Wählen und wissen",
    "write": "Schreiben und bauen",
    "listen": "Hören und sprechen",
    "match": "Verbinden und lösen"
  },
  "fr": {
    "adventure": "Jeux d'aventure",
    "choose": "Choisis et sache",
    "write": "Écris et construis",
    "listen": "Écoute et parle",
    "match": "Relie et résous"
  },
  "es": {
    "adventure": "Juegos de aventura",
    "choose": "Elige y sabe",
    "write": "Escribe y arma",
    "listen": "Escucha y habla",
    "match": "Une y resuelve"
  },
  "it": {
    "adventure": "Giochi di avventura",
    "choose": "Scegli e sai",
    "write": "Scrivi e costruisci",
    "listen": "Ascolta e parla",
    "match": "Abbina e risolvi"
  },
  "ja": {
    "adventure": "ぼうけんゲーム",
    "choose": "えらんで答える",
    "write": "書いて組み立てる",
    "listen": "きいて、話す",
    "match": "むすんで解く"
  },
  "pt": {
    "adventure": "Jogos de aventura",
    "choose": "Escolha e saiba",
    "write": "Escreva e monte",
    "listen": "Ouça e fale",
    "match": "Combine e resolva"
  },
  "nl": {
    "adventure": "Avontuurlijke spellen",
    "choose": "Kies en weet",
    "write": "Schrijf en bouw",
    "listen": "Luister en spreek",
    "match": "Koppel en los op"
  },
  "ko": {
    "adventure": "모험 게임",
    "choose": "골라서 맞히기",
    "write": "쓰고 만들기",
    "listen": "듣고 말하기",
    "match": "짝짓고 풀기"
  },
  "zh": {
    "adventure": "冒险游戏",
    "choose": "选一选，答一答",
    "write": "写一写，拼一拼",
    "listen": "听一听，说一说",
    "match": "配一配，解一解"
  }
};
