import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import type { Challenge, ChallengeProgress } from '@/types'
import { OBJETS, lundiParis, type Bonus, type ObjetBonus } from '@/lib/bonus'
import { cn } from '@/lib/utils'
import ObjetIcone from './ObjetIcone'
import ColisIcone from './ColisIcone'
import BonusOverlay from './BonusOverlay'
import CarteBoite, { Seances } from './CarteBoite'
import { personnesDe, type Personne } from './personnes'
import './bonus.css'

interface BoiteBonusProps {
  challenge: Challenge
  progress: ChallengeProgress
  moiId: string
  /** Fin de séance : la boîte s'ouvre toute seule après ce délai (ms), si elle est prête. */
  auto?: number
  /** La course a changé (boîte ouverte, boule lancée) : à recharger. */
  onChange?: () => void
  className?: string
}

export interface BoiteBonusHandle {
  /** Ouvre la boîte si elle attend, puis appelle `apres` en sortant. Faux s'il n'y a rien à ouvrir. */
  ouvrir: (apres: () => void) => boolean
}

/** Ce que la boîte de la semaine a donné. */
function resultat(b: Bonus, qui: (id: string | null) => string): string {
  if (b.objet === 'telepherique') return '+1 pt pour toi'
  if (b.objet === 'igloo') return b.joue_at ? 'Il a pris un coup à ta place' : 'Il te protège du prochain coup'
  if (b.objet === 'chocolat') return 'Prochaine boîte lundi'
  if (!b.joue_at) return 'À lancer quand tu veux'
  return b.bloque ? `Bloquée par l’igloo de ${qui(b.cible_id)}` : `−1 pt pour ${qui(b.cible_id)}`
}

const Pastille = ({ children }: { children: string }) => (
  <span className="shrink-0 rounded-full bg-pr-1 text-tx-1 px-[16px] py-[8px] font-sans font-bold text-[14px] leading-[20px]">{children}</span>
)

/**
 * Boîte bonus de la semaine (Winter) : les cinq lots mystère sur leur câble et tes séances de la
 * semaine. À la 2e, elle s'ouvre. Dessous, ce que tu gardes en main des semaines passées.
 */
const BoiteBonus = forwardRef<BoiteBonusHandle, BoiteBonusProps>(function BoiteBonus({ challenge, progress, moiId, auto, onChange, className }, ref) {
  const [locaux, setLocaux] = useState<Bonus[]>([])
  const [ouvert, setOuvert] = useState<'boite' | Bonus | null>(null)
  const racine = useRef<HTMLDivElement>(null)
  const apres = useRef<(() => void) | null>(null)
  const montree = useRef(false)
  const personnes = useMemo<Personne[]>(() => personnesDe(progress), [progress])

  const moi = progress.ranking.find((r) => r.user_id === moiId)
  const active = !!progress.bonus && !!moi && !progress.notStarted && !progress.isExpired
  const dejaLa = (progress.bonus ?? []).filter((b) => b.user_id === moiId)
  // Ce qu'on vient de jouer ici passe devant ce qui a été chargé
  const miens = [...locaux, ...dejaLa.filter((b) => !locaux.some((l) => l.id === b.id))]
  const duMoment = miens.find((b) => b.semaine === lundiParis()) ?? null
  const requis = challenge.sessions_per_week_per_member
  const faites = Math.min(requis, moi?.seancesSemaine ?? 0)
  const prete = active && !duMoment && faites >= requis

  const ouvrirBoite = useCallback(() => {
    montree.current = true
    setOuvert('boite')
  }, [])
  useImperativeHandle(ref, () => ({
    ouvrir: (suite) => {
      if (!prete || montree.current) return false
      apres.current = suite
      ouvrirBoite()
      return true
    },
  }), [prete, ouvrirBoite])

  useEffect(() => {
    if (auto === undefined || !prete || montree.current) return
    const t = window.setTimeout(ouvrirBoite, auto)
    return () => window.clearTimeout(t)
  }, [auto, prete, ouvrirBoite])

  if (!active) return null

  const enMain = miens.filter((b) => b.id !== duMoment?.id && b.joue_at === null && (b.objet === 'boule' || b.objet === 'igloo'))
  const qui = (id: string | null) => personnes.find((p) => p.id === id)?.nom ?? '—'
  const noter = (b: Bonus) => setLocaux((l) => [b, ...l.filter((x) => x.id !== b.id)])
  // Vus dans la course (le journal les montre à tout le monde) ou sortis de ta boîte
  const connus = new Set<ObjetBonus>([...miens, ...(progress.bonus ?? []).filter((b) => b.joue_at && b.cible_id)].map((b) => b.objet))
  const manque = requis - faites
  const aLancer = duMoment?.objet === 'boule' && !duMoment.joue_at

  const fermer = (change: boolean) => {
    setOuvert(null)
    if (change) onChange?.()
    if (apres.current) return apres.current()
    // En fin de séance, on retombe sur la carte qui montre ce qu'on vient de gagner
    if (auto !== undefined) racine.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }

  return (
    <div ref={racine} className={cn('flex flex-col gap-[8px]', className)}>
      <CarteBoite
        nom={duMoment ? OBJETS[duMoment.objet].nom : 'Boîte bonus'}
        info={duMoment ? resultat(duMoment, qui) : prete ? 'Un des 5 lots est à toi' : `Encore ${manque} séance${manque > 1 ? 's' : ''} cette semaine`}
        icone={duMoment ? <ObjetIcone objet={duMoment.objet} taille={48} /> : <ColisIcone taille={48} className={cn(prete && 'bonus-remue')} />}
        droite={aLancer ? <Pastille>Lancer</Pastille> : duMoment ? undefined : prete ? <Pastille>Ouvrir</Pastille> : <Seances faites={faites} requis={requis} />}
        connus={connus}
        onClick={prete ? ouvrirBoite : aLancer ? () => setOuvert(duMoment) : undefined}
      />
      {enMain.map((b) => <EnMain key={b.id} bonus={b} onLancer={() => setOuvert(b)} />)}
      {ouvert && (
        <BonusOverlay
          challengeId={challenge.id}
          requis={requis}
          boule={ouvert === 'boite' ? null : ouvert}
          moiId={moiId}
          personnes={personnes}
          onBonus={noter}
          onClose={fermer}
        />
      )}
    </div>
  )
})
export default BoiteBonus

/** Un bonus gardé d'une semaine passée : une boule à lancer, un igloo encore debout. */
function EnMain({ bonus, onLancer }: { bonus: Bonus; onLancer: () => void }) {
  const boule = bonus.objet === 'boule'
  const Balise = boule ? 'button' : 'div'
  return (
    <Balise {...(boule ? { type: 'button' as const, onClick: onLancer } : {})} className={cn('w-full h-[72px] px-[16px] rounded-[16px] bg-tx-1 flex items-center gap-[12px] text-left', boule && 'active:scale-[0.98] transition-transform duration-150')}>
      <ObjetIcone objet={bonus.objet} taille={48} className="shrink-0" />
      <span className="flex-1 min-w-0 flex flex-col">
        <b className="font-sans text-[16px] font-bold leading-[20px] text-bg-1">{OBJETS[bonus.objet].nom}</b>
        <span className="font-sans text-[14px] leading-[20px] text-bg-2">{boule ? 'À lancer quand tu veux' : 'Il te protège du prochain coup'}</span>
      </span>
      {boule && <Pastille>Lancer</Pastille>}
    </Balise>
  )
}
