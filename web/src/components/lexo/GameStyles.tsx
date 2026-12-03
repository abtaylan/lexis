// components/lexo/GameStyles.tsx — Lexo & Lexa oyunlarının ortak animasyonları
// (zıplama, sallanma, yüzen madeni paralar, buhar). Sayfa içinde bir kez render edilir.
export function GameStyles() {
  return (
    <style>{`
      @keyframes lx-bounce { 0%,100% { transform: translateY(0) } 30% { transform: translateY(-18px) scale(1.04) } 60% { transform: translateY(0) } 80% { transform: translateY(-6px) } }
      @keyframes lx-shake { 0%,100% { transform: translateX(0) } 20% { transform: translateX(-10px) rotate(-4deg) } 40% { transform: translateX(10px) rotate(4deg) } 60% { transform: translateX(-6px) } 80% { transform: translateX(6px) } }
      @keyframes lx-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
      @keyframes lx-pop { 0% { transform: scale(0.4); opacity: 0 } 70% { transform: scale(1.15); opacity: 1 } 100% { transform: scale(1) } }
      @keyframes lx-steam { 0% { transform: translateY(0) scale(1); opacity: .7 } 100% { transform: translateY(-34px) scale(1.5); opacity: 0 } }
      @keyframes lx-fall { from { transform: translateY(-50px) } to { transform: translateY(330px) } }
      @keyframes lx-rise { from { transform: translateY(60px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
      @keyframes lx-burst { 0% { transform: scale(1) } 40% { transform: scale(1.35); opacity: 1 } 100% { transform: scale(0.1); opacity: 0 } }
      .lx-fall { animation-name: lx-fall; animation-timing-function: linear; animation-fill-mode: forwards }
      .lx-rise { animation: lx-rise .5s ease-out both }
      .lx-burst { animation: lx-burst .35s ease-out forwards }
      .lx-bounce { animation: lx-bounce .7s ease-out }
      .lx-shake { animation: lx-shake .5s ease-in-out }
      .lx-float { animation: lx-float 2.4s ease-in-out infinite }
      .lx-pop { animation: lx-pop .45s ease-out both }
      .lx-steam { animation: lx-steam 1.6s ease-out infinite }
    `}</style>
  );
}
