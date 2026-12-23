import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import ColisIcone from './ColisIcone'
import { Bouton } from './Bouton'

interface ColisSceneProps {
  /** Séances de la semaine qui donnent la boîte. */
  requis: number
  /** On vient de toucher la boîte : le tirage peut partir. */
  onToucher: () => void
  /** Le couvercle saute : les boules sortent. */
  onOuverte: () => void
  onPlusTard: () => void
}

/** Les séances se cochent, la boîte tombe dans la neige, on la touche, elle tremble et s'ouvre. */
export default function ColisScene({ requis, onToucher, onOuverte, onPlusTard }: ColisSceneProps) {
  const [etape, setEtape] = useState<'posee' | 'secoue' | 'ouverte'>('posee')
  const minuteur = useRef(0)
  useEffect(() => () => window.clearTimeout(minuteur.current), [])

  const toucher = () => {
    if (etape !== 'posee') return
    setEtape('secoue')
    onToucher()
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    minuteur.current = window.setTimeout(() => {
      setEtape('ouverte')
      onOuverte()
    }, calme ? 0 : 620)
  }

  return (
    <div className={cn('absolute inset-0', etape === 'ouverte' && 'pointer-events-none')}>
      <div className={cn('absolute inset-x-[24px] top-[15%] flex flex-col items-center text-center', etape !== 'posee' && 'colis-titre-part')}>
        <div className="flex gap-[12px]" aria-hidden="true">
          {Array.from({ length: requis }, (_, i) => (
            <span key={i} className="colis-pastille" style={{ animationDelay: `${0.25 + i * 0.3}s` }}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#1b1d1f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </span>
          ))}
        </div>
        <h2 className="colis-texte mt-[20px] font-serif font-bold text-[32px] leading-[40px] tracking-[-0.96px]">Boîte bonus</h2>
        <p className="colis-texte mt-[4px] font-sans text-[16px] leading-[24px] text-bg-2">{requis} séances cette semaine</p>
      </div>

      <button type="button" aria-label="Ouvrir la boîte bonus" onClick={toucher} className={cn('colis absolute left-1/2 top-[50%] -ml-[100px] -mt-[100px] size-[200px]', `colis-${etape}`)}>
        <span className="colis-neige" aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => <i key={i} />)}
        </span>
        <span className="colis-chute block">
          <ColisIcone taille={200} className="colis-vie" />
        </span>
      </button>

      <div className={cn('absolute inset-x-[24px]', etape !== 'posee' && 'colis-titre-part')} style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 24px)' }}>
        <div className="colis-boutons">
          <Bouton onClick={toucher}>Ouvrir</Bouton>
          <Bouton discret onClick={onPlusTard}>Plus tard</Bouton>
        </div>
      </div>
    </div>
  )
}
