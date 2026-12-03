// components/Mascot.tsx — Lexo & Lexa maskot görseli (public/mascots/*.png).
// Pozlar: merhaba | mutlu | saskin | uykulu | bekliyor | dusunuyor
export type MascotWho = 'lexo' | 'lexa';
export type MascotPose = 'merhaba' | 'mutlu' | 'saskin' | 'uykulu' | 'bekliyor' | 'dusunuyor';

export function Mascot({ who, pose = 'merhaba', size = 96, className = '' }: { who: MascotWho; pose?: MascotPose; size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/mascots/${who}-${pose}.png`} alt={who === 'lexo' ? 'Lexo' : 'Lexa'} width={size} height={Math.round(size * 1.09)} className={className} draggable={false} />
  );
}
