import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { OBJETS, ROULETTE, lancerBoule, ouvrirBoite, type Bonus, type ObjetBonus } from '@/lib/bonus'
import ObjetIcone from './ObjetIcone'
import BonusCible from './BonusCible'
import BonusImpact from './BonusImpact'
import type { Personne } from './personnes'

interface BonusOverlayProps {
  challengeId: string
  /** Boule déjà en main à lancer ; null = ouvrir la boîte de la semaine. */
  boule: Bonus | null
  moiId: string
  personnes: Personne[]
  onBonus: (b: Bonus) => void
  /** `change` : les points ont pu bouger. */
  onClose: (change: boolean) => void
}

type Etape = 'roulette' | 'objet' | 'cible' | 'impact' | 'erreur'

const RARETE: Partial<Record<ObjetBonus, string>> = { telepherique: 'Très rare', avalanche: 'Rare', boule: 'Rare' }
/** La roulette tourne au moins ce temps-là (ms), même si la base répond tout de suite. */
const TOURNE = 1500

/** Plein écran de la boîte bonus : la roulette, l'objet, puis la cible et l'impact pour une boule de neige. */
export default function BonusOverlay({ challengeId, boule, moiId, personnes, onBonus, onClose }: BonusOverlayProps) {
  const [etape, setEtape] = useState<Etape>(boule ? 'cible' : 'roulette')
  const [bonus, setBonus] = useState<Bonus | null>(boule)
  const [vue, setVue] = useState<ObjetBonus>(ROULETTE[0])
  const [envoi, setEnvoi] = useState(false)
  const [change, setChange] = useState(false)
  const demande = useRef<Promise<Bonus> | null>(null)
  const onBonusRef = useRef(onBonus)
  useEffect(() => {
    onBonusRef.current = onBonus
  })

  // La roulette : elle tourne, ralentit une fois le tirage reçu, s'arrête sur l'objet
  useEffect(() => {
    if (etape !== 'roulette') return
    let actif = true
    let minuteur = 0
    let recu: Bonus | null = null
    let i = 0
    let pas = 80
    const debut = performance.now()
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    demande.current ??= ouvrirBoite(challengeId)
    demande.current.then(
      (b) => {
        recu = b
      },
      () => {
        if (!actif) return
        demande.current = null
        setEtape('erreur')
      },
    )
    const tourner = () => {
      if (!actif) return
      if (recu && (calme || performance.now() - debut > TOURNE)) pas *= 1.32
      if (recu && (calme || pas > 420)) {
        setBonus(recu)
        setChange(true)
        setEtape('objet')
        onBonusRef.current(recu)
        return
      }
      i = (i + 1) % ROULETTE.length
      setVue(ROULETTE[i])
      minuteur = window.setTimeout(tourner, pas)
    }
    minuteur = window.setTimeout(tourner, pas)
    return () => {
      actif = false
      window.clearTimeout(minuteur)
    }
  }, [etape, challengeId])

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && etape !== 'roulette' && !envoi) onClose(change)
    }
    document.addEventListener('keydown', touche)
    return () => document.removeEventListener('keydown', touche)
  }, [etape, envoi, change, onClose])

  const lancer = async (cible: Personne) => {
    if (!bonus || envoi) return
    setEnvoi(true)
    try {
      const b = await lancerBoule(bonus.id, cible.id)
      setBonus(b)
      setChange(true)
      setEtape('impact')
      onBonus(b)
    } catch {
      setEtape('erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const cible = bonus?.cible_id ? (personnes.find((p) => p.id === bonus.cible_id) ?? null) : null
  const fermer = () => onClose(change)

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Boîte bonus" className="bonus-fond fixed inset-0 z-[9999] flex flex-col items-center text-bg-1">
      <div className="relative w-full max-w-[402px] flex-1 min-h-0 flex flex-col px-[24px]" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 24px)', paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 24px)' }}>
        {etape === 'roulette' && (
          <div className="flex-1 flex flex-col items-center justify-center" aria-live="polite">
            <div className="bonus-cadre">
              <ObjetIcone key={vue} objet={vue} taille={120} className="bonus-defile" />
            </div>
          </div>
        )}

        {etape === 'objet' && bonus && (
          <>
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              {bonus.objet === 'avalanche' && cible ? (
                <BonusImpact bonus={bonus} cible={cible} />
              ) : (
                <>
                  <div className={`bonus-objet${bonus.objet === 'chocolat' ? '' : ' bonus-rayons'}`}>
                    <ObjetIcone objet={bonus.objet} taille={152} />
                  </div>
                  <Rarete objet={bonus.objet} />
                  <h2 className="font-serif font-bold text-[32px] leading-[40px] tracking-[-0.96px]">{OBJETS[bonus.objet].nom}</h2>
                  <p className="mt-[8px] max-w-[280px] font-sans text-[16px] leading-[24px] text-bg-2">{OBJETS[bonus.objet].effet}</p>
                </>
              )}
            </div>
            {bonus.objet === 'boule' ? (
              <>
                <Bouton onClick={() => setEtape('cible')}>Choisir ma cible</Bouton>
                <Bouton discret onClick={fermer}>Garder pour plus tard</Bouton>
              </>
            ) : (
              <Bouton onClick={fermer}>Continuer</Bouton>
            )}
          </>
        )}

        {etape === 'cible' && (
          <BonusCible personnes={personnes.filter((p) => p.id !== moiId && p.pts > 0)} envoi={envoi} onLancer={lancer} onPlusTard={fermer} />
        )}

        {etape === 'impact' && bonus && cible && (
          <>
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <BonusImpact bonus={bonus} cible={cible} />
            </div>
            <Bouton onClick={fermer}>Continuer</Bouton>
          </>
        )}

        {etape === 'erreur' && (
          <>
            <div className="flex-1 flex flex-col items-center justify-center text-center" role="alert">
              <h2 className="font-serif font-bold text-[24px] leading-[32px]">Ça n’a pas marché</h2>
              <p className="mt-[8px] max-w-[280px] font-sans text-[16px] leading-[24px] text-bg-2">Vérifie ta connexion. Ton bonus n’est pas perdu.</p>
            </div>
            <Bouton onClick={() => setEtape(bonus ? 'cible' : 'roulette')}>Réessayer</Bouton>
            <Bouton discret onClick={fermer}>Fermer</Bouton>
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}

function Rarete({ objet }: { objet: ObjetBonus }) {
  const texte = RARETE[objet]
  if (!texte) return <span className="h-[16px]" />
  return <span className="mt-[16px] mb-[8px] rounded-full bg-pr-1 text-tx-1 px-[12px] py-[4px] font-sans font-bold text-[14px] leading-[20px]">{texte}</span>
}

export function Bouton({ children, onClick, discret = false, disabled = false }: { children: string; onClick: () => void; discret?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full max-w-[354px] mx-auto rounded-[12px] p-[16px] font-sans font-semibold text-[16px] leading-[24px] active:scale-[0.98] transition-transform disabled:opacity-60 ${discret ? 'mt-[4px] text-bg-2' : 'bg-pr-1 text-tx-1'}`}
    >
      {children}
    </button>
  )
}
