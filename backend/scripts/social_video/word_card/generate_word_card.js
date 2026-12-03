/**
 * generate_word_card.js — Lexis "günün kelimesi" sosyal medya kartı üretici.
 *
 * Instagram feed + Threads paylaşımları için kullanılan, HyperFrames günlük
 * videolarıyla AYNI görsel dili (koyu lacivert #060D1F zemin, altın #FFC93C
 * vurgu, "L" logosu, Noto Sans) kullanan statik PNG kart üretir.
 *
 * Kullanım:
 *   node generate_word_card.js '<JSON>' <output.png>
 *
 * JSON alanları:
 *   word            (zorunlu)  - büyük gösterilecek kelime
 *   level           (opsiyonel) - örn. "A2"; verilmezse rozet hiç gösterilmez
 *   meaningTarget   (zorunlu)  - kelimenin kendi dilindeki anlamı/tanımı (örn. İngilizce tanım)
 *   meaningNative   (zorunlu)  - ana dildeki (çoğunlukla Türkçe) karşılığı
 *   chipTarget      (opsiyonel, varsayılan "EN") - üstteki dil etiketi
 *   chipNative      (opsiyonel, varsayılan "TR") - alttaki dil etiketi
 *   rtl             (opsiyonel, bool) - Arapça gibi sağdan-sola diller için kelimeyi RTL hizala
 *
 * 2026-12-01: Kullanıcı onayıyla standing tasarım olarak kabul edildi
 * (/areas/lexis-instagram_post-otomasyon-notlari.md ve lexis-threads-otomasyon-notlari.md'ye bakın).
 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function main() {
  const [, , jsonArg, outPath] = process.argv;
  if (!jsonArg || !outPath) {
    console.error('Usage: node generate_word_card.js \'<JSON>\' <output.png>');
    process.exit(1);
  }
  const data = JSON.parse(jsonArg);
  const templatePath = path.resolve(__dirname, 'card_template.html');
  let html = fs.readFileSync(templatePath, 'utf8');

  html = html
    .replace('__WORD__', esc(data.word))
    .replace('__LEVEL__', esc(data.level || ''))
    .replace('__CHIP_TARGET__', esc(data.chipTarget || 'EN'))
    .replace('__MEANING_TARGET__', esc(data.meaningTarget))
    .replace('__CHIP_NATIVE__', esc(data.chipNative || 'TR'))
    .replace('__MEANING_NATIVE__', esc(data.meaningNative));

  if (!data.level) {
    html = html.replace('style="display:none"', 'style="display:none"'); // kalır gizli
  } else {
    html = html.replace('id="level" style="display:none"', 'id="level"');
  }
  if (data.rtl) {
    html = html.replace('id="word"', 'id="word" class2="rtl"').replace('class="word"', 'class="word rtl"');
  }

  const tmpHtml = path.resolve(__dirname, '_tmp_render.html');
  fs.writeFileSync(tmpHtml, html, 'utf8');

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 800 }, deviceScaleFactor: 2 });
  await page.goto('file://' + tmpHtml);
  await page.waitForTimeout(350); // webfont yüklenmesi için
  await page.locator('#card').screenshot({ path: path.resolve(outPath) });
  await browser.close();
  fs.unlinkSync(tmpHtml);
  console.log('OK:', outPath);
}

main().catch((e) => { console.error(e); process.exit(1); });
