import type { Bonus } from '@/lib/bonus'
import { formatRelativeTime } from '@/lib/formatRelativeTime'
import { cn } from '@/lib/utils'
import ObjetIcone from './ObjetIcone'
import type { Personne } from './personnes'

interface BonusJournalProps {
  bonus: Bonus[]
  personnes: Personne[]
  moiId: string | null
  className?: string
}

/** Nombre de coups montrés. */
const MAX = 3

/** Les derniers coups qui ont compté : qui a fait quoi à qui (sinon un point perdu ne s'explique pas). */
export default function BonusJournal({ bonus, personnes, moiId, className }: BonusJournalProps) {
  const nom = (id: string | null) => personnes.find((p) => p.id === id)?.nom
  const coups = bonus
    .filter((b) => b.joue_at && b.cible_id && nom(b.user_id) && nom(b.cible_id))
    .sort((a, b) => (b.joue_at as string).localeCompare(a.joue_at as string))
    .slice(0, MAX)
  if (coups.length === 0) return null

  return (
    <ul className={cn('rounded-[12px] bg-white px-[12px]', className)} aria-label="Derniers coups">
      {coups.map((b, i) => {
        const tu = b.user_id === moiId
        const sur = b.cible_id === moiId ? 'toi' : nom(b.cible_id)
        return (
          <li key={b.id} className={cn('min-h-[64px] py-[8px] flex items-center gap-[12px]', i > 0 && 'border-t border-surface')}>
            <span className="size-[40px] shrink-0 rounded-full bg-tx-1 flex items-center justify-center">
              <ObjetIcone objet={b.objet} taille={28} />
            </span>
            <span className="flex-1 min-w-0 font-sans text-[14px] leading-[20px] text-tx-1">
              <b className="font-bold">{tu ? 'Tu' : nom(b.user_id)}</b>
              {b.objet === 'telepherique' && ` ${tu ? 'prends' : 'prend'} le téléphérique`}
              {b.objet === 'avalanche' && ` ${tu ? 'déclenches' : 'déclenche'} une avalanche sur `}
              {b.objet === 'boule' && ` ${tu ? 'lances' : 'lance'} une boule de neige sur `}
              {b.objet !== 'telepherique' && <b className="font-bold">{sur}</b>}
              <span className="block text-[12px] leading-[16px] text-tx-2">{formatRelativeTime(b.joue_at as string)}</span>
            </span>
            <span
              className={cn(
                'shrink-0 rounded-[8px] px-[8px] py-[4px] font-sans font-bold text-[14px] leading-[20px] whitespace-nowrap',
                b.delta > 0 ? 'bg-pr-1 text-tx-1' : b.bloque ? 'bg-bg-1 text-tx-2' : 'bg-tx-1 text-bg-1',
              )}
            >
              {b.bloque ? 'Bloqué' : b.delta > 0 ? '+1 pt' : '−1 pt'}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
