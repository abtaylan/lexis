// Sticker & Atölye manifesti: public/stickers içindeki dosyaları tarar, public/stickers/packs.json üretir.
// Yeni hikâyenin dosyalarını "<hikaye-id>-<tür>.(jpg|pdf)" adıyla bu klasöre koy; build'de paket kendiliğinden listelenir.
// Hikâye listesi/sıra/başlık: public/stickers/pack-titles.json = { "upcoming": <henüz duyurulmamış yolda olan hikâye sayısı>, "stories": [{ "id", "tr", "en", "icon" }] }.
// Listede olup dosyası olmayan hikâye "yakında" (items: []) görünür; listede olmayan ama dosyası olan hikâye "yeni" olarak sona eklenir.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'stickers');
if (!fs.existsSync(dir)) process.exit(0);
const files = fs.readdirSync(dir);
const KINDS = ['sticker', 'words', 'bookmark', 'cards', 'coloring', 'stamps', 'mosques'];
const kindOf = (rest) => {
  const m = /^(sticker|words|bookmarks?|cards|coloring|stamps|mosques)(?:-(all|\d+))?$/.exec(rest);
  if (!m) return null;
  return { kind: m[1].replace('bookmarks', 'bookmark'), tag: m[2] === 'all' ? 'S1–S9' : undefined };
};
const bases = new Map(); // base -> Set(ext)
for (const f of files) {
  const m = /^(.*)\.(jpg|pdf)$/.exec(f);
  if (!m) continue;
  if (!bases.has(m[1])) bases.set(m[1], new Set());
  bases.get(m[1]).add(m[2]);
}
const titlesPath = path.join(dir, 'pack-titles.json');
const raw = fs.existsSync(titlesPath) ? JSON.parse(fs.readFileSync(titlesPath, 'utf8')) : [];
const titles = Array.isArray(raw) ? raw : raw.stories ?? [];
const upcoming = Array.isArray(raw) ? 0 : raw.upcoming ?? 0;
const packs = new Map();
const wallpapers = [];
for (const [base, exts] of bases) {
  if (base.endsWith('-thumb')) continue;
  if (base.startsWith('wallpaper-')) { wallpapers.push({ kind: 'wallpaper', file: base, ext: 'jpg' }); continue; }
  const dash = base.indexOf('-');
  if (dash < 0) continue;
  const id = base.slice(0, dash);
  const k = kindOf(base.slice(dash + 1));
  if (!k || !exts.has('jpg')) continue; // önizleme (jpg) şart
  if (!packs.has(id)) packs.set(id, []);
  const item = { kind: k.kind, file: base, ext: exts.has('pdf') ? 'pdf' : 'jpg' };
  if (k.tag) item.tag = k.tag;
  packs.get(id).push(item);
}
const order = titles.map((t) => t.id);
const ids = [...new Set([...order, ...packs.keys()])].sort((a, b) => {
  const ia = order.indexOf(a), ib = order.indexOf(b);
  return (ia < 0 ? 1e6 : ia) - (ib < 0 ? 1e6 : ib) || a.localeCompare(b);
});
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const out = {
  upcoming,
  packs: ids.map((id) => {
    const t = titles.find((x) => x.id === id);
    const items = (packs.get(id) ?? []).sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || (a.tag ? 1 : 0) - (b.tag ? 1 : 0) || a.file.localeCompare(b.file));
    return { id, tr: t?.tr ?? cap(id), en: t?.en ?? cap(id), icon: t?.icon, isNew: !t || !!t.new, soon: items.length === 0, items };
  }),
  wallpapers: wallpapers.sort((a, b) => a.file.localeCompare(b.file)),
};
fs.writeFileSync(path.join(dir, 'packs.json'), JSON.stringify(out, null, 1));
console.log(`sticker packs: ${out.packs.filter((p) => !p.soon).length} paket (+${out.packs.filter((p) => p.soon).length} yakında), ${out.wallpapers.length} duvar kağıdı`);
