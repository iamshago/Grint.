import type { CSSProperties } from 'react'
import { OBJETS, type Bonus } from '@/lib/bonus'
import ObjetIcone from './ObjetIcone'
import type { Personne } from './personnes'

// Éclats de neige : direction de chacun depuis l'avatar
const ECLATS = [[-108, -50], [-64, -104], [6, -122], [72, -96], [118, -40], [104, 48], [-114, 34], [-48, 98], [54, 104], [-20, 118], [24, -92], [88, 6]]
// L'avalanche : position (%), taille (px) et départ (s) de chaque paquet de neige
const PAQUETS = Array.from({ length: 32 }, (_, i) => ({ x: (i * 61.8) % 104 - 2, t: 80 + ((i * 53) % 120), d: ((i * i * 7 + i * 3) % 29) / 62 }))

/** Le coup arrive sur quelqu'un : la neige s'écrase sur son avatar, ou son igloo l'encaisse. */
export default function BonusImpact({ bonus, cible }: { bonus: Bonus; cible: Personne }) {
  const avalanche = bonus.objet === 'avalanche'
  return (
    <div className={`absolute inset-0 ${avalanche ? 'bonus-secousse' : ''}`}>
      <div className="absolute inset-x-[24px] top-[24%] flex flex-col items-center text-center">
        <div className="relative size-[176px] flex items-center justify-center">
          <div className={`relative size-[144px] ${bonus.bloque ? '' : 'bonus-touche'}`}>
            <img src={cible.avatar} alt="" className="size-full rounded-full object-cover bg-[#2c2c2e] shadow-[0_0_0_4px_#f1f4fb]" />
            {!bonus.bloque && (
              // la neige qui reste sur la tête
              <svg viewBox="0 0 112 112" aria-hidden="true" className="bonus-neige absolute inset-0 size-full overflow-visible">
                <defs><linearGradient id="iN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#cdd8f4" /></linearGradient></defs>
                <path transform="translate(0 -21)" d="M5 44C8 12 32-7 57-7s46 18 50 49c-5 9-13 8-16-1-3 13-16 13-19 1-3 8-12 8-15-1-4 14-18 13-21 0-3 12-25 14-31 3Z" fill="url(#iN)" />
                <circle cx="28" cy="86" r="9" fill="url(#iN)" /><circle cx="80" cy="78" r="6" fill="url(#iN)" /><circle cx="62" cy="95" r="4" fill="#fff" />
              </svg>
            )}
          </div>
          {bonus.bloque && <ObjetIcone objet="igloo" taille={104} className="bonus-bouclier absolute right-[-16px] bottom-[-8px]" />}
          {!avalanche && <span className="bonus-projectile absolute"><ObjetIcone objet={bonus.objet} taille={112} /></span>}
          {ECLATS.map(([x, y], i) => (
            <i key={i} className="bonus-eclat" style={{ '--x': `${x}px`, '--y': `${y}px`, scale: String(0.7 + (i % 4) * 0.35) } as CSSProperties} />
          ))}
        </div>
        <h2 className="bonus-apres mt-[24px] font-serif font-bold text-[32px] leading-[40px] tracking-[-0.96px]">
          {bonus.bloque ? 'Bloqué !' : `−1 pt pour ${cible.nom}`}
        </h2>
        <p className="bonus-apres mt-[8px] max-w-[280px] font-sans text-[16px] leading-[24px] text-bg-2" style={{ animationDelay: '0.85s' }}>
          {bonus.bloque ? `L’igloo de ${cible.nom} a tout pris. Il a fondu.` : avalanche ? 'L’avalanche tombe sur le mieux classé.' : OBJETS[bonus.objet].nom}
        </p>
      </div>
      {avalanche && (
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          {PAQUETS.map((p, i) => (
            <i key={i} className="bonus-paquet" style={{ left: `${p.x}%`, width: p.t, height: p.t, marginLeft: -p.t / 2, animationDelay: `${p.d}s` }} />
          ))}
        </div>
      )}
    </div>
  )
}
