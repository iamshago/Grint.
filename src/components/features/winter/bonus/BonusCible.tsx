import { useState } from 'react'
import { cn } from '@/lib/utils'
import { placeParts } from '@/lib/winter'
import { Bouton } from './Bouton'
import type { Personne } from './personnes'

interface BonusCibleProps {
  /** Qui on peut viser : tous ceux qui ont au moins un point, toi exclu. */
  personnes: Personne[]
  envoi: boolean
  onLancer: (p: Personne) => void
  onPlusTard: () => void
}

/** Choix de la cible d'une boule de neige : on touche quelqu'un, puis on confirme. */
export default function BonusCible({ personnes, envoi, onLancer, onPlusTard }: BonusCibleProps) {
  const [choix, setChoix] = useState<Personne | null>(null)
  return (
    <>
      <h2 className="font-serif font-bold text-[24px] leading-[32px] tracking-[-0.025em]">Sur qui tu la lances ?</h2>
      <div role="radiogroup" aria-label="Cible" className="flex-1 min-h-0 overflow-y-auto overscroll-contain my-[16px] -mx-[4px] px-[4px] py-[4px] flex flex-col gap-[8px]">
        {personnes.length === 0 && <p className="font-sans text-[16px] leading-[24px] text-bg-2">Personne n’a encore de point à perdre. Garde-la.</p>}
        {personnes.map((p) => {
          const vise = choix?.id === p.id
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={vise}
              onClick={() => setChoix(p)}
              className={cn('shrink-0 w-full h-[64px] px-[12px] rounded-[12px] bg-tx-1 flex items-center gap-[12px] text-left active:scale-[0.98] transition-transform', vise && 'shadow-[0_0_0_2px_#ffee8c]')}
            >
              <img src={p.avatar} alt="" className="size-[40px] rounded-full object-cover shrink-0 bg-[#2c2c2e]" />
              <b className="flex-1 min-w-0 truncate font-serif font-bold text-[20px]">{p.nom}</b>
              <span className="shrink-0 font-sans text-[14px] text-bg-2 tabular-nums">
                {placeParts(p.rang).n}
                <sup>{placeParts(p.rang).suffix}</sup> · {p.pts} pts
              </span>
            </button>
          )
        })}
      </div>
      {choix && <Bouton disabled={envoi} onClick={() => onLancer(choix)}>{`Lancer sur ${choix.nom}`}</Bouton>}
      <Bouton discret disabled={envoi} onClick={onPlusTard}>Garder pour plus tard</Bouton>
    </>
  )
}
