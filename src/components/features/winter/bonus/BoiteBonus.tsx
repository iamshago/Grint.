import { useMemo, useState } from 'react'
import type { Challenge, ChallengeProgress } from '@/types'
import { OBJETS, lundiParis, type Bonus, type ObjetBonus } from '@/lib/bonus'
import { cn } from '@/lib/utils'
import ObjetIcone from './ObjetIcone'
import BonusOverlay from './BonusOverlay'
import { personnesDe, type Personne } from './personnes'
import './bonus.css'

interface BoiteBonusProps {
  challenge: Challenge
  progress: ChallengeProgress
  moiId: string
  /** Séance validée : carte sombre, montrée seulement si une boîte attend d'être ouverte. */
  sombre?: boolean
  /** La course a changé (boîte ouverte, boule lancée) : à recharger. */
  onChange?: () => void
  className?: string
}

/** Ce que la boîte de la semaine a donné, une fois l'effet passé. */
function resultat(b: Bonus, qui: (id: string | null) => string): string {
  if (b.objet === 'telepherique') return '+1 pt pour toi'
  if (b.objet === 'igloo') return 'Il a pris un coup à ta place'
  if (b.objet === 'chocolat') return 'Prochaine boîte la semaine prochaine'
  return b.bloque ? `Bloquée par l’igloo de ${qui(b.cible_id)}` : `−1 pt pour ${qui(b.cible_id)}`
}

/**
 * Boîte bonus de la semaine (Winter) : fermée jusqu'à ta 2e séance, puis à ouvrir d'un toucher.
 * Dessous, ce que tu gardes en main : une boule de neige à lancer, un igloo encore debout.
 */
export default function BoiteBonus({ challenge, progress, moiId, sombre = false, onChange, className }: BoiteBonusProps) {
  const [locaux, setLocaux] = useState<Bonus[]>([])
  const [ouvert, setOuvert] = useState<'boite' | Bonus | null>(null)
  const personnes = useMemo<Personne[]>(() => personnesDe(progress), [progress])

  const moi = progress.ranking.find((r) => r.user_id === moiId)
  if (!progress.bonus || !moi || progress.notStarted || progress.isExpired) return null

  const lundi = lundiParis()
  const dejaLa = progress.bonus.filter((b) => b.user_id === moiId)
  // Ce qu'on vient de jouer ici passe devant ce qui a été chargé
  const miens = [...locaux, ...dejaLa.filter((b) => !locaux.some((l) => l.id === b.id))]
  const duMoment = miens.find((b) => b.semaine === lundi) ?? null
  const enMain = miens.filter((b) => b.joue_at === null && (b.objet === 'boule' || b.objet === 'igloo'))
  const requis = challenge.sessions_per_week_per_member
  const faites = Math.min(requis, moi.seancesSemaine ?? 0)
  const prete = !duMoment && faites >= requis
  const qui = (id: string | null) => personnes.find((p) => p.id === id)?.nom ?? '—'

  const noter = (b: Bonus) => setLocaux((l) => [b, ...l.filter((x) => x.id !== b.id)])
  if (sombre && !ouvert && !prete && locaux.length === 0) return null

  const enMainVues = sombre ? enMain.filter((b) => locaux.some((l) => l.id === b.id)) : enMain
  const boiteVisible = !duMoment || !enMain.some((b) => b.id === duMoment.id)

  return (
    <div className={cn('flex flex-col gap-[8px]', className)}>
      {boiteVisible && (
        <Carte
          sombre={sombre}
          objet={duMoment?.objet ?? 'boite'}
          nom={duMoment ? OBJETS[duMoment.objet].nom : 'Boîte bonus'}
          info={duMoment ? resultat(duMoment, qui) : prete ? 'Touche pour l’ouvrir' : `${requis} séances dans la semaine`}
          eteinte={!duMoment && !prete}
          appel={prete}
          droite={!duMoment && !prete ? `${faites} / ${requis}` : undefined}
          onClick={prete ? () => setOuvert('boite') : undefined}
        />
      )}
      {enMainVues.map((b) => (
        <Carte
          key={b.id}
          sombre={sombre}
          objet={b.objet}
          nom={OBJETS[b.objet].nom}
          info={b.objet === 'boule' ? 'Touche pour la lancer' : 'Il te protège du prochain coup'}
          appel={b.objet === 'boule'}
          onClick={b.objet === 'boule' ? () => setOuvert(b) : undefined}
        />
      ))}
      {ouvert && (
        <BonusOverlay
          challengeId={challenge.id}
          boule={ouvert === 'boite' ? null : ouvert}
          moiId={moiId}
          personnes={personnes}
          onBonus={noter}
          onClose={(change) => {
            setOuvert(null)
            if (change) onChange?.()
          }}
        />
      )}
    </div>
  )
}

interface CarteProps {
  objet: ObjetBonus | 'boite'
  nom: string
  info: string
  sombre: boolean
  eteinte?: boolean
  /** Il y a quelque chose à toucher : anneau jaune et boîte qui remue. */
  appel?: boolean
  droite?: string
  onClick?: () => void
}

function Carte({ objet, nom, info, sombre, eteinte = false, appel = false, droite, onClick }: CarteProps) {
  const Balise = onClick ? 'button' : 'div'
  return (
    <Balise
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={cn(
        'w-full h-[72px] px-[12px] rounded-[12px] flex items-center gap-[12px] text-left',
        sombre ? 'bg-tx-1' : 'bg-white',
        appel && 'bonus-appel',
        onClick && 'active:scale-[0.98] transition-transform',
      )}
    >
      <span className={cn('size-[48px] shrink-0 rounded-[12px] flex items-center justify-center', sombre ? 'bg-[#2c2c2e]' : 'bg-tx-1')}>
        <ObjetIcone objet={objet} taille={36} className={cn(eteinte && 'opacity-40', appel && 'bonus-remue')} />
      </span>
      <span className="flex-1 min-w-0 flex flex-col">
        <b className={cn('font-sans text-[16px] font-bold leading-[20px]', sombre ? 'text-bg-1' : 'text-tx-1')}>{nom}</b>
        <span className={cn('font-sans text-[14px] leading-[20px] truncate', sombre ? 'text-bg-2' : 'text-tx-2')}>{info}</span>
      </span>
      {droite && <span className={cn('shrink-0 font-sans font-bold text-[14px] tabular-nums', sombre ? 'text-bg-1' : 'text-tx-1')}>{droite}</span>}
      {onClick && (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke={sombre ? '#ffee8c' : '#1b1d1f'} strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
          <path d="m9 18 6-6-6-6" />
        </svg>
      )}
    </Balise>
  )
}
