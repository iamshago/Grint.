import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { lancerBoule, ouvrirBoite, type Bonus } from '@/lib/bonus'
import { WINTER_MONTAGNE } from '@/lib/winter'
import WinterSnow, { FLOCONS_MONTAGNE } from '../WinterSnow'
import { Bouton } from './Bouton'
import BonusCible from './BonusCible'
import BonusImpact from './BonusImpact'
import BonusObjet from './BonusObjet'
import ColisScene from './ColisScene'
import Loterie from './Loterie'
import type { Personne } from './personnes'

interface BonusOverlayProps {
  challengeId: string
  /** Séances de la semaine qui donnent la boîte. */
  requis: number
  /** Boule déjà en main à lancer ; null = ouvrir la boîte de la semaine. */
  boule: Bonus | null
  moiId: string
  personnes: Personne[]
  onBonus: (b: Bonus) => void
  /** `change` : les points ont pu bouger. */
  onClose: (change: boolean) => void
}

type Etape = 'colis' | 'loterie' | 'objet' | 'cible' | 'impact' | 'erreur'

/** L'avalanche se laisse lire avant de tomber (ms). */
const AVANT_AVALANCHE = 2000

/** Plein écran de la boîte bonus : la boîte, la loterie, l'objet, puis la cible et l'impact d'un coup. */
export default function BonusOverlay({ challengeId, requis, boule, moiId, personnes, onBonus, onClose }: BonusOverlayProps) {
  const [etape, setEtape] = useState<Etape>(boule ? 'cible' : 'colis')
  const [bonus, setBonus] = useState<Bonus | null>(boule)
  const [envoi, setEnvoi] = useState(false)
  const [change, setChange] = useState(false)
  const vivant = useRef(true)
  // Points d'avant le bonus : la course se recharge derrière, eux ne bougent pas
  const [mesPts] = useState(() => personnes.find((p) => p.id === moiId)?.pts ?? null)

  useEffect(() => {
    vivant.current = true
    return () => {
      vivant.current = false
    }
  }, [])

  const tirer = async () => {
    try {
      const b = await ouvrirBoite(challengeId)
      if (!vivant.current) return
      setBonus(b)
      setChange(true)
    } catch {
      if (vivant.current) setEtape('erreur')
    }
  }

  const degel = () => {
    setEtape('objet')
    if (bonus) onBonus(bonus)
  }

  const avalanche = etape === 'objet' && bonus?.objet === 'avalanche' && bonus.cible_id !== null
  useEffect(() => {
    if (!avalanche) return
    const t = window.setTimeout(() => setEtape('impact'), AVANT_AVALANCHE)
    return () => window.clearTimeout(t)
  }, [avalanche])

  const occupe = envoi || etape === 'loterie'
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !occupe) onClose(change)
    }
    document.addEventListener('keydown', touche)
    return () => document.removeEventListener('keydown', touche)
  }, [occupe, change, onClose])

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
  const pied = { bottom: 'calc(env(safe-area-inset-bottom, 0px) + 24px)' }

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Boîte bonus" className="bonus-fond fixed inset-0 z-[9999] text-bg-1 overflow-hidden">
      <div className="bonus-decor" style={{ backgroundImage: `url(${WINTER_MONTAGNE.image})` }} aria-hidden="true" />
      <WinterSnow flocons={FLOCONS_MONTAGNE} fall={960} />
      <div className="relative size-full max-w-[430px] mx-auto">
        {(etape === 'loterie' || etape === 'objet') && <Loterie tirage={bonus?.objet ?? null} onDegel={degel} />}
        {(etape === 'colis' || etape === 'loterie') && (
          <ColisScene requis={requis} onToucher={() => void tirer()} onOuverte={() => setEtape((e) => (e === 'colis' ? 'loterie' : e))} onPlusTard={fermer} />
        )}

        {etape === 'objet' && bonus && (
          <>
            <BonusObjet bonus={bonus} pts={mesPts} />
            {!avalanche && (
              <div className="bonus-monte absolute inset-x-[24px]" style={{ ...pied, animationDelay: '0.3s' }}>
                {bonus.objet === 'boule' ? (
                  <>
                    <Bouton onClick={() => setEtape('cible')}>Choisir ma cible</Bouton>
                    <Bouton discret onClick={fermer}>Garder pour plus tard</Bouton>
                  </>
                ) : (
                  <Bouton onClick={fermer}>Continuer</Bouton>
                )}
              </div>
            )}
          </>
        )}

        {etape === 'cible' && (
          <div className="absolute inset-x-[24px] flex flex-col" style={{ top: 'calc(env(safe-area-inset-top, 0px) + 24px)', ...pied }}>
            <BonusCible personnes={personnes.filter((p) => p.id !== moiId && p.pts > 0)} envoi={envoi} onLancer={lancer} onPlusTard={fermer} />
          </div>
        )}

        {etape === 'impact' && bonus && cible && (
          <>
            <BonusImpact bonus={bonus} cible={cible} />
            <div className="bonus-apres absolute inset-x-[24px]" style={{ ...pied, animationDelay: '1.2s' }}>
              <Bouton onClick={fermer}>Continuer</Bouton>
            </div>
          </>
        )}

        {etape === 'erreur' && (
          <>
            <div className="absolute inset-0 pb-[120px] flex flex-col items-center justify-center text-center" role="alert">
              <h2 className="font-serif font-bold text-[24px] leading-[32px]">Ça n’a pas marché</h2>
              <p className="mt-[8px] max-w-[280px] font-sans text-[16px] leading-[24px] text-bg-2">Vérifie ta connexion. Ton bonus n’est pas perdu.</p>
            </div>
            <div className="absolute inset-x-[24px]" style={pied}>
              <Bouton onClick={() => setEtape(bonus ? 'cible' : 'colis')}>Réessayer</Bouton>
              <Bouton discret onClick={fermer}>Fermer</Bouton>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}
