import type { ReactNode } from 'react'
import { ROULETTE, type ObjetBonus } from '@/lib/bonus'
import { cn } from '@/lib/utils'
import BouleGivree from './BouleGivree'

interface CarteBoiteProps {
  nom: string
  info: string
  icone: ReactNode
  droite?: ReactNode
  /** Objets déjà vus dans la course : leur boule est dégelée. Les autres restent mystère. */
  connus: Set<ObjetBonus>
  /** La boîte est prête : anneau jaune, toute la carte s'ouvre d'un toucher. */
  onClick?: () => void
}

/** La boîte bonus dans le défi : les cinq lots sur leur câble (givrés tant qu'on ne les a pas vus) et où tu en es. */
export default function CarteBoite({ nom, info, icone, droite, connus, onClick }: CarteBoiteProps) {
  const Balise = onClick ? 'button' : 'div'
  return (
    <Balise
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={cn('carte-boite relative block w-full rounded-[16px] text-left', onClick && 'bonus-appel active:scale-[0.98] transition-transform duration-150')}
    >
      <span className="absolute inset-0 rounded-[16px] overflow-hidden" aria-hidden="true">
        <span className="carte-boite-ciel" />
        <span className="loterie-cable" style={{ width: '110%', left: '-5%', top: 24, height: 2, transform: 'rotate(-3deg)' }} />
        {ROULETTE.map((o, i) => (
          <span key={o} className="absolute" style={{ left: `calc(${10 + i * 20}% - 100px)`, top: 25 - (i - 2) * 3.7 - 6, transform: 'scale(0.29)', transformOrigin: '100px 6px' }}>
            <BouleGivree objet={o} ouverte={connus.has(o)} className="carte-boite-boule" style={{ animationDelay: `${-i * 0.9}s` }} />
          </span>
        ))}
      </span>
      <span className="relative flex items-center gap-[12px] h-[72px] mt-[96px] px-[16px] rounded-b-[16px] bg-tx-1">
        <span className="size-[48px] shrink-0 flex items-center justify-center">{icone}</span>
        <span className="flex-1 min-w-0 flex flex-col">
          <b className="font-sans text-[16px] font-bold leading-[20px] text-bg-1">{nom}</b>
          <span className="font-sans text-[14px] leading-[20px] text-bg-2">{info}</span>
        </span>
        {droite}
      </span>
    </Balise>
  )
}

/** Où en est la semaine : une pastille par séance demandée, cochée quand elle est faite. */
export function Seances({ faites, requis }: { faites: number; requis: number }) {
  return (
    <span className="shrink-0 flex gap-[6px]" role="img" aria-label={`${faites} séance${faites > 1 ? 's' : ''} sur ${requis}`}>
      {Array.from({ length: requis }, (_, i) => (
        <span key={i} className={cn('size-[24px] rounded-full flex items-center justify-center', i < faites ? 'bg-pr-1' : 'border-2 border-dashed border-[#5b6170]')}>
          {i < faites && (
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#1b1d1f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          )}
        </span>
      ))}
    </span>
  )
}
