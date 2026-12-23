import { OBJETS, type Bonus, type ObjetBonus } from '@/lib/bonus'

const RARETE: Partial<Record<ObjetBonus, string>> = { telepherique: 'Très rare', avalanche: 'Rare', boule: 'Rare' }

/** Le nom et l'effet de l'objet, sous la boule dégelée. `pts` : tes points avant le bonus. */
export default function BonusObjet({ bonus, pts }: { bonus: Bonus; pts: number | null }) {
  const rare = RARETE[bonus.objet]
  return (
    <div className="absolute inset-x-[24px] top-[calc(40%+124px)] flex flex-col items-center text-center" aria-live="polite">
      {rare && <span className="bonus-monte rounded-full bg-pr-1 text-tx-1 px-[12px] py-[4px] mb-[8px] font-sans font-bold text-[14px] leading-[20px]">{rare}</span>}
      <h2 className="bonus-monte font-serif font-bold text-[32px] leading-[40px] tracking-[-0.96px]" style={{ animationDelay: '0.06s' }}>{OBJETS[bonus.objet].nom}</h2>
      <p className="bonus-monte mt-[4px] max-w-[280px] [text-wrap:balance] font-sans text-[16px] leading-[24px] text-bg-2" style={{ animationDelay: '0.12s' }}>{OBJETS[bonus.objet].effet}</p>
      {bonus.objet === 'telepherique' && pts !== null && (
        <p className="bonus-monte mt-[16px] flex items-baseline gap-[8px] font-serif font-bold text-[40px] leading-[48px] tabular-nums text-pr-1" style={{ animationDelay: '0.2s' }}>
          <span className="block h-[48px] overflow-hidden"><span className="bonus-compte block"><span className="block">{pts}</span><span className="block">{pts + bonus.delta}</span></span></span>
          <span className="font-sans font-normal text-[16px] text-bg-2">pts</span>
        </p>
      )}
    </div>
  )
}
