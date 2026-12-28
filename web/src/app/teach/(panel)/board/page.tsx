'use client';

// Tahta: projeksiyonda çizim alanı. Sunucuya hiçbir şey gönderilmez.
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useLocale } from '@/lib/i18n';
import { teachToolT } from '@/lib/teachToolStrings';
import { Panel, ghostBtn, primaryBtn } from '@/components/teach/ui';

const W = 1600;
const H = 900;
const COLORS = ['#111827', '#dc2626', '#2563eb', '#16a34a', '#d97706'];

export default function TeachBoardPage() {
  const x = teachToolT(useLocale().locale);
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [color, setColor] = useState(COLORS[0]);
  const [erase, setErase] = useState(false);

  const clear = () => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
  };
  useEffect(clear, []);

  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    // object-contain: tam ekranda tuval ortalanır, koordinatı buna göre çevir
    const scale = Math.min(r.width / W, r.height / H);
    return { x: (e.clientX - r.left - (r.width - W * scale) / 2) / scale, y: (e.clientY - r.top - (r.height - H * scale) / 2) / scale };
  };
  const draw = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = erase ? '#ffffff' : color;
    ctx.lineWidth = erase ? 48 : 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  };
  const download = () => {
    const url = canvas.current?.toDataURL('image/png');
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lexis-board.png';
    a.click();
  };

  return (
    <Panel>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {COLORS.map((c) => (
          <button key={c} type="button" aria-label={c} aria-pressed={!erase && color === c} onClick={() => { setColor(c); setErase(false); }}
            className={`h-8 w-8 rounded-full ${!erase && color === c ? 'ring-2 ring-offset-2 ring-[#3B5BDB]' : ''}`} style={{ background: c }} />
        ))}
        <button type="button" className={erase ? primaryBtn : ghostBtn} aria-pressed={erase} onClick={() => setErase((v) => !v)}>{x.wbEraser}</button>
        <button type="button" className={ghostBtn} onClick={clear}>{x.wbClear}</button>
        <button type="button" className={ghostBtn} onClick={download}>{x.wbSave}</button>
        <button type="button" className={ghostBtn} onClick={() => { void canvas.current?.requestFullscreen?.(); }}>{x.wbFull}</button>
      </div>
      <canvas ref={canvas} width={W} height={H}
        className="aspect-video w-full touch-none rounded-xl border border-slate-200 bg-white object-contain dark:border-slate-700"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = point(e); draw(last.current, last.current); }}
        onPointerMove={(e) => { if (!last.current) return; const p = point(e); draw(last.current, p); last.current = p; }}
        onPointerUp={() => { last.current = null; }}
        onPointerCancel={() => { last.current = null; }} />
    </Panel>
  );
}
