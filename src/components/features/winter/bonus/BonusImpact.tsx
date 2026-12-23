import type { CSSProperties } from 'react'
import { OBJETS, type Bonus } from '@/lib/bonus'
import ObjetIcone from './ObjetIcone'
import type { Personne } from './personnes'

// Éclats de neige : direction de chacun depuis l'avatar
const ECLATS = [[-78, -40], [-44, -74], [6, -88], [52, -68], [84, -28], [74, 34], [-82, 24], [-34, 70], [38, 74]]

/** Le coup arrive sur quelqu'un : la neige s'écrase sur son avatar, ou son igloo l'encaisse. */
export default function BonusImpact({ bonus, cible }: { bonus: Bonus; cible: Personne }) {
  return (
    <>
      <div className="relative size-[144px] flex items-center justify-center">
        <img src={cible.avatar} alt="" className={`size-[112px] rounded-full object-cover bg-[#2c2c2e] ${bonus.bloque ? '' : 'bonus-touche'}`} />
        {!bonus.bloque && (
          // la neige qui reste sur la tête
          <svg viewBox="0 0 112 112" width="112" height="112" aria-hidden="true" className="bonus-neige absolute">
            <path d="M9 40C14 14 34-3 57-3s42 17 47 43c-5 9-13 8-16-1-3 13-16 13-19 1-3 8-12 8-15-1-4 14-18 13-21 0-3 10-18 11-24 1Z" fill="#f1f4fb" />
            <circle cx="30" cy="84" r="8" fill="#f1f4fb" /><circle cx="78" cy="76" r="5" fill="#f1f4fb" />
          </svg>
        )}
        {bonus.bloque && <ObjetIcone objet="igloo" taille={72} className="bonus-bouclier absolute right-[-8px] bottom-[-4px]" />}
        <ObjetIcone objet={bonus.objet} taille={88} className="bonus-projectile absolute" />
        {ECLATS.map(([x, y]) => (
          <i key={`${x},${y}`} className="bonus-eclat" style={{ '--x': `${x}px`, '--y': `${y}px` } as CSSProperties} />
        ))}
      </div>
      <h2 className="bonus-apres mt-[24px] font-serif font-bold text-[32px] leading-[40px] tracking-[-0.96px]">
        {bonus.bloque ? 'Bloqué !' : `−1 pt pour ${cible.nom}`}
      </h2>
      <p className="bonus-apres mt-[8px] max-w-[280px] font-sans text-[16px] leading-[24px] text-bg-2">
        {bonus.bloque ? `L’igloo de ${cible.nom} a tout pris. Il a fondu.` : bonus.objet === 'avalanche' ? 'L’avalanche tombe sur le mieux classé.' : OBJETS[bonus.objet].nom}
      </p>
    </>
  )
}
