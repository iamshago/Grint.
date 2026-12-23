import { useEffect, useRef, type CSSProperties } from 'react'
import { ROULETTE, type ObjetBonus } from '@/lib/bonus'
import { cn } from '@/lib/utils'
import BouleGivree from './BouleGivree'
import { NB, useCable } from './useCable'

interface LoterieProps {
  /** L'objet tiré en base ; null tant que la réponse n'est pas là (le câble tourne en attendant). */
  tirage: ObjetBonus | null
  /** Le givre a fondu : le texte peut arriver. */
  onDegel: () => void
}

/** Éclats de givre quand la boule dégèle : direction (px) et taille. */
const ECLATS = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2 + (i % 3) * 0.13
  const r = 128 + (i % 4) * 26
  return { x: Math.cos(a) * r, y: Math.sin(a) * r, t: 6 + (i % 3) * 4 }
})

/** La loterie : cinq lots givrés qui défilent sur le câble, le tien qui s'arrête au centre et dégèle. */
export default function Loterie({ tirage, onDegel }: LoterieProps) {
  const scene = useRef<HTMLDivElement>(null)
  const { gagnante, degelee, passer } = useCable(scene, tirage)
  const onDegelRef = useRef(onDegel)
  useEffect(() => {
    onDegelRef.current = onDegel
  })
  useEffect(() => {
    if (degelee) onDegelRef.current()
  }, [degelee])

  const fete = degelee && tirage !== 'chocolat'
  return (
    <div ref={scene} className="absolute inset-0 overflow-hidden" onClick={passer} aria-hidden="true">
      <span className={cn('loterie-halo', gagnante !== null && 'loterie-halo-la', fete && 'loterie-halo-fort')} />
      {fete && <span className="loterie-rayons" />}
      <span data-cable className="loterie-cable" style={{ opacity: 0 }} />
      {Array.from({ length: NB }, (_, k) => (
        <div key={k} data-boule className="absolute left-0 top-0" style={{ visibility: 'hidden', transformOrigin: '100px 6px' }}>
          <BouleGivree objet={ROULETTE[k % ROULETTE.length]} ouverte={degelee && gagnante === k} className={cn(gagnante === k && !degelee && 'boule-tremble')} />
        </div>
      ))}
      {degelee && (
        <span className="absolute left-1/2 top-[40%] z-[4]">
          {ECLATS.map((c, i) => (
            <i key={i} className="loterie-eclat" style={{ '--x': `${c.x}px`, '--y': `${c.y}px`, width: c.t, height: c.t, margin: -c.t / 2 } as CSSProperties} />
          ))}
        </span>
      )}
    </div>
  )
}
