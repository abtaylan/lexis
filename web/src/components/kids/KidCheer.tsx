'use client';

// components/kids/KidCheer.tsx — Çocuk modu geri bildirim animasyonları (mobil KidCheer.tsx karşılığı).
// StarRow, Fireworks (parçacık patlaması), CheerBurst (maskot + konuşma baloncuğu), KidMascot (giydirilmiş karakter), RoadMascot (yol kenarı şaklabanlık).
// Animasyonlar CSS keyframes; prefers-reduced-motion'da kapanır.
import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { KidAvatar } from '@/components/kids/KidAvatar';
import { useWardrobe } from '@/lib/kidWardrobe';
import { Mascot, type MascotPose, type MascotWho } from '@/components/Mascot';

export function KidCheerStyles() {
  return (
    <style>{`
@keyframes kid-fw{0%{opacity:0;transform:translate(0,0) scale(1)}8%{opacity:1}100%{opacity:0;transform:translate(var(--dx),calc(var(--dy) + 28px)) scale(.5)}}
@keyframes kid-hop{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
@keyframes kid-wob{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}
@keyframes kid-breath{0%,100%{transform:scale(.92) rotate(-6deg)}50%{transform:scale(1.1) rotate(6deg)}}
@keyframes kid-pop{0%{transform:scale(.2)}70%{transform:scale(1.12)}100%{transform:scale(1)}}
@keyframes kid-jump{0%,100%{transform:translateY(0) rotate(-8deg)}50%{transform:translateY(-18px) rotate(8deg)}}
@keyframes kid-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}
@keyframes kid-bubble{0%{opacity:0;transform:scale(.6) translateY(12px)}100%{opacity:1;transform:scale(1) translateY(0)}}
@keyframes kid-zoom{0%{opacity:0;transform:scale(.3)}70%{transform:scale(1.15)}100%{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion: reduce){[data-kidanim]{animation:none!important}}
`}</style>
  );
}

export function StarRow({ count, size = 16, total = 3, onDark = true }: { count: number; size?: number; total?: number; onDark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${count}/${total}`}>
      {Array.from({ length: total }).map((_, i) => (
        <Star key={i} size={size} strokeWidth={2.2} className={i < count ? 'text-[#FFC83D]' : onDark ? 'text-white/45' : 'text-[#C8CFEA]'} fill={i < count ? '#FFC83D' : 'transparent'} />
      ))}
    </span>
  );
}

const FW_COLORS = ['#FFC83D', '#FF5C8A', '#4CE0B3', '#6EA8FF', '#FF8A3D', '#C58BFF'];

export function Fireworks({ bursts = 3, height = 150, fast = false }: { bursts?: number; height?: number; fast?: boolean }) {
  const spots = (fast
    ? [{ x: -30, y: -10, d: 0 }, { x: 36, y: 6, d: 350 }]
    : [{ x: 0, y: 0, d: 700 }, { x: -60, y: -18, d: 1150 }, { x: 62, y: -10, d: 1650 }, { x: -22, y: 22, d: 2100 }]
  ).slice(0, bursts);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-center" style={{ height }}>
      {spots.map((s, bi) => (
        <div key={bi} className="absolute left-1/2 top-1/2" style={{ marginLeft: s.x, marginTop: s.y }}>
          {Array.from({ length: 18 }).map((_, i) => {
            const a = (i / 18) * Math.PI * 2;
            const dist = 46 + (i % 3) * 14;
            const sz = i % 2 ? 7 : 5;
            return (
              <span
                key={i}
                data-kidanim
                className="absolute rounded-full opacity-0"
                style={{ width: sz, height: sz, background: FW_COLORS[(i + bi) % FW_COLORS.length], ['--dx' as string]: `${Math.cos(a) * dist}px`, ['--dy' as string]: `${Math.sin(a) * dist}px`, animation: `kid-fw 1500ms ${s.d}ms cubic-bezier(.2,.7,.3,1) both` }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** Maskot + konuşma baloncuğu. good: gülen/zıplayan + havai fişek; değilse üzgün/titreyen + teselli. */
export function CheerBurst({ good, who, text, fireworks = true, big = false }: { good: boolean; who: MascotWho; text?: string; fireworks?: boolean; big?: boolean }) {
  const [talk, setTalk] = useState(0);
  useEffect(() => {
    const h = setInterval(() => setTalk((n) => n + 1), 210);
    const stop = setTimeout(() => clearInterval(h), 1500);
    return () => { clearInterval(h); clearTimeout(stop); };
  }, []);
  const open = talk % 2 === 0;
  const pose: MascotPose = good ? (open ? 'mutlu' : 'merhaba') : open ? 'saskin' : 'dusunuyor';
  const size = big ? 120 : 84;
  return (
    <div className="relative flex flex-col items-center justify-end self-stretch" style={{ height: big ? 190 : 150 }} role="status" aria-live="polite">
      {good && fireworks ? (big ? <Fireworks height={190} /> : <Fireworks bursts={2} fast height={150} />) : null}
      {text && (
        <div data-kidanim className={`relative mb-1 max-w-[92%] rounded-2xl border-2 px-3 py-1.5 text-center text-sm font-extrabold text-[#14286E] ${good ? 'border-[#FFC83D] bg-[#FFF6D6]' : 'border-[#9DB2F5] bg-[#EAF0FF]'}`} style={{ animation: 'kid-bubble 300ms 120ms both' }}>
          {text}
          <span className={`absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 ${good ? 'border-[#FFC83D] bg-[#FFF6D6]' : 'border-[#9DB2F5] bg-[#EAF0FF]'}`} />
        </div>
      )}
      <div data-kidanim style={{ animation: good ? 'kid-pop 400ms both, kid-jump 440ms 400ms 4' : 'kid-pop 400ms both, kid-shake 200ms 400ms 5' }}>
        <Mascot who={who} pose={pose} size={size} />
      </div>
    </div>
  );
}

/** Giydirilmiş (SVG) Lexo/Lexa; size ≈ eski görsel genişliği, yükseklik size*1.45. */
export function KidMascot({ who, size = 56 }: { who: MascotWho; size?: number }) {
  const { outfits } = useWardrobe();
  return <KidAvatar who={who} height={Math.round(size * 1.45)} outfit={outfits[who]} />;
}

/** Yol kenarı şaklabanlık yapan maskot (zıpla / salla / nefes+kıvrıl). */
export function RoadMascot({ who, size = 56, variant = 0, style }: { who: MascotWho; size?: number; variant?: number; style?: React.CSSProperties }) {
  const k = variant % 3;
  const dur = 650 + (variant % 3) * 160;
  const anim = k === 0 ? 'kid-hop' : k === 1 ? 'kid-wob' : 'kid-breath';
  return (
    <div aria-hidden="true" data-kidanim className="pointer-events-none absolute" style={{ ...style, animation: `${anim} ${dur * 2}ms ${(variant % 4) * 180}ms ease-in-out infinite` }}>
      <KidMascot who={who} size={size} />
    </div>
  );
}
