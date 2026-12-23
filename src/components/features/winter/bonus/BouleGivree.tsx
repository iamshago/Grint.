import { forwardRef, type CSSProperties } from 'react'
import type { ObjetBonus } from '@/lib/bonus'
import { cn } from '@/lib/utils'
import ObjetIcone from './ObjetIcone'

interface BouleGivreeProps {
  objet: ObjetBonus
  /** Dégelée : on voit l'objet en couleurs. Sinon seulement son ombre derrière le givre. */
  ouverte?: boolean
  className?: string
  style?: CSSProperties
}

/** Une branche de givre qui pousse du bord vers le centre (sphère de centre 100,100). */
const BRANCHE = 'M100 3v36M100 14l-9 8M100 14l9 8M100 24l-7 7M100 24l7 7'
const ANGLES = [8, 52, 98, 131, 176, 214, 262, 309]

/**
 * Boule de verre givrée accrochée au câble : 200 px de large, 232 de haut, crochet en haut au milieu.
 * On devine l'ombre de l'objet ; quand elle dégèle, le givre s'ouvre et l'objet prend ses couleurs.
 */
const BouleGivree = forwardRef<HTMLDivElement, BouleGivreeProps>(function BouleGivree({ objet, ouverte = false, className, style }, ref) {
  return (
    <div ref={ref} className={cn('boule-givree', ouverte && 'boule-ouverte', className)} style={style} aria-hidden="true">
      <svg viewBox="0 0 200 40" width="200" height="40" className="absolute left-0 top-0">
        <path d="M100 24V10a7 7 0 1 1 7 7" fill="none" stroke="#c9d2e8" strokeWidth="4.500" strokeLinecap="round" />
        <rect x="80" y="22" width="40" height="18" rx="5" fill="#e3bf3c" /><rect x="80" y="22" width="40" height="7" rx="3.500" fill="#fff3a6" />
        <path d="M88 30v9M96 30v9M104 30v9M112 30v9" stroke="#a98516" strokeOpacity=".5" strokeWidth="2" />
      </svg>
      <div className="boule-verre">
        <span className="boule-chaleur" />
        <ObjetIcone objet={objet} taille={124} className="boule-ombre" />
        {ouverte && <ObjetIcone objet={objet} taille={132} className="boule-objet" />}
        <span className="boule-givre">
          <svg viewBox="0 0 200 200" width="200" height="200" fill="none" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" opacity=".5">
            {ANGLES.map((a, i) => (
              <path key={a} d={BRANCHE} transform={`rotate(${a} 100 100) translate(100 0) scale(${0.8 + (i % 3) * 0.22}) translate(-100 0)`} />
            ))}
          </svg>
        </span>
        <span className="boule-reflet" />
      </div>
    </div>
  )
})
export default BouleGivree
