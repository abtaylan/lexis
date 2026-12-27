// lib/teachCertificate.ts — rozet simgeleri ve yazdırılabilir sertifika penceresi.
import type { BadgeKey } from './teachApi';
import type { TeachMotivationStrings } from './teachMotivationStrings';

export const BADGE_ICON: Record<BadgeKey, string> = { star: '⭐', effort: '💪', punctual: '⏰', progress: '🚀', champion: '🏆', helper: '🤝' };

const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] ?? ch);

export function printCertificate(
  c: { badge: BadgeKey; name: string; className: string; note: string | null; date: string },
  m: TeachMotivationStrings,
) {
  const w = window.open('', '_blank', 'width=900,height=650');
  if (!w) return;
  w.document.write(`<!doctype html><html dir="${document.documentElement.dir || 'ltr'}"><head><meta charset="utf-8"><title>${esc(m.certificate)}</title>
<style>@page{size:A4 landscape;margin:12mm}body{font-family:Georgia,serif;text-align:center;color:#1e293b;margin:0;padding:24px}
.box{border:8px double #A21CAF;border-radius:16px;padding:48px 32px}h1{font-size:40px;margin:0 0 8px;color:#A21CAF}
.icon{font-size:72px}.name{font-size:34px;font-weight:bold;margin:16px 0}button{margin-top:24px;padding:10px 24px;font-size:16px}@media print{button{display:none}}</style></head>
<body><div class="box"><div class="icon">${BADGE_ICON[c.badge]}</div><h1>${esc(m.certificate)}</h1><div class="name">${esc(c.name)}</div>
<p>${esc(m.certText)}</p><h2>${esc(m[`b_${c.badge}`])}</h2>${c.note ? `<p><i>${esc(c.note)}</i></p>` : ''}<p>${esc(c.className)} · ${esc(c.date)}</p><p>Lexis Teach</p></div>
<button onclick="window.print()">${esc(m.print)}</button></body></html>`);
  w.document.close();
}
